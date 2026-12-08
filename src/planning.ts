export type Schedule={id:string;modelId:string;next:number;days:number;paused?:boolean};
export function dueSchedules(schedules:Schedule[],now:number){return schedules.filter(s=>!s.paused&&Number.isFinite(s.next)&&s.next<=now&&Number.isInteger(s.days)&&s.days>=1&&s.days<=365)}
export function advance(s:Schedule,now:number){const next=new Date(s.next);const jump=Math.max(1,Math.floor((now-s.next)/(s.days*86400000)));next.setDate(next.getDate()+jump*s.days);while(next.getTime()<=now)next.setDate(next.getDate()+s.days);return {...s,next:next.getTime()}}
export function total(items:{price?:number;qty:string}[]){return items.reduce((sum,i)=>{const q=/^\d+(?:[.,]\d+)?$/.test(i.qty.trim())?Number(i.qty.replace(',','.')):1;return sum+Math.round((i.price||0)*100*q)},0)/100}

export function localDate(timestamp:number){const d=new Date(timestamp);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
