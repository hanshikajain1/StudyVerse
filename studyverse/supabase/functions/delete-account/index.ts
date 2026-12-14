// Deletes the calling user's login. Their data rows are removed by ON DELETE CASCADE.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type'};
const json=(o:unknown,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
  const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const{data:{user}}=await admin.auth.getUser((req.headers.get('Authorization')||'').replace('Bearer ',''));
  if(!user)return json({error:{message:'Sign in first.'}},401);
  const{error}=await admin.auth.admin.deleteUser(user.id);
  return error?json({error:{message:error.message}},500):json({ok:true});
});
