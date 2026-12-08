import {createClient} from '@supabase/supabase-js';
import {serverConfig,validateServer} from './server-config';
const env=import.meta.env;
const config=serverConfig()||(()=>{try{return validateServer(env.VITE_SUPABASE_URL||'',env.VITE_SUPABASE_KEY||'')}catch{return null}})();
export const serverScope=config?encodeURIComponent(config.url):'local';
export const cloud=config?createClient(config.url,config.key,{auth:{storageKey:'listalya.auth.'+serverScope}}):null;
