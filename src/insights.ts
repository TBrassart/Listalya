type Entry={at:number;list:{name:string;store?:string;actualCost?:number;budget?:number;items:{name:string;category:string;done:boolean;qty:string;price?:number}[]}};
export function insights(entries:Entry[],from:number,to:number){
 const rows=entries.filter(h=>h.at>=from&&h.at<=to);
 const categories:Record<string,number>=Object.create(null),stores:Record<string,number>=Object.create(null),articles:Record<string,number>=Object.create(null),months:Record<string,number>=Object.create(null),lists:Record<string,number>=Object.create(null);
 let estimated=0,actual=0,actualCount=0,budget=0,budgetActual=0,budgetCount=0,checked=0;
 const add=(r:Record<string,number>,k:string,v:number)=>{r[k]=(r[k]||0)+v};
 for(const {at,list:l} of rows){add(lists,l.name,1);for(const i of l.items.filter(i=>i.done)){checked++;add(articles,i.name,1);const q=/^\d+(?:[.,]\d+)?$/.test(i.qty.trim())?Number(i.qty.replace(',','.')):1;const cents=Math.round((i.price||0)*100*q);estimated+=cents;add(categories,i.category||'Sans catégorie',cents)}
 if(typeof l.actualCost==='number'&&Number.isFinite(l.actualCost)&&l.actualCost>=0){const cents=Math.round(l.actualCost*100);actual+=cents;actualCount++;add(stores,l.store||'Non renseigné',cents);const d=new Date(at);add(months,d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),cents);if(typeof l.budget==='number'&&Number.isFinite(l.budget)){budget+=Math.round(l.budget*100);budgetActual+=cents;budgetCount++}}}
 return {count:rows.length,checked,estimated,actual,actualCount,budget,budgetActual,budgetCount,categories,stores,articles,months,lists};
}
