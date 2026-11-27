import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { isVerbalConfirmation, tomorrowISO, validateLocation, matchesLocation } from './health-rules';
export type VoiceBusiness = { token?: string; language:string; mode:'patient'|'staff'; pending?: {id:string; after:number} };
export const healthTool = {
 type:'function' as const, name:'health_network', description:'Read verified synthetic facilities, prepare a booking or authorized staff update, or execute an explicitly confirmed pending proposal. Never invent records.',
 parameters:{type:'object',properties:{action:{type:'string',enum:['lookup','prepare_booking','prepare_availability','confirm']},facility_id:{type:['string','null']},visit_date:{type:['string','null']},visit_time:{type:['string','null']},available:{type:['boolean','null']},location:{type:['string','null']}},required:['action','facility_id','visit_date','visit_time','available','location'],additionalProperties:false},strict:true,
};
function client(token?:string) {
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']; const url=process.env['SUPABASE_URL'];
 if(!key||!url) throw new Error('Healthcare connection unavailable');
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{...(token?{headers:{Authorization:`Bearer ${token}`}}:{}),fetch:(input,init)=>{const h=new Headers(init?.headers);if(h.get('Authorization')===`Bearer ${key}`&&key.startsWith('sb_'))h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export async function verifyVoiceUser(token:string) { const {data,error}=await client(token).auth.getUser(token); if(error||!data.user) throw new Error('Please sign in again before booking or changing a facility.'); }
export async function runHealthTool(raw:unknown,business:VoiceBusiness,transcripts:{role:string;text:string}[]) {
 const args=z.object({action:z.enum(['lookup','prepare_booking','prepare_availability','confirm']),facility_id:z.string().nullable(),visit_date:z.string().nullable(),visit_time:z.string().nullable(),available:z.boolean().nullable(),location:z.string().max(100).nullable()}).strict().parse(raw);
 const db=client(business.token);
 if(args.action==='lookup') { if(!args.location)return {error:'Ask for an area name or six-digit Indian PIN code first. Do not infer a location.'}; const location=validateLocation(args.location);if(!location.valid)return {error:location.error};const {data,error}=await db.from('facilities').select('*').order('distance_km').limit(50);if(error)throw new Error(error.message);return {facilities:(data??[]).filter(f=>matchesLocation(f,location.location)),location:location.location,nationwide_discovery:'not_connected',synthetic:true,today:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),tomorrow:tomorrowISO(),note:'All records are synthetic demonstration data. Verification refers to demo records only. Availability expires after 24 hours. No real contact or transport schedule is verified. PIN codes with no recorded verification must return no results. Distances are demo distances from Velhe, not distances from the requested PIN code.'}; }
 if(!business.token) return {error:'Sign in to save a demonstration appointment. Facility lookups do not require sign-in.'};
 if(args.action==='confirm') {
  const pending=business.pending;
  if(!pending) return {error:'Prepare a new proposal first.'};
  const confirmation=transcripts.slice(pending.after).filter(t=>t.role==='user').map(t=>t.text).join(' ').trim();
  if(!isVerbalConfirmation(confirmation)) return {error:'A clear spoken yes after the proposal is required. Ask the patient to say yes, होय करा, हाँ or હા; corrections require a new proposal.'};
  const {data,error}=await db.rpc('confirm_health_operation',{p_operation_id:pending.id});if(error)return {error:error.message,operation_id:pending.id};
  delete business.pending; return {result:data,operation_id:pending.id,synthetic:true};
 }
 if(!args.facility_id) return {error:'Choose a facility first.'};
 if(args.action==='prepare_availability' && business.mode!=='staff')return {error:'Open the authorized staff workspace first.'};
 const kind=args.action==='prepare_booking'?'booking':'availability';
 if(kind==='booking'&&(!args.visit_date||!args.visit_time))return {error:'Ask for exact date and a slot: 09:30 AM, 10:30 AM or 11:30 AM. Never infer a date without reading lookup today/tomorrow.'};
 if(kind==='availability'&&args.available===null)return {error:'Ask whether the general physician is available.'};
 const {data,error}=await db.rpc('prepare_health_operation',{p_kind:kind,p_arguments:{facility_id:args.facility_id,...(kind==='booking'?{visit_date:args.visit_date,visit_time:args.visit_time}:{available:args.available})}});
 if(error||!data)return {error:error?.message??'Proposal failed'};
 business.pending={id:data,after:transcripts.length};
 return {proposal_id:data,kind,arguments:args,synthetic:true,status:'pending_confirmation',instructions:'Read back facility, exact date and time or availability change. Say it is a demonstration only. Ask for a clear yes before execution. Do not announce success yet.'};
}
