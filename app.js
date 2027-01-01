const KEY='pinkbudget-data';
const $=id=>document.getElementById(id);
let data={expenses:[],money:[],until:'',memory:{}},editing=null,picked=false,broken=false;
try{const s=localStorage.getItem(KEY);if(s)data=JSON.parse(s)}catch{broken=true;alert('Could not read saved data. Nothing will be overwritten. Restore a backup.')}
function fix(d){d.money||=[];d.budgets||={};const b=d.budgets;b.types||={};b.Needs=+b.Needs||0;b.Wants=+b.Wants||0;d.until||='';d.memory||={};d.expenses.forEach(e=>{if(!CATS.includes(e.category))e.category='Needs';if(e.category==='Wants'&&!TYPES.includes(e.type))e.type=wantType(e.what)});return d}
fix(data);
const peso=n=>'₱'+n.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const save=()=>{if(broken)return false;try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch{alert('Not saved. Phone storage may be full.');return false}};
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
TYPES.forEach(t=>$('type').add(new Option(t)));
let cat='Needs',typed=false;
function setCat(c){cat=c;for(const b of $('cats').children)b.setAttribute('aria-pressed',b.dataset.cat===c);$('typebox').hidden=c!=='Wants'}
function showTotal(){const v=$('amount').value,n=calc(v);$('total').textContent=/[+×]/.test(v)&&n?`Total: ${peso(n)}`:''}
function card(name,spent,limit){
  const d=el('div','','card'+(limit&&spent>limit?' over':'')),l=el('div','','line');
  l.append(el('b',name),el('b',peso(spent)));d.append(l);
  if(limit){const b=el('div','','bar');b.style.width=Math.min(spent/limit,1)*100+'%';d.append(b,el('small',`Budget ${peso(limit)}, ${spent>limit?'over by '+peso(spent-limit):peso(limit-spent)+' left'}`))}
  return d;
}
function budgetInput(label,key,isType){
  const l=el('label',label+' (₱)'),i=el('input',''),o=isType?data.budgets.types:data.budgets;
  i.type='number';i.inputMode='decimal';i.min=0;i.value=o[key]||'';
  i.onchange=()=>{o[key]=Math.max(0,+i.value||0);save();render()};
  l.append(i);return l;
}
function drawBudgets(){$('budgets').replaceChildren(budgetInput('Needs','Needs'),budgetInput('Wants (total)','Wants'),el('small','Wants limits by type'),...TYPES.map(t=>budgetInput(t,t,true)))}
$('month').value=ymd(new Date()).slice(0,7);
function row(e){
  const inc=!e.what,b=el('button','','item'),l=el('span',inc?'Money added':e.what);
  l.append(el('br',''),el('small',inc?e.date:`${e.date}, ${e.category}${e.type&&e.category==='Wants'?' · '+e.type:''}${e.notes?', '+e.notes:''}`));
  b.append(l,el('b',(inc?'+':'')+peso(e.amount)));
  b.onclick=inc?()=>{if(confirm('Delete this added money?')){data.money=data.money.filter(x=>x.id!==e.id);save();render()}}:()=>open(e);
  return b;
}
function render(){
  const m=$('month').value||ymd(new Date()).slice(0,7),inM=e=>e.date.startsWith(m);
  const list=data.expenses.filter(inM),spent=sum(list),t=totals(data.expenses),g=budget(data);
  const newest=a=>[...a].sort((x,y)=>y.date.localeCompare(x.date)||y.id-x.id);
  const all=data.expenses.concat(data.money);
  $('left').textContent=peso(g.left);
  const inc=sum(data.money);$('inc').textContent=peso(inc);
  $('exp').textContent=peso(data.money.length?Math.round((inc-g.left)*100)/100:sum(data.expenses));
  $('daily').textContent=!data.money.length?'Tap Add money to start.':g.left<0?'You spent more than you have.':g.days>0?`${peso(g.perDay)} per day for ${g.days} day${g.days>1?'s':''}`:'Set an end date in My Budget.';
  $('summary').className=g.left<0?'over':'';
  $('until').value=data.until;
  const count={};data.expenses.forEach(e=>{const k=norm(e.what)+'|'+e.amount;(count[k]||={e,n:0}).n++});
  $('chips').replaceChildren(...Object.values(count).filter(c=>c.n>1).sort((a,b)=>b.n-a.n).slice(0,4).map(({e})=>{const b=el('button',`${e.what} ${peso(e.amount)}`);b.onclick=()=>{if(confirm(`Add ${e.what}, ${peso(e.amount)}?`)){data.expenses.push({...e,id:Date.now(),date:ymd(new Date()),notes:''});save();$('dlg').close();render()}};return b}));
  $('all').replaceChildren(...newest(all.filter(inM)).map(row));
    const s=summary(data,m);
  const top=el('div','','card');
  top.append(el('small','Total spent'),el('h1',peso(s.total)),el('div',s.left===null?'No budget set':`Remaining budget (${s.set.join(' + ')}): ${peso(s.left)}`),el('small',`Today ${peso(t.today)}, this week ${peso(t.week)}`));
  $('sum').replaceChildren(top,card('Needs',s.Needs,s.limits.Needs),card('Wants',s.Wants,s.limits.Wants),...s.types.filter(x=>x.spent||x.limit).map(x=>card('↳ '+x.name,x.spent,x.limit)));
  const months=[...new Set(data.expenses.map(e=>e.date.slice(0,7)))].sort().reverse();
  $('history').replaceChildren(...months.map(k=>{const b=el('button','','item');b.append(el('span',k),el('b',peso(sum(data.expenses.filter(e=>e.date.startsWith(k))))));b.onclick=()=>{$('month').value=k;render();scrollTo(0,0)};return b}));
}
function open(e){
  editing=e;picked=false;$('form').reset();
  $('date').value=e?e.date:ymd(new Date());
  typed=false;setCat(e?e.category:'Needs');$('type').value=e?.type||'Other';$('total').textContent='';
  if(e){$('amount').value=e.amount;$('what').value=e.what;$('notes').value=e.notes}
  $('del').hidden=!e;$('chips').hidden=!!e;$('dlg').showModal();
}
$('add').onclick=()=>open(null);
$('cancel').onclick=()=>$('dlg').close();
$('what').oninput=()=>{const w=$('what').value;if(!picked)setCat(categorize(w,data.memory));if(!typed)$('type').value=wantType(w)};
for(const b of $('cats').children)b.onclick=()=>{picked=true;setCat(b.dataset.cat)};
$('type').onchange=()=>typed=true;
$('amount').oninput=showTotal;
for(const b of document.querySelectorAll('[data-op]'))b.onclick=()=>{const v=$('amount').value.replace(/[+×]$/,'');if(v)$('amount').value=v+b.dataset.op;$('amount').focus();showTotal()};
$('form').onsubmit=ev=>{
  ev.preventDefault();
  const what=$('what').value.trim(),amount=calc($('amount').value);
  if(!what||!(amount>0))return alert('Check the amount and what you spent on.');
  const item={id:editing?editing.id:Date.now(),what,amount,date:$('date').value,category:cat,type:cat==='Wants'?$('type').value:'',notes:$('notes').value.trim()};
  if(picked)data.memory[norm(what)]=item.category;
  data.expenses=data.expenses.filter(e=>e.id!==item.id).concat(item);
  save();$('month').value=item.date.slice(0,7);$('dlg').close();render();
};
$('del').onclick=()=>{if(confirm('Delete this expense?')){data.expenses=data.expenses.filter(e=>e.id!==editing.id);save();$('dlg').close();render()}};
$('until').onchange=()=>{data.until=$('until').value;save();render()};
$('addmoney').onclick=()=>{$('mform').reset();$('mdlg').showModal();$('money').focus()};
$('mcancel').onclick=()=>$('mdlg').close();
$('mform').onsubmit=ev=>{ev.preventDefault();const amount=Math.round($('money').value*100)/100;if(!(amount>0))return;data.money.push({id:Date.now(),amount,date:ymd(new Date())});save();$('mdlg').close();render()};
function go(page){
  for(const m of document.querySelectorAll('main'))m.hidden=m.id!==page;
  $('back').hidden=page==='home';$('monthbar').hidden=page!=='history2'&&page!=='summary2';
  if(page!=='home')render();scrollTo(0,0);
}
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>go(b.dataset.go);
$('month').onchange=render;
const move=n=>{const [y,m]=($('month').value||ymd(new Date())).split('-').map(Number);$('month').value=ymd(new Date(y,m-1+n,1)).slice(0,7);render()};
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
drawBudgets();
$('export').onclick=async()=>{
  const f=new File([JSON.stringify(data)],`pinkbudget-backup-${ymd(new Date())}.json`,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch{}return}
  const a=el('a','');a.href=URL.createObjectURL(f);a.download=f.name;a.click();
};
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  try{
    const d=JSON.parse(await $('file').files[0].text());
    if(!Array.isArray(d.expenses)||!d.expenses.every(e=>typeof e.what==='string'&&e.amount>0&&/^\d{4}-\d\d-\d\d$/.test(e.date)))throw 0;
    if(confirm('Replace all current data with this backup?')){data=fix(d);broken=false;save();drawBudgets();render()}
  }catch{alert('That file is not a My Budget backup.')}
  $('file').value='';
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
navigator.serviceWorker?.register('sw.js');
navigator.storage?.persist?.();
render();
