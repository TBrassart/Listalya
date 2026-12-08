export type LocalItem={id:string;name:string;qty:string;category:string;done:boolean};
export type LocalList={id:string;name:string;items:LocalItem[];color?:string;icon?:string};
export function importLists(raw:string):LocalList[]{
 if(raw.length>5000000)throw Error('Fichier trop volumineux');
 const x=JSON.parse(raw);if(x.format!=='listalya'||x.version!==1||!Array.isArray(x.lists)||x.lists.length>500)throw Error('Format incompatible');
 const str=(v:unknown,n:number)=>{if(typeof v!=='string'||v.length>n)throw Error('Champ invalide');return v};
 return x.lists.map((l:any)=>{if(!Array.isArray(l.items)||l.items.length>5000)throw Error('Liste invalide');return {id:crypto.randomUUID(),name:str(l.name,100),color:typeof l.color==='string'&&/^#[0-9a-f]{6}$/i.test(l.color)?l.color:undefined,icon:typeof l.icon==='string'?l.icon.slice(0,16):undefined,items:l.items.map((i:any)=>{if(typeof i.done!=='boolean')throw Error('Article invalide');return {id:crypto.randomUUID(),name:str(i.name,100),qty:str(i.qty,40),category:str(i.category,60),done:i.done}})}});
}
export function backup(lists:LocalList[]){return JSON.stringify({format:'listalya',version:1,lists},null,2)}
export const templates=[{name:'Courses',icon:'🛒',items:['Pain','Œufs','Légumes','Fruits']},{name:'Voyage',icon:'✈️',items:['Papiers','Chargeur','Vêtements','Trousse de toilette']},{name:'Maison',icon:'🏠',items:['Lessive','Éponge','Sacs poubelle']}];
export function suggestions(lists:LocalList[],query:string){const seen=new Map<string,LocalItem>();for(const l of lists)for(const i of l.items)seen.set(i.name.toLocaleLowerCase('fr'),i);return [...seen.values()].filter(i=>i.name.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr'))).slice(0,8)}
