import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
type AppContext = { session:Session|null; language:string; setLanguage:(v:string)=>void; lowBandwidth:boolean; setLowBandwidth:(v:boolean)=>void; signIn:()=>void };
const Context=createContext<AppContext|null>(null);
export function useApp() { const c=useContext(Context); if(!c)throw new Error('App context missing'); return c; }
export function AppProvider({children,onSignIn}:{children:ReactNode;onSignIn:()=>void}) {
 const [session,setSession]=useState<Session|null>(null); const [language,setLanguage]=useState('Marathi'); const [lowBandwidth,setLowBandwidth]=useState(false); const queryClient=useQueryClient();
 useEffect(()=>{void supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data}=supabase.auth.onAuthStateChange((_e,s)=>{setSession(s); void queryClient.invalidateQueries({queryKey:['private']});});return()=>data.subscription.unsubscribe();},[queryClient]);
 useEffect(()=>{const c=supabase.channel(`facility-updates-${crypto.randomUUID()}`).on('postgres_changes',{event:'UPDATE',schema:'public',table:'facilities'},()=>{void queryClient.invalidateQueries({queryKey:['facilities']});void queryClient.invalidateQueries({queryKey:['private']});}).subscribe(); return()=>{void supabase.removeChannel(c);};},[queryClient]);
 useEffect(()=>{if(!session)return;const c=supabase.channel(`patient-notifications-${crypto.randomUUID()}`).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${session.user.id}`},()=>{void queryClient.invalidateQueries({queryKey:['private']});}).subscribe();return()=>{void supabase.removeChannel(c);};},[session,queryClient]);
 return <Context.Provider value={{session,language,setLanguage,lowBandwidth,setLowBandwidth,signIn:onSignIn}}>{children}</Context.Provider>;
}
