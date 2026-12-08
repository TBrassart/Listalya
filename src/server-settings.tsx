import {useState} from 'react';
import {configKey,serverConfig,validateServer} from './server-config';
export function ServerSettings({close}:{close:()=>void}){
 const initial=serverConfig();
 const [url,U]=useState(initial?.url||''),[key,K]=useState(initial?.key||''),[msg,M]=useState('');
 return <main><button className="ghost" onClick={close}>← Retour</button><h1>Serveur Listalya</h1><p>Configure ton instance Supabase avec son adresse HTTPS et sa clé publique. Les listes locales restent indépendantes.</p>
 <form onSubmit={e=>{e.preventDefault();try{const c=validateServer(url,key);if(!confirm('Changer de serveur ? Les sessions et files de synchronisation sont isolées par adresse.'))return;localStorage.setItem(configKey,JSON.stringify(c));location.reload()}catch(e){M(String(e))}}}>
 <label>Adresse HTTPS<input type="url" required value={url} onChange={e=>U(e.target.value)} placeholder="https://listalya.example.org"/></label>
 <label>Clé publique<input required value={key} onChange={e=>K(e.target.value)} autoComplete="off"/></label><button>Enregistrer et redémarrer</button></form>
 <p role="status">{msg}</p><p>Ne jamais utiliser une clé service_role ou secrète.</p></main>
}
