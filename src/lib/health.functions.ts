import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
export const getFacilities = createServerFn({method:'GET'}).handler(async () => {
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client=createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{ const headers=new Headers(init?.headers); if(headers.get('Authorization')===`Bearer ${key}`&&key.startsWith('sb_')) headers.delete('Authorization'); headers.set('apikey',key); return fetch(input,{...init,headers}); }}});
 const {data,error}=await client.from('facilities').select('*').order('distance_km').limit(50);
 if(error) throw new Error('Facility information could not be loaded. Please try again.');
 return data;
});
export const prepareOperation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({kind:z.enum(['booking','availability']),facility_id:z.string(),visit_date:z.string().optional(),visit_time:z.string().optional(),available:z.boolean().optional()}).parse(input)).handler(async({data,context})=>{
 const {kind,...args}=data; const {data:result,error}=await context.supabase.rpc('prepare_health_operation',{p_kind:kind,p_arguments:args}); if(error) throw new Error(error.message); return result;
});
export const confirmOperation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:unknown)=>z.object({id:z.uuid()}).parse(input)).handler(async({data,context})=>{
 const {data:result,error}=await context.supabase.rpc('confirm_health_operation',{p_operation_id:data.id}); if(error) throw new Error(error.message); return result;
});
