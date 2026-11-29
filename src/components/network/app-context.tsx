import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
type AppContext = { session:Session|null; language:string; setLanguage:(v:string)=>void; lowBandwidth:boolean; setLowBandwidth:(v:boolean)=>void; signIn:()=>void };
const Context=createContext<AppContext|null>(null);
export function useApp() { const c=useContext(Context); if(!c)throw new Error('App context missing'); return c; }
export function AppProvider({children,onSignIn}:{children:ReactNode;onSignIn:()=>void}) {
 const [session,setSession]=useState<Session|null>(null); const [language,setLanguage]=useState('Auto'); const [lowBandwidth,setLowBandwidth]=useState(false); const queryClient=useQueryClient();
 useEffect(()=>{void supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s); void queryClient.invalidateQueries({queryKey:['private']});});return()=>data.subscription.unsubscribe();},[queryClient]);
 useEffect(()=>{const c=supabase.channel(`work-shares-${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'assignments'},()=>{void queryClient.invalidateQueries({queryKey:['private']});void queryClient.invalidateQueries({queryKey:['workers']});}).subscribe(); return()=>{void supabase.removeChannel(c);};},[queryClient]);
 return <Context.Provider value={{session,language,setLanguage,lowBandwidth,setLowBandwidth,signIn:onSignIn}}>{children}</Context.Provider>;
}
