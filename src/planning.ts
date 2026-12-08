export type Schedule={id:string;modelId:string;next:number;days:number};
export function dueSchedules(schedules:Schedule[],now:number){return schedules.filter(s=>Number.isFinite(s.next)&&s.next<=now&&Number.isInteger(s.days)&&s.days>=1&&s.days<=365)}
export function advance(s:Schedule,now:number){const step=s.days*86400000;return {...s,next:s.next+(Math.floor((now-s.next)/step)+1)*step}}
export function total(items:{price?:number;qty:string}[]){return items.reduce((sum,i)=>{const q=/^\d+(?:[.,]\d+)?$/.test(i.qty.trim())?Number(i.qty.replace(',','.')):1;return sum+Math.round((i.price||0)*100*q)},0)/100}
