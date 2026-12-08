import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Shared} from './shared';
import {ServerSettings} from './server-settings';
import {backup,importLists,templates,suggestions} from './local-tools';
import {move,rank} from './productivity';
import './style.css';

type Item={id:string;name:string;qty:string;category:string;done:boolean};
type List={favorite?:boolean;archived?:boolean;id:string;name:string;items:Item[];color?:string;icon?:string};
type Data={categories?:string[];lists:List[];dark:boolean;history?:Record<string,{item:Item;count:number;last:number}>;models?:List[]};
const storageKey='listeo.v1'; // Intentionnel : conserve les listes de Listéo.
const uuid=()=>crypto.randomUUID();
const initial:Data={lists:[],dark:false};
function restore():Data{
 try{const x=JSON.parse(localStorage.getItem(storageKey)||'null');return x&&Array.isArray(x.lists)&&typeof x.dark==='boolean'?x:initial}catch{return initial}
}
export function Brand(){return <span className="brand"><img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="44" height="44"/>Listalya</span>}
function Local(){
 const [data,setData]=useState(restore),[active,setActive]=useState<string|null>(null);
 const [name,N]=useState(''),[qty,Q]=useState(''),[category,C]=useState(''),[edit,E]=useState<string|null>(null);
 const [search,S]=useState(''),[shopping,H]=useState(false),[error,X]=useState(false);
 const [manual,SM]=useState(false);
 const [archives,SA]=useState(false),[undo,SU]=useState<{list:string;item:Item}|null>(null);
 const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const list=data.lists.find(l=>l.id===active);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(data));X(false)}catch{X(true)}},[data]);
 useEffect(()=>{document.documentElement.dataset.dark=String(data.dark)},[data.dark]);
 const reset=()=>{N('');Q('');C('');E(null)};
 const update=(fn:(l:List)=>List)=>setData(d=>({...d,lists:d.lists.map(l=>l.id===active?fn(l):l)}));
 const save=(e:React.FormEvent)=>{e.preventDefault();if(!name.trim())return;
  if(list&&!edit){const item={id:uuid(),name:name.trim(),qty,category,done:false};setData(d=>{const k=norm(item.name),old=d.history?.[k];return {...d,history:{...d.history,[k]:{item,count:(old?.count||0)+1,last:Date.now()}}}})}
  if(list)update(l=>({...l,items:edit?l.items.map(i=>i.id===edit?{...i,name:name.trim(),qty,category}:i):[...l.items,{id:uuid(),name:name.trim(),qty,category,done:false}]}));
  else setData(d=>({...d,lists:edit?d.lists.map(l=>l.id===edit?{...l,name:name.trim()}:l):[...d.lists,{id:uuid(),name:name.trim(),items:[]}]}));
  reset();
 };
 return <main>
  <header><div><Brand/><small>Version 0.9.0 RC6.5 · espace local</small><h1>{list?.name||'Mes listes'}</h1></div><button className="ghost" onClick={()=>setData(d=>({...d,dark:!d.dark}))}>{data.dark?'☀️':'🌙'}</button></header>
  {error&&<p role="alert">La sauvegarde locale a échoué.</p>}
  {list&&<button className="ghost" onClick={()=>{setActive(null);reset()}}>← Mes listes</button>}
  <datalist id="local-categories">{(data.categories||[]).map(c=><option key={c} value={c}/>)}</datalist><form onSubmit={save}><label>{edit?'Modifier':list?'Nouvel article':'Nouvelle liste'}<input required maxLength={100} value={name} onChange={e=>N(e.target.value)} placeholder={list?'Ex. Tomates':'Ex. Courses'}/></label>
   {list&&<div className="fields"><label>Quantité<input maxLength={40} value={qty} onChange={e=>Q(e.target.value)}/></label><label>Catégorie<input list="local-categories" maxLength={60} value={category} onChange={e=>C(e.target.value)}/></label></div>}
   {list&&!edit&&name.trim()&&<div className="suggestions">{rank(Object.values(data.history||{}).filter(x=>norm(x.item.name).includes(norm(name))).sort((a,b)=>b.count-a.count||b.last-a.last).map(x=>x.item).concat(suggestions(data.lists,name)),name,list.items).map(i=><button type="button" className="ghost" key={i.id} onClick={()=>{N(i.name);Q(i.qty);C(i.category)}}>{i.name}</button>)}</div>}<button>{edit?'Enregistrer':'+ Ajouter'}</button>{edit&&<button type="button" className="ghost" onClick={reset}>Annuler</button>}</form>
  {!list?<section><details><summary>Sauvegardes et modèles</summary><button onClick={()=>{const c=prompt('Nouvelle catégorie')?.trim();if(c&&c.length<=60)setData(d=>({...d,categories:[...new Set([...(d.categories||[]),c])]}))}}>Ajouter une catégorie</button>{(data.categories||[]).map(c=><button className="ghost" key={c} onClick={()=>{if(confirm('Retirer cette catégorie ?'))setData(d=>({...d,categories:d.categories?.filter(x=>x!==c)}))}}>{c} ×</button>)}<div className="actions"><button onClick={()=>{const u=URL.createObjectURL(new Blob([backup(data.lists)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='listalya-sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}}>Exporter JSON</button><label>Importer sans écraser<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>5000000)throw Error('Fichier trop volumineux');const lists=importLists(await f.text());setData(d=>({...d,lists:[...d.lists,...lists]}))}catch(err){alert(String(err))}}}/></label></div><div className="actions">{templates.map(t=><button key={t.name} onClick={()=>setData(d=>({...d,lists:[...d.lists,{id:uuid(),name:t.name,icon:t.icon,items:t.items.map(name=>({id:uuid(),name,qty:'',category:'',done:false}))}]}))}>{t.icon} {t.name}</button>)}</div></details>{data.lists.length===0&&<p className="empty">Crée ta première liste pour commencer.</p>}
   <button className="ghost" onClick={()=>SA(!archives)}>{archives?'Listes actives':'Archives'}</button><button className="ghost" onClick={()=>{if(confirm('Effacer l’historique ?'))setData(d=>({...d,history:{}}))}}>Effacer l’historique</button>{(data.models||[]).map(m=><button key={m.id} onClick={()=>setData(d=>({...d,lists:[...d.lists,{...m,id:uuid(),items:m.items.map(i=>({...i,id:uuid(),done:false}))}]}))}>{m.name} (modèle)</button>)}{data.lists.filter(l=>!!l.archived===archives).sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)).map(l=>{const done=l.items.filter(i=>i.done).length;return <article key={l.id}>
    <button className="open" onClick={()=>{setActive(l.id);S('');H(false);reset()}}><strong style={{color:l.color}}>{l.icon} {l.name}</strong><span>{done}/{l.items.length} terminés →</span><progress max={Math.max(l.items.length,1)} value={done}/></button>
    <div className="actions"><label>Couleur<input type="color" value={l.color||'#ff354f'} onChange={e=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,color:e.target.value}:x)}))}/></label>
    <select aria-label="Icône" value={l.icon||''} onChange={e=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,icon:e.target.value}:x)}))}>{['','🛒','🏠','✈️','🎁','📋'].map(x=><option key={x} value={x}>{x||'Sans icône'}</option>)}</select>
    <button className="ghost" onClick={()=>setData(d=>({...d,lists:[...d.lists,{...l,id:uuid(),name:l.name+' (copie)',items:l.items.map(i=>({...i,id:uuid(),done:false}))}]}))}>Dupliquer</button>
    <button className="ghost" onClick={()=>{E(l.id);N(l.name)}}>Renommer</button><button className="ghost" onClick={()=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,favorite:!x.favorite}:x)}))}>{l.favorite?'★':'☆'}</button><button className="ghost" onClick={()=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,archived:!x.archived}:x)}))}>{l.archived?'Restaurer':'Archiver'}</button><button className="ghost" onClick={()=>setData(d=>({...d,models:[...(d.models||[]),{...l,id:uuid(),archived:false,favorite:false}]}))}>Créer un modèle</button>
    <button className="danger" onClick={()=>{if(confirm('Supprimer cette liste et tous ses articles ?'))setData(d=>({...d,lists:d.lists.filter(x=>x.id!==l.id)}))}}>Supprimer</button></div>
   </article>})}</section>:<section>
   <div className="fields"><input aria-label="Rechercher" placeholder="Rechercher un article" value={search} onChange={e=>S(e.target.value)}/><button className="ghost" onClick={()=>H(!shopping)}>{shopping?'Tout afficher':'Mode courses'}</button></div>
   <div className="actions"><button className="ghost" onClick={()=>SM(!manual)}>{manual?'Tri automatique':'Ordre manuel'}</button><button className="ghost" onClick={()=>update(l=>({...l,items:l.items.map(i=>({...i,done:false}))}))}>Tout décocher</button><button className="ghost" onClick={()=>{if(confirm('Supprimer les articles cochés ?'))update(l=>({...l,items:l.items.filter(i=>!i.done)}))}}>Vider les cochés</button>{undo&&undo.list===list.id&&<button onClick={()=>{update(l=>({...l,items:[...l.items,undo.item]}));SU(null)}}>Annuler la suppression</button>}</div><p>{list.items.filter(i=>i.done).length}/{list.items.length} terminés</p><progress max={Math.max(1,list.items.length)} value={list.items.filter(i=>i.done).length}/>
   {list.items.filter(i=>(!shopping||!i.done)&&i.name.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>manual?0:Number(a.done)-Number(b.done)||a.category.localeCompare(b.category)).map(i=><article className="item" key={i.id}>
    <label className={i.done?'done':''}><input type="checkbox" checked={i.done} onChange={()=>update(l=>({...l,items:l.items.map(x=>x.id===i.id?{...x,done:!x.done}:x)}))}/><span>{i.name}<small>{i.qty} · {i.category}</small></span></label>
    {manual&&<><button className="ghost" aria-label="Monter" onClick={()=>update(l=>({...l,items:move(l.items,i.id,-1)}))}>↑</button><button className="ghost" aria-label="Descendre" onClick={()=>update(l=>({...l,items:move(l.items,i.id,1)}))}>↓</button></>}<button className="ghost" onClick={()=>{E(i.id);N(i.name);Q(i.qty);C(i.category)}}>Modifier</button>
    <button className="danger" onClick={()=>{SU({list:list.id,item:i});update(l=>({...l,items:l.items.filter(x=>x.id!==i.id)}))}}>×</button>
   </article>)}</section>}
  <footer>Listalya · Vos listes, ensemble.</footer>
 </main>
}
function App(){const[shared,SS]=useState(false),[settings,ST]=useState(false);if(settings)return <ServerSettings close={()=>ST(false)}/>;return <><nav><button aria-pressed={!shared} onClick={()=>SS(false)}>Mes listes locales</button><button aria-pressed={shared} onClick={()=>SS(true)}>Listes partagées</button><button aria-label="Paramètres serveur" onClick={()=>ST(true)}>⚙</button></nav>{shared?<Shared/>:<Local/>}</>}
createRoot(document.getElementById('root')!).render(<App/>);
