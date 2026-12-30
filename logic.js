const CATS=['Needs','Wants','Others'];
const WORDS={
Needs:['pamasahe','fare','jeep','jeepney','tricycle','trike','bus','mrt','lrt','angkas','gas','gasolina','kuryente','electric','electricity','meralco','tubig','water','maynilad','internet','wifi','load','rent','upa','renta','grocery','groceries','palengke','bigas','rice','ulam','gulay','food','pagkain','almusal','tanghalian','hapunan','lunch','dinner','breakfast','gamot','medicine','doctor','checkup','tuition','school','baon','sss','philhealth','pagibig','gatas','diaper','bayad','bill','bills'],
Wants:['milk tea','milktea','kape','coffee','starbucks','shopee','lazada','netflix','spotify','games','game','sine','movie','damit','sapatos','shoes','shirt','snack','merienda','jollibee','mcdo','pizza','samgyup','gala','travel','concert','makeup','skincare','regalo','gift','inom','beer']};
const norm=s=>s.toLowerCase().replace(/pag-ibig/g,'pagibig').replace(/[^a-z0-9ñ]+/g,' ').trim();
function categorize(text,memory={}){
  const t=norm(text);
  if(Object.hasOwn(memory,t))return CATS.includes(memory[t])?memory[t]:'Others';
  let best='Others',len=0;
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
if(typeof module!=='undefined')module.exports={budget,categorize,totals,sum,ymd,norm,CATS};
