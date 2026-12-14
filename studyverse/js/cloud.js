// Supabase auth + per-user cloud sync with merge (no overwrites). Gemini key and chat are never uploaded.
let sb=null,user=null,pushT;
const cloudOn=()=>!!sb,hostedOn=()=>!!(sb&&user&&CFG.HOSTED_AI),aiOn=()=>!!S.key||hostedOn();
const blankData=()=>({mats:[],cards:[],exam:{date:'',topics:[]},log:[],del:[],updated:0});
function cloudInit(){
  if(!CFG.SUPABASE_URL||!CFG.SUPABASE_ANON_KEY||!window.supabase)return;
  sb=supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
  sb.auth.onAuthStateChange((_e,s)=>{user=s?.user||null;
    setTimeout(async()=>{if(user)await pull().catch(e=>toast('Sync failed: '+e.message));render()},0)}); // timeout avoids a supabase-js deadlock
  render();
}
const synced=()=>{const{key,model,chat,skip,...d}=S;return d};
async function pull(){if(S.uid&&S.uid!==user.id)Object.assign(S,blankData());S.uid=user.id;await pushNow()} // other account on this browser: never mix
async function pushNow(){ // fetch remote, merge with local, write back
  if(!user)return;const before=JSON.stringify(synced());
  const{data:row,error}=await sb.from('studyverse_data').select('data').eq('user_id',user.id).maybeSingle();if(error)throw error;
  if(row)Object.assign(S,Core.merge(S,row.data),{uid:user.id});
  const{error:e2}=await sb.from('studyverse_data').upsert({user_id:user.id,data:synced(),updated_at:new Date().toISOString()});if(e2)throw e2;
  localStorage.sv=JSON.stringify(S);if(JSON.stringify(synced())!==before)render();
}
function cloudPush(){if(!sb||!user)return;clearTimeout(pushT);pushT=setTimeout(()=>pushNow().catch(e=>toast('Sync failed: '+e.message)),1500)}
const creds=()=>[$('#ae').value.trim(),$('#ap').value];
const wipeLocal=()=>{Object.assign(S,blankData(),{uid:null});localStorage.sv=JSON.stringify(S);render()};
const signIn=()=>run(async()=>{const[email,password]=creds();const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw error});
const signUp=()=>run(async()=>{const[email,password]=creds();const{data,error}=await sb.auth.signUp({email,password});if(error)throw error;if(!data.session)toast('Check your email to confirm your account, then sign in.')});
const resetPw=()=>run(async()=>{const[email]=creds();if(!email)throw Error('Enter your email first.');const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.href.split('#')[0]});if(error)throw error;toast('Password reset email sent.')});
const newPw=()=>run(async()=>{const{error}=await sb.auth.updateUser({password:$('#np').value});if(error)throw error;toast('Password updated.')});
const signOut=()=>run(async()=>{await pushNow();await sb.auth.signOut();wipeLocal()});
const deleteAccount=()=>{if(!confirm('Permanently delete your account and all cloud data? This cannot be undone.'))return;
  run(async()=>{const{data}=await sb.auth.getSession();
    const r=await fetch(CFG.SUPABASE_URL+'/functions/v1/delete-account',{method:'POST',headers:{Authorization:'Bearer '+data.session.access_token,apikey:CFG.SUPABASE_ANON_KEY}});
    if(!r.ok)throw Error((await r.json().catch(()=>({}))).error?.message||'Could not delete the account. Is the delete-account function deployed?');
    await sb.auth.signOut({scope:'local'});wipeLocal();toast('Account deleted.')})};
