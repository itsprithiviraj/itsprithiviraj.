'use strict';
const tickets = document.body.dataset.mode === 'helpdesk';
const key = 'pr-demo-v1-' + document.body.dataset.mode;
const item = tickets ? 'ticket' : 'asset';
const statuses = tickets ? ['Open','In progress','Resolved'] : ['Assigned','In repair','Available'];
const kinds = tickets ? ['High','Medium','Low'] : ['Laptop','Printer','Network','Desktop','Monitor','Other'];
const columns = ['ID',tickets?'Issue':'Device',tickets?'Priority':'Type','Location',tickets?'Technician':'Assigned to','Status','Notes'];
const sample = tickets ? [
 ['T-101','Wi-Fi drops in meeting room','High','North','Riya','Open','Check access point and signal strength.'],
 ['T-102','ERP login fails','Medium','Central','Dev','In progress','Review account permissions.'],
 ['T-103','Printer stuck offline','Low','East','Riya','Resolved','Cleared the queue and printed a test page.'],
 ['T-104','Laptop battery drains quickly','Medium','North','','Open',''],
 ['T-105','CCTV feed unavailable','High','East','Dev','In progress','Check switch and power supply.']
] : [
 ['A-101','Latitude 5440','Laptop','North','Maya','Assigned','Dock included.'],
 ['A-102','LaserJet Pro','Printer','Central','','In repair','Waiting for replacement roller.'],
 ['A-103','ThinkPad E14','Laptop','East','','Available','Ready for checkout.'],
 ['A-104','24-port switch','Network','North','IT team','Assigned',''],
 ['A-105','24-inch display','Monitor','East','','Available','HDMI cable included.']
];
const $ = id=>document.getElementById(id);
const clone = ()=>sample.map(row=>row.slice());
let rows=clone(), editing=null;
try {
 const saved=JSON.parse(localStorage.getItem(key));
 if(Array.isArray(saved)&&saved.every(r=>Array.isArray(r)&&r.length===7&&r.every(x=>typeof x==='string')&&statuses.includes(r[5]))) rows=saved;
} catch { $('message').textContent='Storage unavailable. Changes last only on this page.'; }
function save(message){
 try { localStorage.setItem(key,JSON.stringify(rows)); }
 catch { message+=' Storage unavailable. Changes last only on this page.'; }
 $('message').textContent=message;
 render();
}
function filtered(){
 const query=$('query').value.trim().toLowerCase();
 return rows.filter(r=>(!$('filter').value||r[5]===$('filter').value)&&r.join(' ').toLowerCase().includes(query));
}
function cell(el,tag,text){
 const node=document.createElement(tag);
 node.textContent=text;
 el.append(node);
 return node;
}
function render(){
 const matches=filtered();
 $('metrics').replaceChildren();
 ['Total '+item+'s',...statuses].forEach((label,i)=>{
  const tile=cell($('metrics'),'div','');tile.className='metric';
  cell(tile,'small',label);cell(tile,'strong',i?rows.filter(r=>r[5]===label).length:rows.length);
 });
 $('list').replaceChildren();
 for(const r of matches){
  const tr=cell($('list'),'tr','');
  r.slice(0,5).forEach(v=>cell(tr,'td',v||'—'));
  cell(cell(tr,'td',''),'span',r[5]).className='pill s'+statuses.indexOf(r[5]);
  const edit=cell(cell(tr,'td',''),'button','Edit');
  edit.setAttribute('aria-label','Edit '+r[0]);edit.onclick=()=>openEditor(r);
 }
 if(!matches.length) cell(cell($('list'),'tr',''),'td','No matches. Try another search or status.').colSpan=7;
 $('count').textContent='Showing '+matches.length+' of '+rows.length;
 $('export').disabled=!matches.length;
}
function openEditor(r){
 editing=r||null;
 $('heading').textContent=r?'Edit '+r[0]:'New '+item;
 const values=r||['','',kinds[+tickets],'','',statuses[tickets?0:2],''];
 for(let i=1;i<=6;i++) $('f'+i).value=values[i];
 $('warning').textContent='';
 $('editor').showModal();
 $('f1').focus();
}
function update(values){
 if(!values[0]||!values[2])return 'Enter a description and a location.';
 if(!tickets&&values[4]==='Assigned'&&!values[3])return 'Enter the person or team receiving this asset.';
 if(!tickets&&values[4]==='Available'&&values[3])return 'Clear the assignee before marking this asset available.';
 if(tickets&&values[4]==='Resolved'&&!values[5])return 'Describe the fix in Notes before resolving.';
 if(editing)editing.splice(1,6,...values);
 else rows.unshift([(tickets?'T-':'A-')+(101+rows.length),...values]);
 return '';
}
$('form').onsubmit=e=>{
 e.preventDefault();
 const error=update([1,2,3,4,5,6].map(i=>$('f'+i).value.trim()));
 if(error){$('warning').textContent=error;return;}
 $('editor').close();clearFilters();save(editing?'Changes saved.':'New '+item+' saved.');
};
function clearFilters(){$('query').value='';$('filter').value='';}
function csv(v){
 const text=/^[\s]*[=+@-]/.test(v)?"'"+v:v;
 return '"'+text.replaceAll('"','""')+'"';
}
$('export').onclick=()=>{
 const data=[columns,...filtered()].map(r=>r.map(csv).join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
 a.download=item+'s.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('reset').onclick=()=>{
 if(confirm('Replace your changes in this demo with the sample records?')){
  rows=clone();clearFilters();save('Sample records restored.');
 }
};
$('new').onclick=()=>openEditor();
$('cancel').onclick=()=>$('editor').close();
$('query').oninput=render;$('filter').onchange=render;
statuses.forEach(s=>{$('filter').add(new Option(s,s));$('f5').add(new Option(s,s));});
kinds.forEach(k=>$('f2').add(new Option(k,k)));
for(const heading of [...columns.slice(0,6),'Action'])cell($('headers'),'th',heading);
render();
