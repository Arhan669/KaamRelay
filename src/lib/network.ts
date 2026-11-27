import { queryOptions } from '@tanstack/react-query';
import { getFacilities } from './health.functions';
export const facilityQuery=queryOptions({queryKey:['facilities'],queryFn:()=>getFacilities(),staleTime:30_000});
