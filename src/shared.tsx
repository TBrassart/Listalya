import {useEffect,useRef,useState,useCallback} from 'react';
import type {Session} from '@supabase/supabase-js';
import {rank,inviteCode} from './productivity';
import {templates} from './local-tools';
import {InviteQR,InviteScan,LiveScan} from './invite-qr';
import {cloud,serverScope} from './cloud';
import {read,write,overlay,type Item,type Op} from './queue';
type Group={id:string;name:string;owner_id:string};
type SharedList={archived?:boolean;color?:string;icon?:string;id:string;name:string;group_id:string};
export function Shared(){
 const [session,S]=useState<Session|null>(null),[ready,R]=useState(false),[email,E]=useState(''),[password,P]=useState('');
 const [groups,G]=useState<Group[]>([]),[group,SG]=useState(''),[lists,L]=useState<SharedList[]>([]),[active,A]=useState(''),[items,I]=useState<Item[]>([]);
 const [name,N]=useState(''),[qty,Q]=useState(''),[category,C]=useState(''),[code,K]=useState(''),[invite,V]=useState(''),[members,SM]=useState<string[]>([]);
 const [history,HH]=useState<{kind:string;created_at:string}[]>([]);const [message,M]=useState(''),[busy,B]=useState(false),[live,T]=useState(false),[pending,SP]=useState(0),[shopping,H]=useState(false),[search,SS]=useState('');
 const [manual,SMO]=useState(false),[showArchives,SAR]=useState(false);
 const [categories,SC]=useState<string[]>([]);
 const [editing,SE]=useState<string|null>(null);
 const refreshing=useRef(0),flushing=useRef(false);
 const user=session?.user.id;
 // Legacy prefixes intentionally preserved to avoid erasing existing Listéo data.
 const categoryKey='listalya.categories.'+serverScope+'.'+user+'.'+group;
 useEffect(()=>SC(user&&group?read<string[]>(categoryKey,[]):[]),[categoryKey,user,group]);
 const queueKey=('listalya.queue.'+serverScope+'.')+user, cacheKey=('listalya.cache.'+serverScope+'.')+user+'.'+active;
 useEffect(()=>{if(!cloud)return;let mounted=true;cloud.auth.getSession().then(({data,error})=>{if(mounted){S(data.session);R(true);if(error)M(error.message)}});const {data}=cloud.auth.onAuthStateChange((_event,s)=>{S(s);R(true)});return()=>{mounted=false;data.subscription.unsubscribe()}},[]);
 const refresh=useCallback(async()=>{if(!cloud||!user)return;const ticket=++refreshing.current;
  const g=await cloud.from('groups').select('id,name,owner_id');if(ticket!==refreshing.current)return;if(g.error){M(g.error.message);return}
  G(g.data||[]);try{write(('listalya.groups.'+serverScope+'.')+user,g.data)}catch{}
  if(group&&!(g.data||[]).some(x=>x.id===group)){for(const k of Object.keys(localStorage))if(k.startsWith(('listalya.cache.'+serverScope+'.')+user+'.')||k.startsWith(('listalya.lists.'+serverScope+'.')+user+'.'))localStorage.removeItem(k);SG('');A('');L([]);I([]);M('Accès au groupe retiré.');return}
  if(!group){L([]);I([]);return}
  const l=await cloud.from('lists').select('id,name,group_id,color,icon,archived').eq('group_id',group).order('name');if(ticket!==refreshing.current)return;
  if(l.error){M(l.error.message);return}L(l.data||[]);try{write(('listalya.lists.'+serverScope+'.')+user+'.'+group,l.data)}catch{}
  if(active&&!(l.data||[]).some(x=>x.id===active)){A('');I([]);return}
  if(!active){I([]);return}
  const i=await cloud.from('items').select('*').eq('list_id',active).order('position').order('id');if(ticket!==refreshing.current)return;
  if(i.error){M(i.error.message);return}try{write(cacheKey,i.data)}catch{}
  I(overlay(i.data||[],read<Op[]>(queueKey,[]).filter(o=>o.list===active)));
 },[user,group,active,queueKey,cacheKey]);
 const flush=useCallback(async()=>{if(!cloud||!user||flushing.current||!navigator.onLine)return;flushing.current=true;
  try{while(true){const q=read<Op[]>(queueKey,[]);SP(q.length);if(!q.length)break;const sessionCheck=await cloud.auth.getSession();if(sessionCheck.data.session?.user.id!==user)break;const o=q[0];
   const r=await cloud.rpc('apply_item_op',{op_id:o.id,kind:o.kind,item_id:o.item,target_list:o.list,patch:o.patch});
   if(r.error){M('Synchronisation suspendue : '+r.error.message);break}
   write(queueKey,read<Op[]>(queueKey,[]).filter(x=>x.id!==o.id));
  }}catch(e){M(String(e))}finally{SP(read<Op[]>(queueKey,[]).length);flushing.current=false}
 },[user,queueKey]);
 function enqueue(kind:Op['kind'],item:string,patch:Partial<Item>){try{const q=read<Op[]>(queueKey,[]);const op:Op={id:crypto.randomUUID(),list:active,kind,item,patch};write(queueKey,[...q,op]);SP(q.length+1);I(old=>overlay(old,[op]));void flush().then(refresh)}catch(e){M(String(e))}}
 useEffect(()=>{G(user?read<Group[]>(('listalya.groups.'+serverScope+'.')+user,[]):[]);SG('');A('');L([]);I([])},[user]);
 useEffect(()=>{L(user&&group?read<SharedList[]>(('listalya.lists.'+serverScope+'.')+user+'.'+group,[]):[]);A('');I([]);HH([])},[user,group]);
 useEffect(()=>{if(user&&active)I(overlay(read<Item[]>(cacheKey,[]),read<Op[]>(queueKey,[]).filter(o=>o.list===active)))},[user,active,cacheKey,queueKey]);
 useEffect(()=>{if(!cloud||!user)return;SP(read<Op[]>(queueKey,[]).length);void refresh();
  const ch=cloud.channel('listalya-'+crypto.randomUUID()).on('postgres_changes',{event:'*',schema:'public',table:'lists'},()=>void refresh()).on('postgres_changes',{event:'*',schema:'public',table:'items'},()=>void refresh()).subscribe(s=>T(s==='SUBSCRIBED'));
  const check=()=>{void flush().then(refresh)};window.addEventListener('online',check);window.addEventListener('focus',check);const timer=setInterval(check,12000);
  return()=>{refreshing.current++;clearInterval(timer);window.removeEventListener('online',check);window.removeEventListener('focus',check);void cloud?.removeChannel(ch);T(false)}
 },[user,refresh,flush,queueKey]);
 async function run(fn:()=>PromiseLike<{error:{message:string}|null}>){if(busy)return;B(true);M('');try{const r=await fn();if(r.error)throw new Error(r.error.message);await refresh()}catch(e){M(e instanceof Error?e.message:String(e))}finally{B(false)}}
 if(!cloud)return <main><h1>Listalya · Listes partagées</h1><p>Le partage sera disponible après la configuration du projet Supabase Listalya. Les listes locales restent accessibles.</p></main>;
 const db=cloud;
 const createFrom=async(title:string,source:{name:string;qty:string;category:string}[],color='#ff354f',icon='')=>{const r=await db.rpc('create_list_with_items',{gid:group,title,entries:source,list_color:color,list_icon:icon});return r};
 if(!ready)return <main>Connexion…</main>;
 if(!session)return <main><h1>Listalya — Connexion</h1><form onSubmit={e=>{e.preventDefault();void run(()=>db.auth.signInWithPassword({email,password}))}}>
  <label>E-mail<input type="email" required value={email} onChange={e=>E(e.target.value)}/></label>
  <label>Mot de passe<input type="password" minLength={8} required value={password} onChange={e=>P(e.target.value)}/></label>
  <button disabled={busy}>Se connecter</button><button type="button" disabled={busy||!email||password.length<8} onClick={()=>void run(async()=>{const r=await db.auth.signUp({email,password});if(!r.error)M('Vérifie ton e-mail si une confirmation est requise.');return r})}>Créer un compte</button></form><p role="status">{message}</p></main>;
 const current=groups.find(g=>g.id===group),selected=lists.find(l=>l.id===active);
 return <main><header><div><span className="brand"><img src={`${import.meta.env.BASE_URL}logo.png`} alt="" width="44" height="44"/>Listalya</span><small>0.9.0 RC6.6 · espace partagé</small><h1>{selected?.name||current?.name||'Mes groupes'}</h1></div>
 <button className="ghost" onClick={()=>void run(()=>db.auth.signOut())}>Déconnexion</button></header>
 <p className="status">{live?'● Temps réel connecté':'○ Temps réel indisponible'} · {pending} modification(s) en attente · {session.user.email}</p><p role="status">{message}</p>
 {pending>0&&<button className="ghost" onClick={()=>{if(confirm('Abandonner la première modification en attente ?')){const q=read<Op[]>(queueKey,[]);write(queueKey,q.slice(1));SP(q.length-1);void refresh()}}}>Abandonner la première modification</button>}
 {group&&<button className="ghost" onClick={()=>{N('');V('');SE(null);Q('');C('');if(active)A('');else SG('')}}>← Retour</button>}
 {!group?<><form onSubmit={e=>{e.preventDefault();void run(async()=>{const r=await db.rpc('create_group',{group_name:name.trim()});if(!r.error)N('');return r})}}><label>Créer un groupe<input value={name} onChange={e=>N(e.target.value)} required maxLength={100}/></label><button disabled={busy}>Créer</button></form>
 <form onSubmit={e=>{e.preventDefault();void run(async()=>{const r=await db.rpc('join_group',{code:inviteCode(code)||code.trim()});if(!r.error)K('');return r})}}><label>Code d’invitation<input value={code} onChange={e=>K(e.target.value)} required/></label><InviteScan onCode={K}/><LiveScan onCode={K}/><button disabled={busy}>Rejoindre</button></form>
 {groups.map(g=><article key={g.id}><button className="open" onClick={()=>SG(g.id)}>{g.name} →</button></article>)}</>:
 !active?<>{current?.owner_id===user&&<article><button onClick={()=>void run(async()=>{const r=await db.rpc('invite_code',{gid:group});if(!r.error)V(r.data||'');return r})}>Afficher l’invitation</button>{invite&&<><p className="invite">{invite}</p><InviteQR code={invite}/><button onClick={async()=>{try{await navigator.clipboard.writeText(invite);M('Code copié')}catch{M('Copie indisponible : sélectionner le code.')}}}>Copier</button><button onClick={async()=>{try{if(navigator.share)await navigator.share({title:'Invitation Listalya',text:invite});else M('Partage natif indisponible : copier le code.')}catch{}}}>Partager</button><small>Ce code donne accès au groupe : partage-le uniquement avec les personnes invitées.</small></>}
 <button onClick={()=>void run(async()=>{const r=await db.rpc('group_members',{gid:group});if(!r.error)SM(r.data||[]);return r})}>Membres</button>
 {members.map(m=><p key={m}>{m===user?'Moi':m}{m!==user&&<button className="danger" onClick={()=>void run(()=>db.rpc('remove_member',{gid:group,member_id:m}))}>Révoquer</button>}</p>)}
 <button onClick={()=>void run(async()=>{const r=await db.rpc('rotate_invite',{gid:group});if(!r.error)V(r.data||'');return r})}>Renouveler l’invitation</button></article>}
 <form onSubmit={e=>{e.preventDefault();void run(async()=>{const r=await db.from('lists').insert({group_id:group,name:name.trim()});if(!r.error)N('');return r})}}><label>Nouvelle liste<input required maxLength={100} value={name} onChange={e=>N(e.target.value)}/></label><button disabled={busy}>Ajouter</button></form>
 <details><summary>Modèles partagés</summary>{templates.map(t=><button key={t.name} disabled={busy} onClick={()=>void run(()=>createFrom(t.name,t.items.map(name=>({name,qty:'',category:''})),'#ff354f',t.icon))}>{t.icon} {t.name}</button>)}</details><button className="ghost" onClick={()=>SAR(!showArchives)}>{showArchives?'Listes actives':'Archives'}</button>{lists.filter(l=>!!l.archived===showArchives).map(l=><article key={l.id}><button className="open" onClick={()=>{A(l.id);HH([])}}><span style={{color:l.color}}>{l.icon} {l.name} →</span></button><button className="ghost" onClick={()=>{const n=prompt('Nom de la liste',l.name);if(n?.trim())void run(()=>db.from('lists').update({name:n.trim()}).eq('id',l.id))}}>Renommer</button><button className="ghost" onClick={()=>void run(()=>db.from('lists').update({archived:!l.archived}).eq('id',l.id))}>{l.archived?'Restaurer':'Archiver'}</button><button className="ghost" disabled={busy} onClick={()=>void run(async()=>{const r=await db.from('items').select('name,qty,category').eq('list_id',l.id);if(r.error)return r;return createFrom((l.name+' (copie)').slice(0,100),r.data||[],l.color,l.icon)})}>Dupliquer</button><label>Couleur<input type="color" value={l.color||'#ff354f'} onChange={e=>void run(()=>db.from('lists').update({color:e.target.value}).eq('id',l.id))}/></label><select aria-label="Icône" value={l.icon||''} onChange={e=>void run(()=>db.from('lists').update({icon:e.target.value}).eq('id',l.id))}>{['','🛒','🏠','✈️','🎁','📋'].map(x=><option key={x} value={x}>{x||'Sans icône'}</option>)}</select><button className="danger" onClick={()=>{if(confirm('Supprimer pour tous les membres ?'))void run(()=>db.from('lists').delete().eq('id',l.id))}}>Supprimer</button></article>)}</>:
 <><datalist id="shared-categories">{categories.map(c=><option key={c} value={c}/>)}</datalist><details><summary>Catégories personnelles du groupe</summary><button onClick={()=>{const c=prompt('Catégorie')?.trim();if(c&&c.length<=60){const next=[...new Set([...categories,c])];write(categoryKey,next);SC(next)}}}>Ajouter</button>{categories.map(c=><button key={c} onClick={()=>{const next=categories.filter(x=>x!==c);write(categoryKey,next);SC(next)}}>{c} ×</button>)}</details><form onSubmit={e=>{e.preventDefault();if(!name.trim())return;const id=editing||crypto.randomUUID();if(editing)enqueue('update',id,{name:name.trim(),qty,category});else enqueue('insert',id,{id,list_id:active,name:name.trim(),qty,category,done:false});SE(null);N('');Q('');C('')}}>
 <label>Article<input required maxLength={100} value={name} onChange={e=>N(e.target.value)}/></label><div className="fields"><label>Quantité<input maxLength={40} value={qty} onChange={e=>Q(e.target.value)}/></label><label>Catégorie<input list="shared-categories" maxLength={60} value={category} onChange={e=>C(e.target.value)}/></label></div>{!editing&&name.trim()&&<div className="suggestions">{rank(items,name).map(i=><button key={i.id} type="button" className="ghost" onClick={()=>{N(i.name);Q(i.qty);C(i.category)}}>{i.name}</button>)}</div>}<button>{editing?'Enregistrer':'Ajouter'}</button>{editing&&<button type="button" className="ghost" onClick={()=>{SE(null);N('');Q('');C('')}}>Annuler</button>}</form>
 <div className="fields"><input aria-label="Rechercher" placeholder="Rechercher" value={search} onChange={e=>SS(e.target.value)}/><button className="ghost" onClick={()=>H(!shopping)}>{shopping?'Tout afficher':'Mode courses'}</button></div>
 <button className="ghost" onClick={()=>SMO(!manual)}>{manual?'Tri automatique':'Ordre manuel'}</button><button className="ghost" onClick={()=>{if(confirm('Tout décocher ?'))items.filter(i=>i.done).forEach(i=>enqueue('update',i.id,{done:false}))}}>Tout décocher</button><button className="ghost" onClick={()=>{if(confirm('Supprimer les articles cochés ?'))items.filter(i=>i.done).forEach(i=>enqueue('delete',i.id,{}))}}>Vider les cochés</button><button className="ghost" onClick={()=>void run(async()=>{const r=await db.rpc('list_history',{target_list:active});if(!r.error)HH(r.data||[]);return r})}>Historique des modifications</button>{history.map((h,j)=><p key={j} className="status">{new Date(h.created_at).toLocaleString('fr-FR')} · {({insert:'Ajout',update:'Modification',delete:'Suppression'} as Record<string,string>)[h.kind]||h.kind}</p>)}<p>{items.filter(i=>i.done).length}/{items.length} terminés</p><progress max={Math.max(1,items.length)} value={items.filter(i=>i.done).length}/>
 {items.filter(i=>(!shopping||!i.done)&&i.name.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>manual?0:Number(a.done)-Number(b.done)||a.category.localeCompare(b.category)).map(i=><article className="item" key={i.id}>
 <label className={i.done?'done':''}><input type="checkbox" checked={i.done} onChange={e=>enqueue('update',i.id,{done:e.target.checked})}/><span>{i.name}<small>{i.qty} · {i.category}</small></span></label>
 {manual&&[-1,1].map(delta=><button key={delta} disabled={busy||pending>0} className="ghost" aria-label={delta<0?'Monter':'Descendre'} onClick={()=>void run(()=>db.rpc('move_shared_item',{target_list:active,item_id:i.id,direction:delta}))}>{delta<0?'↑':'↓'}</button>)}<button className="ghost" onClick={()=>{SE(i.id);N(i.name);Q(i.qty);C(i.category)}}>Modifier</button><button className="danger" onClick={()=>enqueue('delete',i.id,{})}>×</button></article>)}</>}
 </main>;
}
