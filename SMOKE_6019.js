function localDateTimeValue(d){
  const x=d instanceof Date?d:new Date(d);
  if(Number.isNaN(x.getTime()))return "";
  const pad=n=>String(n).padStart(2,"0");
  return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
}
function vapingDayKey(value){
  const d=value instanceof Date?new Date(value):new Date(value||Date.now());
  if(Number.isNaN(d.getTime()))return "";
  if(d.getHours()<5)d.setDate(d.getDate()-1);
  const pad=n=>String(n).padStart(2,"0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function nextPuffMorning0830(closingDT){
  const d=closingDT?new Date(closingDT):new Date();
  if(Number.isNaN(d.getTime())) return "";
  if(d.getHours()>=5) d.setDate(d.getDate()+1);
  d.setHours(8,30,0,0);
  return localDateTimeValue(d);
}
function nowLocal(){return localDateTimeValue(new Date("2026-09-10T15:46:00"))}

const a=localDateTimeValue(new Date("2026-09-10T15:46:00"));
const b=vapingDayKey(new Date("2026-09-10T03:30:00"));
const c=vapingDayKey(new Date("2026-09-10T08:30:00"));
const d=nextPuffMorning0830("2026-09-10T23:44");
if(a!=="2026-09-10T15:46") throw new Error("localDateTimeValue");
if(b!=="2026-09-09") throw new Error("vapingDayKey before 05");
if(c!=="2026-09-10") throw new Error("vapingDayKey after 05");
if(!/T08:30$/.test(d)) throw new Error("nextPuffMorning0830");
console.log("SMOKE_OK",a,b,c,d);
