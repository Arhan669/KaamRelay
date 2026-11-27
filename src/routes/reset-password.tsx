import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/health-rules';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password','Securely reset your ArogyaSetu Voice account password.'),component:ResetPassword});
function ResetPassword(){const [password,setPassword]=useState('');const [message,setMessage]=useState('');return <section className="max-w-md mx-auto py-10"><h1>Choose a new password</h1><form onSubmit={async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password});setMessage(error?.message??'Password updated. You can return to your appointments.');}}><label htmlFor="new-password" className="form-label">New password</label><input id="new-password" className="form-control" type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/><Button className="mt-5">Update password</Button></form><p role="status" className="text-sm mt-4">{message}</p></section>;}
