import {createClient} from '@supabase/supabase-js';
const env=import.meta.env;
export const cloud=env.VITE_SUPABASE_URL && env.VITE_SUPABASE_KEY
 ? createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_KEY)
 : null;
