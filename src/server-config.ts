export type ServerConfig={url:string;key:string};
export function validateServer(url:string,key:string):ServerConfig{
 const u=new URL(url.trim());
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw new Error('Utiliser une adresse HTTPS racine, sans identifiants.');
 const k=key.trim();
 if(!k.startsWith('sb_publishable_')){
  try{const p=JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(p.role!=='anon')throw Error()}catch{throw new Error('Clé publique publishable ou anon uniquement.')}
 }
 return {url:u.origin,key:k};
}
export const configKey='listalya.server.v1';
export function serverConfig():ServerConfig|null{
 try{const raw=localStorage.getItem(configKey);if(raw===null)return null;const c=JSON.parse(raw);return validateServer(c.url,c.key)}catch{return null}
}
