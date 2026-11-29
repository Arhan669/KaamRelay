import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PackageCheck } from 'lucide-react';
import { pageHead,type Worker } from '@/lib/kaam-rules';
import { ordersQuery,sharesQuery,workersQuery } from '@/lib/kaam-data';
import { RescueBoard } from '@/components/network/rescue-board';
import { VoicePanel } from '@/components/network/voice-panel';
import { useApp } from '@/components/network/app-context';
export const Route=createFileRoute('/orders')({head:()=>pageHead('Live order rescue','See completed, shared, available and at-risk work, and share the shortage with nearby verified workers.'),component:Orders});
function Orders(){const app=useApp();const orders=useQuery(ordersQuery);const shares=useQuery(sharesQuery);const workers=useQuery(workersQuery);const [sel,setSel]=useState<string|null>(null);
 const list=orders.data??[];const current=list.find(o=>o.id===sel)??list.find(o=>!o.is_demo)??list[0];
 return <><div className="page-heading"><div><div className="eyebrow"><span className="dot"/>Business dashboard</div><h1>Live order rescue</h1><p className="subtitle">Every piece, every worker, every rupee — visible.</p></div><PackageCheck className="text-primary"/></div>
 {orders.error&&<p role="alert" className="text-destructive">Orders could not be loaded.</p>}
 <div className="flex flex-wrap gap-2 mb-4">{list.map(o=><button key={o.id} onClick={()=>setSel(o.id)} className={`pill ${current?.id===o.id?'proposed':''}`}>{o.product} · {o.quantity}{o.is_demo?' (sample)':''}</button>)}</div>
 {current&&workers.data?<RescueBoard order={current} shares={(shares.data??[]).filter(s=>s.order_id===current.id)} workers={workers.data as Worker[]}/>:!orders.error&&<p className="text-sm text-muted-foreground">Loading orders…</p>}
 {!app.session&&<p className="text-xs text-muted-foreground mt-3">Sign in to save your own orders. Speak a new order below.</p>}
 <div className="mt-6"><VoicePanel/></div></>;}
