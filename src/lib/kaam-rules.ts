export const languages = ['Assamese','Bengali','Bodo','Dogri','Gujarati','Hindi','Kannada','Kashmiri','Konkani','Maithili','Malayalam','Manipuri','Marathi','Nepali','Odia','Punjabi','Sanskrit','Santali','Sindhi','Tamil','Telugu','Urdu'];
export const priorityLanguages = ['Marathi','Hindi','Gujarati'];
export function isConversationLanguage(value: unknown): value is string { return typeof value === 'string' && ['Auto','English',...languages].includes(value); }
export function isVerbalConfirmation(text: string) {
 return /^(yes|yes confirm|confirm|okay|ok|accept|हो|होय|हो करा|होय करा|हाँ|हां|हाँ ठीक है|ठीक है|हाँ पक्का|હા|હા કરો|બરાબર)[.!।\s]*$/iu.test(text.trim());
}
export function todayIST(now = new Date()) { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now); }
/** Working days left including today; 0 once the deadline has passed. */
export function daysLeft(deadline: string, today = todayIST()) {
 const d = (Date.parse(deadline) - Date.parse(today)) / 86_400_000;
 return Number.isFinite(d) ? Math.max(0, Math.floor(d) + 1) : 0;
}
export type Order = { quantity:number; completed_qty:number; own_capacity_per_day:number; deadline:string; budget_per_unit:number; skill:string; quality_level:number; area:string };
export type Share = { worker_id:string; quantity:number; completed_qty:number; status:string };
export type Worker = { id:string; name:string; area:string; skills:string[]; capacity_per_day:number; rate_per_unit:number; quality_level:number; current_load:number; recent_opportunities:number; verified:boolean; languages:string[] };
const active = (s: Share) => s.status === 'accepted' || s.status === 'proposed' || s.status === 'delayed';
/** Deterministic order picture: what is done, shared, coverable by the owner and still at risk. */
export function orderPicture(order: Order, shares: Share[], today = todayIST()) {
 const days = daysLeft(order.deadline, today);
 const remaining = order.quantity - order.completed_qty;
 const shared = shares.filter(active).reduce((n,s)=>n+s.quantity-s.completed_qty,0);
 const delayed = shares.filter(s=>s.status==='delayed').reduce((n,s)=>n+s.quantity-s.completed_qty,0);
 const sharedDone = shares.reduce((n,s)=>n+s.completed_qty,0);
 const ownCapacity = Math.min(order.own_capacity_per_day * days, Math.max(0, remaining - shared));
 const shortage = Math.max(0, remaining - shared - ownCapacity);
 return { days, remaining, shared, delayed, sharedDone, ownCapacity, shortage, atRisk: shortage + delayed };
}
export function freeCapacity(worker: Worker, days: number) { return Math.max(0, worker.capacity_per_day * days - worker.current_load); }
export type Allocation = { worker_id:string; name:string; quantity:number; rate_per_unit:number; pay:number; reasons:string[] };
/**
 * Split `needed` pieces among eligible workers. Eligible: has the skill, meets quality, asks at most the budget,
 * has free capacity before the deadline and no active share already. Fairness: workers with fewer recent
 * opportunities go first and nobody takes more than half when others can help.
 */
export function planRescue(order: Order, needed: number, workers: Worker[], shares: Share[], today = todayIST()) {
 const days = daysLeft(order.deadline, today);
 const busy = new Set(shares.filter(active).map(s=>s.worker_id));
 const city = order.area.split(',').at(-1)?.trim().toLowerCase() ?? '';
 const eligible = workers.filter(w => w.skills.includes(order.skill) && w.quality_level >= order.quality_level && w.rate_per_unit <= order.budget_per_unit && !busy.has(w.id) && freeCapacity(w, days) > 0)
  .sort((a,b)=> a.recent_opportunities - b.recent_opportunities || Number(b.area.toLowerCase().includes(city)) - Number(a.area.toLowerCase().includes(city)) || a.rate_per_unit - b.rate_per_unit || a.id.localeCompare(b.id));
 const cap = eligible.length > 1 ? Math.ceil(needed / 2) : needed;
 const allocations: Allocation[] = []; let left = needed;
 for (const w of eligible) {
  if (left <= 0) break;
  const q = Math.min(left, freeCapacity(w, days), cap);
  if (q <= 0) continue;
  const reasons = [`Can make ${freeCapacity(w,days)} by the deadline`, `Asks ₹${w.rate_per_unit}/piece`, w.recent_opportunities === 0 ? 'Has had no recent work' : `${w.recent_opportunities} recent job${w.recent_opportunities===1?"":"s"}`];
  if (city && w.area.toLowerCase().includes(city)) reasons.push('Same area');
  allocations.push({ worker_id:w.id, name:w.name, quantity:q, rate_per_unit:w.rate_per_unit, pay:q*w.rate_per_unit, reasons });
  left -= q;
 }
 // Second pass lifts the fairness cap if pieces are still uncovered.
 for (const a of allocations) { if (left <= 0) break; const w = eligible.find(x=>x.id===a.worker_id)!; const extra = Math.min(left, freeCapacity(w,days) - a.quantity); if (extra>0){a.quantity+=extra;a.pay=a.quantity*a.rate_per_unit;left-=extra;} }
 return { allocations, uncovered: Math.max(0,left), days, eligibleCount: eligible.length };
}
export function pageHead(title: string, description: string) { return { meta:[{title:`${title} · KaamRelay`},{name:'description',content:description},{property:'og:title',content:`${title} · KaamRelay`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}] }; }
export const rupees = (n:number) => '₹' + Math.round(n).toLocaleString('en-IN');
