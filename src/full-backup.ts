const object=(x:any)=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x:any,n:number)=>typeof x==='string'&&x.length<=n;
const num=(x:any)=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const arr=(x:any,max:number,check:(v:any)=>boolean)=>Array.isArray(x)&&x.length<=max&&x.every(check);
const optional=(x:any,check:(v:any)=>boolean)=>x===undefined||check(x);
const item=(i:any):boolean=>object(i)&&str(i.id,100)&&str(i.name,100)&&str(i.qty,40)&&str(i.category,60)&&typeof i.done==='boolean'&&optional(i.note,v=>str(v,500))&&optional(i.price,num)&&optional(i.due,v=>str(v,10))&&optional(i.barcode,v=>str(v,14));
const categories=(x:any)=>arr(x,500,v=>str(v,60));
const list=(l:any):boolean=>object(l)&&str(l.id,100)&&str(l.name,200)&&arr(l.items,5000,item)&&optional(l.categoryOrder,categories)&&optional(l.budget,num)&&optional(l.due,v=>str(v,10))&&optional(l.profile,v=>str(v,30))&&optional(l.color,v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))&&optional(l.icon,v=>str(v,32));
const record=(x:any,check:(v:any)=>boolean)=>object(x)&&Object.keys(x).length<=20000&&Object.keys(x).every(k=>!['__proto__','constructor','prototype'].includes(k)&&check(x[k]));
export function validWorkspace(d:any):boolean{return object(d)&&typeof d.dark==='boolean'&&arr(d.lists,500,list)&&optional(d.models,v=>arr(v,500,list))&&optional(d.categories,categories)&&optional(d.completed,v=>arr(v,5000,h=>object(h)&&num(h.at)&&list(h.list)))&&optional(d.products,v=>record(v,item))&&optional(d.favorites,v=>record(v,item))&&optional(d.history,v=>record(v,h=>object(h)&&item(h.item)&&num(h.count)&&num(h.last)))&&optional(d.stores,v=>arr(v,500,s=>object(s)&&str(s.name,200)&&categories(s.order)))&&optional(d.schedules,v=>arr(v,500,s=>object(s)&&str(s.id,100)&&str(s.modelId,100)&&num(s.next)&&Number.isInteger(s.days)&&s.days>=1&&s.days<=365&&Array.isArray(d.models)&&d.models.some((m:any)=>m.id===s.modelId)))}
export function exportWorkspace(data:unknown){if(!validWorkspace(data))throw Error('Espace local invalide');return JSON.stringify({format:'listalya-workspace',version:1,data},null,2)}
export function importWorkspace(raw:string):unknown{if(raw.length>10000000)throw Error('Sauvegarde trop volumineuse');const x=JSON.parse(raw);if(!object(x)||x.format!=='listalya-workspace'||x.version!==1||!validWorkspace(x.data))throw Error('Sauvegarde incompatible ou invalide');return x.data}
