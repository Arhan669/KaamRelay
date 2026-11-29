import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { isVerbalConfirmation, orderPicture, planRescue, todayIST, daysLeft, type Worker } from './kaam-rules';
type Pending = { kind:'create_order'|'share'|'respond'|'progress'|'release'; payload:Record<string,unknown>; after:number };
export type VoiceBusiness = { token?: string; language:string; mode:'owner'|'worker'; pending?: Pending };
const nul = <T extends object>(t:T)=>({type:['string','null'],...t});
export const kaamTool = {
 type:'function' as const, name:'kaam_relay',
 description:'KaamRelay order-rescue network. Read orders, worker opportunities and deterministic rescue plans; prepare changes; execute a prepared change only after a clear spoken yes. Never invent capacity, workers or pay.',
 parameters:{type:'object',additionalProperties:false,required:['action','order_id','assignment_id','worker_id','product','skill','quantity','completed','own_capacity_per_day','deadline','budget_per_unit','area','accept','delayed','note'],properties:{
  action:{type:'string',enum:['list_orders','order_status','prepare_order','plan_rescue','worker_opportunities','prepare_response','prepare_progress','prepare_release','confirm']},
  order_id:nul({}),assignment_id:nul({}),worker_id:nul({}),product:nul({}),skill:nul({description:'one of: uniforms, stitching, embroidery, papad, snacks, woodwork, furniture, weaving'}),
  quantity:{type:['integer','null']},completed:{type:['integer','null']},own_capacity_per_day:{type:['integer','null']},deadline:nul({description:'YYYY-MM-DD; compute from today'}),budget_per_unit:{type:['number','null']},area:nul({}),accept:{type:['boolean','null']},delayed:{type:['boolean','null']},note:nul({})}},
 strict:true,
};
const Args=z.object({action:z.enum(['list_orders','order_status','prepare_order','plan_rescue','worker_opportunities','prepare_response','prepare_progress','prepare_release','confirm']),order_id:z.string().nullable(),assignment_id:z.string().nullable(),worker_id:z.string().nullable(),product:z.string().max(80).nullable(),skill:z.string().max(30).nullable(),quantity:z.number().int().nullable(),completed:z.number().int().nullable(),own_capacity_per_day:z.number().int().nullable(),deadline:z.string().nullable(),budget_per_unit:z.number().nullable(),area:z.string().max(80).nullable(),accept:z.boolean().nullable(),delayed:z.boolean().nullable(),note:z.string().max(300).nullable()}).strict();
function client(token?:string) {
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']; const url=process.env['SUPABASE_URL'];
 if(!key||!url) throw new Error('Work network connection unavailable');
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{...(token?{headers:{Authorization:`Bearer ${token}`}}:{}),fetch:(input,init)=>{const h=new Headers(init?.headers);if(h.get('Authorization')===`Bearer ${key}`&&key.startsWith('sb_'))h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
}
export async function verifyVoiceUser(token:string) { const {data,error}=await client(token).auth.getUser(token); if(error||!data.user) throw new Error('Please sign in again before changing an order.'); }
async function loadOrder(db:ReturnType<typeof client>, id:string) {
 const {data:order,error}=await db.from('orders').select('*').eq('id',id).maybeSingle(); if(error)throw new Error(error.message); if(!order)return null;
 const {data:shares}=await db.from('assignments').select('*').eq('order_id',id); return {order,shares:shares??[]};
}
export async function runKaamTool(raw:unknown,business:VoiceBusiness,transcripts:{role:string;text:string}[]) {
 const a=Args.parse(raw); const db=client(business.token); const today=todayIST();
 const note='Worker records are synthetic demonstration data. Acceptance is simulated by the signed-in order owner on behalf of demo workers. Numbers are calculated, not guessed.';
 if(a.action==='list_orders'){const {data,error}=await db.from('orders').select('id,product,quantity,completed_qty,deadline,is_demo,status').order('created_at',{ascending:false}).limit(20);if(error)throw new Error(error.message);return {orders:data,today,signed_in:!!business.token,note};}
 if(a.action==='order_status'||a.action==='plan_rescue'){
  if(!a.order_id)return {error:'Call list_orders and choose an order id first.'};
  const loaded=await loadOrder(db,a.order_id); if(!loaded)return {error:'Order not found.'};
  const picture=orderPicture(loaded.order,loaded.shares,today);
  const {data:workers}=await db.from('workers').select('*');
  const names=Object.fromEntries((workers??[]).map(w=>[w.id,w.name]));
  const shares=loaded.shares.map(s=>({assignment_id:s.id,worker:names[s.worker_id]??s.worker_id,quantity:s.quantity,completed:s.completed_qty,status:s.status,pay:s.quantity*Number(s.rate_per_unit)}));
  if(a.action==='order_status')return {order:loaded.order,picture,shares,today,note};
  const plan=planRescue(loaded.order,picture.shortage,(workers??[]) as Worker[],loaded.shares,today);
  if(!plan.allocations.length)return {picture,plan,message:'No eligible worker has capacity at or under the budget. Suggest raising the budget, extending the deadline or telling the customer early.'};
  if(!business.token)return {picture,plan,error:'Sign in to send these offers. The plan is shown for information only.'};
  if(loaded.order.is_demo)return {picture,plan,error:'This is the shared sample order. Ask the user to tap "Make it my order" on the Orders screen first.'};
  business.pending={kind:'share',payload:{order_id:a.order_id,items:plan.allocations.map(x=>({worker_id:x.worker_id,quantity:x.quantity}))},after:transcripts.length};
  return {picture,plan,status:'pending_confirmation',instructions:'Read each worker, pieces and pay. Delayed pieces stay with their worker unless that worker agrees to release them. Ask for a clear yes before sending offers.',note};
 }
 if(a.action==='worker_opportunities'){
  let q=db.from('assignments').select('id,order_id,quantity,completed_qty,rate_per_unit,status,worker_id,orders(product,deadline)').in('status',['proposed','accepted','delayed']);
  if(a.worker_id)q=q.eq('worker_id',a.worker_id);
  const {data,error}=await q.limit(30);if(error)throw new Error(error.message);
  const {data:workers}=await db.from('workers').select('id,name,skills,capacity_per_day,rate_per_unit,current_load,languages');
  return {opportunities:(data??[]).map(s=>({...s,pay:s.quantity*Number(s.rate_per_unit),days_left:s.orders?daysLeft(s.orders.deadline,today):null})),workers,today,note};
 }
 if(!business.token)return {error:'Sign in to save changes. Reading orders and plans does not need sign-in.'};
 if(a.action==='confirm'){
  const p=business.pending; if(!p)return {error:'Prepare a change first.'};
  const said=transcripts.slice(p.after).filter(t=>t.role==='user').map(t=>t.text).join(' ').trim();
  if(!isVerbalConfirmation(said))return {error:'A clear spoken yes after the read-back is required (yes, हाँ, होय, હા). Corrections need a new proposal.'};
  let r;
  if(p.kind==='create_order'){const {data:u}=await db.auth.getUser(business.token);r=await db.from('orders').insert({...(p.payload as Record<string,unknown>),user_id:u.user?.id} as never).select('id').single();}
  else if(p.kind==='share')r=await db.rpc('propose_assignments',{p_order_id:String(p.payload['order_id']),p_items:p.payload['items'] as never});
  else if(p.kind==='respond')r=await db.rpc('respond_assignment',{p_id:String(p.payload['id']),p_accept:Boolean(p.payload['accept'])});
  else if(p.kind==='progress')r=await db.rpc('report_assignment_progress',{p_id:String(p.payload['id']),p_completed:Number(p.payload['completed']),p_delayed:Boolean(p.payload['delayed']),p_note:String(p.payload['note']??'')});
  else r=await db.rpc('release_assignment',{p_id:String(p.payload['id']),p_keep:Number(p.payload['keep'])});
  if(r.error)return {error:r.error.message};
  delete business.pending; return {done:p.kind,result:r.data,next:p.kind==='progress'&&p.payload['delayed']?'Offer to ask the worker to release unfinished pieces, then call plan_rescue.':undefined};
 }
 if(a.action==='prepare_order'){
  if(!a.product||!a.skill||!a.quantity||a.quantity<=0||!a.deadline||a.budget_per_unit===null)return {error:'Ask for product, quantity, deadline, own daily capacity and budget per piece.'};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(a.deadline)||a.deadline<today)return {error:`Deadline must be a date from today (${today}).`};
  const payload={product:a.product,skill:a.skill.toLowerCase(),quantity:a.quantity,completed_qty:Math.max(0,Math.min(a.completed??0,a.quantity)),own_capacity_per_day:Math.max(0,a.own_capacity_per_day??0),deadline:a.deadline,budget_per_unit:a.budget_per_unit,area:a.area??'',language:business.language};
  business.pending={kind:'create_order',payload,after:transcripts.length};
  return {status:'pending_confirmation',proposal:payload,picture:orderPicture({...payload,quality_level:2},[],today),instructions:'Read back the order and the calculated shortage. Ask for a clear yes.'};
 }
 if(!a.assignment_id)return {error:'Call worker_opportunities or order_status to choose a work share first.'};
 if(a.action==='prepare_response'){if(a.accept===null)return {error:'Ask whether the worker accepts or declines.'};business.pending={kind:'respond',payload:{id:a.assignment_id,accept:a.accept},after:transcripts.length};return {status:'pending_confirmation',instructions:'Read the pieces, deadline and pay, and whether they accept. Ask for a clear yes.'};}
 if(a.action==='prepare_progress'){if(a.completed===null)return {error:'Ask how many pieces are finished.'};business.pending={kind:'progress',payload:{id:a.assignment_id,completed:a.completed,delayed:!!a.delayed,note:a.note??''},after:transcripts.length};return {status:'pending_confirmation',instructions:'Read back finished pieces and any delay. Ask for a clear yes.'};}
 if(a.completed===null)return {error:'Ask how many pieces the delayed worker will still make; they must agree to release the rest.'};
 business.pending={kind:'release',payload:{id:a.assignment_id,keep:a.completed},after:transcripts.length};
 return {status:'pending_confirmation',instructions:'Confirm the worker agreed to keep only this many pieces and release the rest. Ask for a clear yes.'};
}
