export type Item={id:string;name:string;qty:string;category:string;done:boolean;list_id:string};
export type Op={id:string;list:string;kind:'insert'|'update'|'delete';item:string;patch:Partial<Item>};
export function read<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
export function write(key:string,value:unknown){localStorage.setItem(key,JSON.stringify(value))}
export function overlay(items:Item[],ops:Op[]):Item[]{
 let result=[...items];
 for(const o of ops){
  if(o.kind==='delete')result=result.filter(i=>i.id!==o.item);
  else if(o.kind==='insert'){if(!result.some(i=>i.id===o.item))result.push(o.patch as Item)}
  else result=result.map(i=>i.id===o.item?{...i,...o.patch}:i)
 }
 return result
}
