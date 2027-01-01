const CATS=['Needs','Wants'];
const WORDS={
Needs:['pamasahe','fare','jeep','jeepney','tricycle','trike','bus','mrt','lrt','angkas','gas','gasolina','kuryente','electric','electricity','meralco','tubig','water','maynilad','internet','wifi','load','rent','upa','renta','grocery','groceries','palengke','bigas','rice','ulam','gulay','food','pagkain','almusal','tanghalian','hapunan','lunch','dinner','breakfast','gamot','medicine','doctor','checkup','tuition','school','baon','sss','philhealth','pagibig','gatas','diaper','bayad','bill','bills'],
Wants:['milk tea','milktea','kape','coffee','starbucks','shopee','lazada','netflix','spotify','games','game','sine','movie','damit','sapatos','shoes','shirt','snack','merienda','jollibee','mcdo','pizza','samgyup','gala','travel','concert','makeup','skincare','regalo','gift','inom','beer']};
const norm=s=>s.toLowerCase().replace(/pag-ibig/g,'pagibig').replace(/[^a-z0-9ñ]+/g,' ').trim();
function categorize(text,memory={}){
  const t=norm(text);
  if(Object.hasOwn(memory,t))return CATS.includes(memory[t])?memory[t]:'Needs';
  let best='Needs',len=0;
  for(const c in WORDS)for(const w of WORDS[c])
    if(` ${t} `.includes(` ${w} `)&&w.length>len){best=c;len=w.length}
  return best;
}
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const sum=a=>a.reduce((s,e)=>s+Math.round(e.amount*100),0)/100;
function totals(list,now=new Date()){
  const today=ymd(now),m=today.slice(0,7);
  const w=ymd(new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7));
  return {today:sum(list.filter(e=>e.date===today)),week:sum(list.filter(e=>e.date>=w&&e.date<=today)),month:sum(list.filter(e=>e.date.startsWith(m)))};
}
function budget(d,now=new Date()){
  const first=Math.min(...d.money.map(m=>m.id));
  const left=Math.round((sum(d.money)-sum(d.expenses.filter(e=>e.id>=first)))*100)/100;
  const days=d.until?Math.round((Date.parse(d.until)-Date.parse(ymd(now)))/864e5)+1:0;
  return {left,days,perDay:days>0?Math.max(0,Math.floor(left/days*100)/100):0};
}
const TYPES=['Food cravings','Shopping','Entertainment','Other'];
const TW=[/milk ?tea|kape|coffee|starbucks|snack|merienda|jollibee|mcdo|pizza|samgyup|inom|beer/,/shopee|lazada|damit|sapatos|shoes|shirt|makeup|skincare|regalo|gift/,/netflix|spotify|game|sine|movie|gala|travel|concert/];
const wantType=t=>TYPES[TW.findIndex(r=>r.test(norm(t)))]||'Other';
function calc(s){
  const parts=String(s).replace(/[,\s₱]/g,'').replace(/[+×]$/,'').split('+').map(p=>p.split('×'));
  if(!parts.flat().every(n=>/^(\d+\.?\d*|\.\d+)$/.test(n)))return 0;
  return Math.round(parts.reduce((a,p)=>a+p.reduce((x,n)=>x*n,1),0)*100)/100;
}
function summary(d,m){
  const list=d.expenses.filter(e=>e.date.startsWith(m)),of=c=>sum(list.filter(e=>e.category===c));
  const b=d.budgets,types=TYPES.map(t=>({name:t,limit:b.types[t]||0,spent:sum(list.filter(e=>e.category==='Wants'&&e.type===t))}));
  const limits={Needs:b.Needs,Wants:b.Wants||sum(types.map(t=>({amount:t.limit})))};
  const set=CATS.filter(c=>limits[c]>0);
  const left=set.length?Math.round(set.reduce((a,c)=>a+limits[c]-of(c),0)*100)/100:null;
  return {total:sum(list),Needs:of('Needs'),Wants:of('Wants'),limits,types,left,set};
}
if(typeof module!=='undefined')module.exports={calc,summary,wantType,TYPES,budget,categorize,totals,sum,ymd,norm,CATS};
