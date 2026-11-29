import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ChartNoAxesCombined } from 'lucide-react';
import { pageHead,rupees } from '@/lib/kaam-rules';
import { sharesQuery,workersQuery } from '@/lib/kaam-data';
export const Route=createFileRoute('/impact')({head:()=>pageHead('Impact','Measured pieces rescued and worker earnings from recorded work, kept separate from pilot targets.'),component:Impact});
function Impact(){const shares=useQuery(sharesQuery);const workers=useQuery(workersQuery);const s=shares.data??[];
 const agreed=s.filter(x=>['accepted','delayed','done'].includes(x.status));const pieces=agreed.reduce((n,x)=>n+x.quantity,0);const earned=s.reduce((n,x)=>n+x.completed_qty*Number(x.rate_per_unit),0);const people=new Set(agreed.map(x=>x.worker_id)).size;
 const yes=s.filter(x=>x.status!=='proposed');const rate=yes.length?Math.round(agreed.length/yes.length*100):null;
 return <><div className="page-heading"><div><div className="eyebrow">Measured from recorded work · visible to you</div><h1>Impact</h1><p className="subtitle">Real counts from this app’s records. Targets are listed separately.</p></div><ChartNoAxesCombined className="text-primary"/></div>
 <div className="metric-grid"><div className="metric-item"><span>Pieces moved to willing workers</span><strong>{pieces}</strong><span>Accepted work shares</span></div><div className="metric-item"><span>Paid out for finished pieces</span><strong>{rupees(earned)}</strong><span>At each worker’s own rate</span></div><div className="metric-item"><span>Workers who got work</span><strong>{people}</strong><span>of {workers.data?.length??'—'} sample workers · acceptance {rate===null?'not yet measured':rate+'%'}</span></div></div>
 <div className="info-band"><strong>Pilot targets — not results.</strong> 50 home businesses and 200 workers in Pune, Surat and Ahmedabad; 70% of at-risk orders rescued before deadline; 80% of tasks completed by voice alone. These figures are goals until measured in a pilot. The numbers above include demonstration activity with synthetic workers.</div></>;}
