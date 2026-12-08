import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Shared} from './shared';
import {ServerSettings} from './server-settings';
import {backup,importLists,templates,suggestions} from './local-tools';
import './style.css';

type Item={id:string;name:string;qty:string;category:string;done:boolean};
type List={id:string;name:string;items:Item[];color?:string;icon?:string};
type Data={lists:List[];dark:boolean};
const storageKey='listeo.v1'; // Intentionnel : conserve les listes de Listéo.
const uuid=()=>crypto.randomUUID();
const initial:Data={lists:[],dark:false};
function restore():Data{
 try{const x=JSON.parse(localStorage.getItem(storageKey)||'null');return x&&Array.isArray(x.lists)&&typeof x.dark==='boolean'?x:initial}catch{return initial}
}
export function Brand(){return <span className="brand"><img src="/logo.png" alt="" width="44" height="44"/>Listalya</span>}
function Local(){
 const [data,setData]=useState(restore),[active,setActive]=useState<string|null>(null);
 const [name,N]=useState(''),[qty,Q]=useState(''),[category,C]=useState(''),[edit,E]=useState<string|null>(null);
 const [search,S]=useState(''),[shopping,H]=useState(false),[error,X]=useState(false);
 const list=data.lists.find(l=>l.id===active);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(data));X(false)}catch{X(true)}},[data]);
 useEffect(()=>{document.documentElement.dataset.dark=String(data.dark)},[data.dark]);
 const reset=()=>{N('');Q('');C('');E(null)};
 const update=(fn:(l:List)=>List)=>setData(d=>({...d,lists:d.lists.map(l=>l.id===active?fn(l):l)}));
 const save=(e:React.FormEvent)=>{e.preventDefault();if(!name.trim())return;
  if(list)update(l=>({...l,items:edit?l.items.map(i=>i.id===edit?{...i,name:name.trim(),qty,category}:i):[...l.items,{id:uuid(),name:name.trim(),qty,category,done:false}]}));
  else setData(d=>({...d,lists:edit?d.lists.map(l=>l.id===edit?{...l,name:name.trim()}:l):[...d.lists,{id:uuid(),name:name.trim(),items:[]}]}));
  reset();
 };
 return <main>
  <header><div><Brand/><small>Version 0.9.0 RC6 · espace local</small><h1>{list?.name||'Mes listes'}</h1></div><button className="ghost" onClick={()=>setData(d=>({...d,dark:!d.dark}))}>{data.dark?'☀️':'🌙'}</button></header>
  {error&&<p role="alert">La sauvegarde locale a échoué.</p>}
  {list&&<button className="ghost" onClick={()=>{setActive(null);reset()}}>← Mes listes</button>}
  <form onSubmit={save}><label>{edit?'Modifier':list?'Nouvel article':'Nouvelle liste'}<input required maxLength={100} value={name} onChange={e=>N(e.target.value)} placeholder={list?'Ex. Tomates':'Ex. Courses'}/></label>
   {list&&<div className="fields"><label>Quantité<input maxLength={40} value={qty} onChange={e=>Q(e.target.value)}/></label><label>Catégorie<input maxLength={60} value={category} onChange={e=>C(e.target.value)}/></label></div>}
   {list&&!edit&&name.trim()&&<div className="suggestions">{suggestions(data.lists,name).map(i=><button type="button" className="ghost" key={i.id} onClick={()=>{N(i.name);Q(i.qty);C(i.category)}}>{i.name}</button>)}</div>}<button>{edit?'Enregistrer':'+ Ajouter'}</button>{edit&&<button type="button" className="ghost" onClick={reset}>Annuler</button>}</form>
  {!list?<section><details><summary>Sauvegardes et modèles</summary><div className="actions"><button onClick={()=>{const u=URL.createObjectURL(new Blob([backup(data.lists)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='listalya-sauvegarde.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}}>Exporter JSON</button><label>Importer sans écraser<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>5000000)throw Error('Fichier trop volumineux');const lists=importLists(await f.text());setData(d=>({...d,lists:[...d.lists,...lists]}))}catch(err){alert(String(err))}}}/></label></div><div className="actions">{templates.map(t=><button key={t.name} onClick={()=>setData(d=>({...d,lists:[...d.lists,{id:uuid(),name:t.name,icon:t.icon,items:t.items.map(name=>({id:uuid(),name,qty:'',category:'',done:false}))}]}))}>{t.icon} {t.name}</button>)}</div></details>{data.lists.length===0&&<p className="empty">Crée ta première liste pour commencer.</p>}
   {data.lists.map(l=>{const done=l.items.filter(i=>i.done).length;return <article key={l.id}>
    <button className="open" onClick={()=>{setActive(l.id);S('');H(false);reset()}}><strong style={{color:l.color}}>{l.icon} {l.name}</strong><span>{done}/{l.items.length} terminés →</span><progress max={Math.max(l.items.length,1)} value={done}/></button>
    <div className="actions"><label>Couleur<input type="color" value={l.color||'#ff354f'} onChange={e=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,color:e.target.value}:x)}))}/></label>
    <select aria-label="Icône" value={l.icon||''} onChange={e=>setData(d=>({...d,lists:d.lists.map(x=>x.id===l.id?{...x,icon:e.target.value}:x)}))}>{['','🛒','🏠','✈️','🎁','📋'].map(x=><option key={x} value={x}>{x||'Sans icône'}</option>)}</select>
    <button className="ghost" onClick={()=>setData(d=>({...d,lists:[...d.lists,{...l,id:uuid(),name:l.name+' (copie)',items:l.items.map(i=>({...i,id:uuid(),done:false}))}]}))}>Dupliquer</button>
    <button className="ghost" onClick={()=>{E(l.id);N(l.name)}}>Renommer</button>
    <button className="danger" onClick={()=>{if(confirm('Supprimer cette liste et tous ses articles ?'))setData(d=>({...d,lists:d.lists.filter(x=>x.id!==l.id)}))}}>Supprimer</button></div>
   </article>})}</section>:<section>
   <div className="fields"><input aria-label="Rechercher" placeholder="Rechercher un article" value={search} onChange={e=>S(e.target.value)}/><button className="ghost" onClick={()=>H(!shopping)}>{shopping?'Tout afficher':'Mode courses'}</button></div>
   <p>{list.items.filter(i=>i.done).length}/{list.items.length} terminés</p><progress max={Math.max(1,list.items.length)} value={list.items.filter(i=>i.done).length}/>
   {list.items.filter(i=>(!shopping||!i.done)&&i.name.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>Number(a.done)-Number(b.done)||a.category.localeCompare(b.category)).map(i=><article className="item" key={i.id}>
    <label className={i.done?'done':''}><input type="checkbox" checked={i.done} onChange={()=>update(l=>({...l,items:l.items.map(x=>x.id===i.id?{...x,done:!x.done}:x)}))}/><span>{i.name}<small>{i.qty} · {i.category}</small></span></label>
    <button className="ghost" onClick={()=>{E(i.id);N(i.name);Q(i.qty);C(i.category)}}>Modifier</button>
    <button className="danger" onClick={()=>update(l=>({...l,items:l.items.filter(x=>x.id!==i.id)}))}>×</button>
   </article>)}</section>}
  <footer>Listalya · Vos listes, ensemble.</footer>
 </main>
}
function App(){const[shared,SS]=useState(false),[settings,ST]=useState(false);if(settings)return <ServerSettings close={()=>ST(false)}/>;return <><nav><button aria-pressed={!shared} onClick={()=>SS(false)}>Mes listes locales</button><button aria-pressed={shared} onClick={()=>SS(true)}>Listes partagées</button><button aria-label="Paramètres serveur" onClick={()=>ST(true)}>⚙</button></nav>{shared?<Shared/>:<Local/>}</>}
createRoot(document.getElementById('root')!).render(<App/>);
