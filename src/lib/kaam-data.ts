import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export const workersQuery=queryOptions({queryKey:['workers'],queryFn:async()=>{const {data,error}=await supabase.from('workers').select('*').order('name');if(error)throw error;return data;}});
export const ordersQuery=queryOptions({queryKey:['private','orders'],queryFn:async()=>{const {data,error}=await supabase.from('orders').select('*').order('is_demo').order('created_at',{ascending:false}).limit(50);if(error)throw error;return data;}});
export const sharesQuery=queryOptions({queryKey:['private','shares'],queryFn:async()=>{const {data,error}=await supabase.from('assignments').select('*').order('created_at').limit(500);if(error)throw error;return data;}});
