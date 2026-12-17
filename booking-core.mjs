const DAY=86400000;
export const services=Object.freeze({manicure:"Manikür",gel:"Kalıcı Oje",extension:"Protez Tırnak",art:"Nail Art"});
export const looks=Object.freeze({blush:"Ballet Blush",lavender:"Lilac Dream","pastel-french":"Milky French",petal:"Petal Pop"});
export const sampleTimes=Object.freeze(["10:00","11:30","13:00","14:30","16:00","17:30"]);
export const steps=Object.freeze(["date","service","time","review"]);
const tz="Europe/Istanbul";
const dateFmt=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric",weekday:"long",timeZone:tz});
const monthFmt=new Intl.DateTimeFormat("tr-TR",{month:"long",year:"numeric",timeZone:tz});
export function dateKey(date){return date.toISOString().slice(0,10);}
export function fromKey(key){return new Date(key+"T12:00:00Z");}
export function istanbulToday(now=new Date()){
  const entries=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:tz}).formatToParts(now);
  const get=type=>Number(entries.find(x=>x.type===type).value);
  return new Date(Date.UTC(get("year"),get("month")-1,get("day"),12));
}
export function addDays(date,days){return new Date(date.getTime()+days*DAY);}
export function monthStart(date){return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1,12));}
export function addMonths(date,offset){return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+offset,1,12));}
export function monthLabel(date){return monthFmt.format(date);}
export function formatDate(key){return key?dateFmt.format(fromKey(key)):"";}
export function calendarFor(month,min,max){
  const first=monthStart(month);
  const weekday=(first.getUTCDay()+6)%7;
  const count=addDays(addMonths(first,1),-1).getUTCDate();
  const rows=Math.ceil((weekday+count)/7);
  return Array.from({length:rows*7},(_,i)=>{
    const n=i-weekday+1;
    if(n<1||n>count)return null;
    const date=addDays(first,n-1);
    return {key:dateKey(date),number:n,disabled:date<min||date>max};
  });
}
export function initialState(today=istanbulToday()){
  return {step:1,date:"",service:"",time:"",look:"",month:monthStart(addDays(today,1))};
}
export function validateStep(state,step,min,max){
  if(step===1){
    if(!state.date||!/^\d{4}-\d{2}-\d{2}$/.test(state.date))return "Lütfen takvimden bir tarih seç.";
    const date=fromKey(state.date);
    if(!Number.isFinite(date.valueOf())||dateKey(date)!==state.date||date<min||date>max)return "Lütfen geçerli bir tarih seç.";
  }
  if(step===2&&!Object.hasOwn(services,state.service))return "Lütfen yapılacak işlemi seç.";
  if(step===3&&!sampleTimes.includes(state.time))return "Lütfen bir saat seç.";
  return "";
}
export function chooseDate(state,key,min,max){
  const candidate={...state,date:key};
  if(validateStep(candidate,1,min,max))return false;
  if(state.date!==key){state.date=key;state.time="";}
  return true;
}
export function chooseService(state,id){
  if(!Object.hasOwn(services,id))return false;
  if(state.service!==id){state.service=id;state.time="";}
  return true;
}
