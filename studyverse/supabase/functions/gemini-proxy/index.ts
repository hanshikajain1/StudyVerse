// Hosted AI: verifies the signed-in user, enforces a daily cap, and calls Gemini with a server-side key.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type'};
const json=(o:unknown,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
  const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const{data:{user}}=await admin.auth.getUser((req.headers.get('Authorization')||'').replace('Bearer ',''));
  if(!user)return json({error:{message:'Sign in first.'}},401);
  const{model='gemini-2.5-flash',body}=await req.json();
  if(!/^gemini-[\w.-]+$/.test(model)||!body)return json({error:{message:'Bad request.'}},400);
  const day=new Date().toISOString().slice(0,10),limit=+(Deno.env.get('DAILY_LIMIT')||100);
  const{data:u}=await admin.from('ai_usage').select('n').eq('user_id',user.id).eq('day',day).maybeSingle();
  if((u?.n||0)>=limit)return json({error:{message:'Daily hosted-AI limit reached. Add your own Gemini key in Settings for unlimited use.'}},429);
  await admin.from('ai_usage').upsert({user_id:user.id,day,n:(u?.n||0)+1});
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':Deno.env.get('GEMINI_API_KEY')!},body:JSON.stringify(body)});
  return new Response(await r.text(),{status:r.status,headers:{...cors,'Content-Type':'application/json'}});
});
