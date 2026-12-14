const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toISOString().slice(0,10),addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const uid=()=>Math.random().toString(36).slice(2,9),daysTo=d=>Math.ceil((new Date(d)-new Date(today()))/864e5);
let S=Object.assign({mats:[],cards:[],exam:{date:'',topics:[]},log:[],key:'',model:'gemini-2.5-flash',chat:[]},JSON.parse(localStorage.sv||'{}'));
const save=()=>{S.updated=Date.now();try{localStorage.sv=JSON.stringify(S)}catch{toast('Browser storage is full. Sign in to keep data in the cloud, or delete a material.')}if(typeof cloudPush=='function')cloudPush()};
let view='home',ui={hist:[]};
const NAV=[['home','Dashboard'],['mat','Materials'],['cards','Flashcards'],['rev','Revision'],['plan','Planner'],['exam','Examiner'],['prof','Professor'],['agent','Study Agent'],['acct','Account'],['set','Settings']];
const go=v=>{view=v;render()};
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,5000)}
async function run(fn){$('#busy').hidden=false;try{await fn()}catch(e){toast(e.message)}finally{$('#busy').hidden=true}}

// ---------- stats ----------
function topicStats(){const m={};S.log.forEach(l=>{(m[l.t]??={n:0,ok:0}).n++;l.ok&&m[l.t].ok++});return m}
const isWeak=t=>{const s=topicStats()[t];return s&&s.n>=2&&s.ok/s.n<.6};
const due=()=>S.cards.filter(c=>c.due<=today());

// ---------- card generation ----------
const demoCards=Core.demoCards;
async function genCards(m,n){
  const topic=m.name.replace(/\.\w+$/,'');
  if(!aiOn())return demoCards(m.text,topic).slice(0,n);
  return G.json(`Create ${n} study flashcards from these notes. Return a JSON array of {"q","a","lvl":"easy|medium|hard","topic"}. Topic = short chapter name.\n\n${m.text.slice(0,30000)}`);
}
const newCard=c=>({id:uid(),q:c.q,a:c.a,lvl:c.lvl||'medium',topic:c.topic||'General',ease:2.5,int:0,reps:0,due:today(),mod:Date.now()});

// ---------- views ----------
const V={};
function chart(){const ds=[...Array(7)].map((_,i)=>addD(today(),i-6)),v=ds.map(d=>S.log.filter(l=>l.d==d).length),m=Math.max(1,...v);
 return `<svg viewBox="0 0 280 90" style="width:100%;max-width:520px" role="img" aria-label="Answers per day, last 7 days">${v.map((n,i)=>`<rect x="${i*40+6}" y="${70-n/m*60}" width="28" height="${n/m*60}" rx="4" fill="var(--acc)"/><text x="${i*40+20}" y="84" font-size="9" text-anchor="middle" fill="var(--mut)">${ds[i].slice(5)}</text><text x="${i*40+20}" y="${66-n/m*60}" font-size="9" text-anchor="middle" fill="var(--ink)">${n||''}</text>`).join('')}</svg>`}
function toggleTheme(){S.theme=document.documentElement.dataset.theme=='dark'?'light':'dark';save();render()}
V.acct=()=>{
 if(!cloudOn())return `<h1>Account</h1><div class="card"><p>Accounts are not set up on this site, so your data stays in this browser.</p><p class="mut">Site owner: add your Supabase details to js/config.js (see README).</p></div>`;
 if(!user)return `<h1>Account</h1><div class="card"><p class="mut">Sign in to keep your materials, flashcards and progress on every device.</p>
  <div class="row"><input id="ae" type="email" placeholder="Email" autocomplete="email"><input id="ap" type="password" placeholder="Password (6+ characters)" autocomplete="current-password"></div>
  <div class="row"><button class="b" onclick="signIn()">Sign in</button><button class="b alt" onclick="signUp()">Create account</button><button class="b alt" onclick="resetPw()">Forgot password</button></div></div>`;
 return `<h1>Account</h1><div class="card"><p>Signed in as <b>${esc(user.email)}</b>. Changes sync automatically.</p>
  <div class="row"><button class="b" onclick="run(pushNow).then(()=>toast('Synced'))">Sync now</button><button class="b alt" onclick="signOut()">Sign out</button></div>
  <small>Signing out clears this browser's copy. Your data stays in the cloud. Your Gemini key is never synced.</small></div>
  <div class="card"><h2>Change password</h2><div class="row"><input id="np" type="password" placeholder="New password"><button class="b alt" onclick="newPw()">Update</button></div></div>
  <div class="card"><h2>Delete account</h2><p class="mut">Removes your login and all cloud data. This cannot be undone.</p><button class="b alt" onclick="deleteAccount()">Delete my account</button></div>`};
V.home=()=>{
  const d=due().length,ts=topicStats(),all=Object.values(ts).reduce((a,s)=>[a[0]+s.n,a[1]+s.ok],[0,0]);
  const acc=all[0]?Math.round(all[1]/all[0]*100)+'%':'–';
  return `<div class="hero"><div><div class="big">${d}</div><div>cards due today</div></div>
   <div>${S.exam.date?`<h2 style="color:#fff">Exam in ${daysTo(S.exam.date)} days</h2>`:'<h2 style="color:#fff">No exam date yet</h2>'}
   <button class="b" onclick="go('${d?'rev':S.mats.length?'cards':'mat'}')">${d?'Start revision':S.mats.length?'Make flashcards':'Upload notes'}</button></div></div>
   ${aiOn()?'':'<div class="card row"><span style="flex:1">You are in demo mode. Add a free Gemini key to unlock AI cards, grading, the Professor and the Agent.</span><button class="b" onclick="keyModal()">Add key</button></div>'}
   <div class="grid"><div class="card"><div class="stat">${S.mats.length}</div>materials</div><div class="card"><div class="stat">${S.cards.length}</div>flashcards</div>
   <div class="card"><div class="stat">${acc}</div>accuracy</div><div class="card"><div class="stat">${S.log.length}</div>answers logged</div></div>
   <div class="card"><h2>Answers in the last 7 days</h2>${chart()}</div><div class="card"><h2>Topic performance</h2>${Object.keys(ts).length?Object.entries(ts).map(([t,s])=>{const p=Math.round(s.ok/s.n*100);
    return `<div class="row" style="margin:.3rem 0"><span style="width:160px">${esc(t)}${isWeak(t)?' ⚠️':''}</span><div class="bar ${isWeak(t)?'w':''}" style="flex:1"><i style="width:${p}%"></i></div><small>${p}% · ${s.n}</small></div>`}).join(''):'<p class="empty">Review cards or take an exam to see weak topics here.</p>'}</div>
   <div class="card"><h2>How it flows</h2><p class="mut">Materials → Flashcards → Revision (spaced repetition) → Examiner → weak topics → Planner. The Study Agent can do the first steps for you.</p></div>`;
};
V.mat=()=>`<h1>Materials</h1><label class="drop"><b>Drop PDF, PPTX, DOCX, TXT or images here</b><br><small>or click to choose. Text is read in your browser; scanned pages use OCR.</small>
 <input type="file" multiple hidden accept=".pdf,.pptx,.docx,.txt,.md,.png,.jpg,.jpeg" onchange="addFiles(this.files)"></label>
 ${S.mats.map(m=>`<div class="card row"><div style="flex:1"><b>${esc(m.name)}</b><br><small>${m.text.length.toLocaleString()} characters</small></div>
 <button class="b" onclick="go('cards');ui.mat='${m.id}'">Make cards</button><button class="b alt" onclick="S.mats=S.mats.filter(x=>x.id!='${m.id}');(S.del=S.del||[]).push('${m.id}');save();render()">Delete</button></div>`).join('')||'<p class="empty">No materials yet.</p>'}`;
V.cards=()=>`<h1>Flashcards</h1><div class="card row"><select id="gm">${S.mats.map(m=>`<option value="${m.id}" ${ui.mat==m.id?'selected':''}>${esc(m.name)}</option>`).join('')||'<option>Upload a material first</option>'}</select>
 <input id="gn" type="number" value="12" min="3" max="40" style="width:80px"><button class="b" onclick="makeCards()">Generate</button><small>${aiOn()?'Gemini':'Demo rules'}</small></div>
 ${S.cards.map(c=>`<div class="card"><div class="row" style="margin:0"><span class="tag ${c.lvl}">${c.lvl}</span><span class="tag">${esc(c.topic)}</span><small style="margin-left:auto">mastery</small><div class="bar" style="width:80px"><i style="width:${Math.min(100,c.int*5)}%"></i></div></div>
 <p><b>${esc(c.q)}</b></p><details><summary>Answer</summary>${esc(c.a)}</details></div>`).join('')||'<p class="empty">No cards yet.</p>'}`;
V.rev=()=>{const q=due(),c=q[0];if(!c)return `<h1>Revision</h1><p class="empty">All caught up. Next card is due ${S.cards.length?S.cards.map(c=>c.due).sort()[0]:'once you make some'}.</p>`;
 return `<h1>Revision</h1><small>${q.length} due · ${esc(c.topic)}</small><div class="card"><div class="flash">${esc(c.q)}</div>
 ${ui.show?`<div class="ans">${esc(c.a)}</div><div class="row">${[['Again',0],['Hard',3],['Good',4],['Easy',5]].map(([l,g])=>`<button class="b ${g?'':'alt'}" onclick="grade('${c.id}',${g})">${l}</button>`).join('')}</div>`:`<div class="row" style="justify-content:center"><button class="b" onclick="ui.show=1;render()">Show answer</button></div>`}</div>`};
V.plan=()=>{const tl=timetable();return `<h1>Planner</h1><div class="card row"><label>Exam date <input type="date" value="${S.exam.date}" onchange="S.exam.date=this.value;save();render()"></label>
 ${S.exam.date?`<b>${daysTo(S.exam.date)} days left</b>`:''}</div>
 <div class="card"><h2>Topics</h2>${S.exam.topics.map((t,i)=>`<div class="row" style="margin:.2rem 0"><span style="flex:1">${esc(t.name)}${isWeak(t.name)?' ⚠️ weak':''}</span>
 <select onchange="S.exam.topics[${i}].conf=+this.value;save();render()">${[1,2,3,4,5].map(n=>`<option ${n==t.conf?'selected':''} value="${n}">confidence ${n}</option>`).join('')}</select>
 <button class="b alt" onclick="S.exam.topics.splice(${i},1);save();render()">×</button></div>`).join('')||'<p class="empty">Add topics to build a timetable.</p>'}
 <div class="row"><input id="tn" placeholder="Topic name"><button class="b" onclick="addTopic()">Add</button><button class="b alt" onclick="importTopics()">Import from flashcards</button></div></div>
 <div class="card"><h2>Next 7 days</h2>${tl.map(d=>`<div class="day"><b>${d.date}</b><br>${d.t.map(esc).join(' · ')}</div>`).join('')||'<p class="empty">Nothing planned yet.</p>'}<small>Low confidence and weak quiz topics get more sessions.</small></div>`};
V.exam=()=>`<h1>Examiner</h1><div class="card row"><select id="et"><option value="mcq">MCQ</option><option value="desc">Descriptive</option><option value="code">Coding</option></select>
 <input id="en" type="number" value="5" min="1" max="10" style="width:70px"><button class="b" onclick="makeExam()">Generate</button><small>${aiOn()?'Gemini writes and grades':'Demo: built from your flashcards'}</small></div>
 ${(ui.ex||[]).map((q,i)=>`<div class="card"><b>${i+1}. ${esc(q.q)}</b>${q.opts?q.opts.map((o,j)=>`<div><label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label></div>`).join(''):`<textarea name="q${i}" placeholder="Your answer"></textarea>`}
 ${q.res?`<div class="ans"><b>${q.res.score}/10</b> ${esc(q.res.fb)}</div>`:''}</div>`).join('')}
 ${ui.ex?.length&&!ui.ex[0].res?'<button class="b" onclick="submitExam()">Check answers</button>':''}`;
V.prof=()=>`<h1>Professor</h1><div class="card"><div class="row"><input id="pc" style="flex:1" placeholder="Concept, e.g. recursion" value="${esc(ui.pc||'')}"><select id="pl"><option>beginner</option><option>intermediate</option><option>advanced</option></select><button class="b" onclick="ask()">Explain</button></div>
 <div style="white-space:pre-wrap">${esc(ui.pa||'')}</div></div>`;
V.agent=()=>`<h1>Study Agent</h1><p class="mut">Tell it a goal. It decides which tools to use: read notes, write flashcards, set your exam, add topics. </p>
 ${aiOn()?'':`<div class="card"><h2>Start the agent: add your free Gemini key</h2><div class="row"><input id="ak" type="password" placeholder="Paste your Gemini API key" style="flex:1" onkeydown="event.key=='Enter'&&connectKey('ak')"><button class="b" onclick="connectKey('ak')">Connect and start</button></div><small>Don't have one? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Get a free key</a> (takes a minute). It stays in your browser.</small></div>`}
 <div class="card" style="min-height:220px">${S.chat.map(m=>`<div class="msg ${m.r}">${esc(m.t)}</div>`).join('')||'<p class="empty">Try: "Make flashcards from my latest material and plan my week. Exam on 2027-01-20."</p>'}</div>
 <div class="row"><input id="ag" style="flex:1" placeholder="What should the agent do?" onkeydown="event.key=='Enter'&&agent()"><button class="b" onclick="agent()">Send</button></div>`;
V.set=()=>`<h1>Settings</h1><div class="card"><h2>Gemini</h2><p class="mut">Free key at aistudio.google.com/app/apikey. Stored only in this browser.</p>
 <div class="row"><input id="sk" type="password" placeholder="API key" value="${esc(S.key)}" style="flex:1"><input id="sm" value="${esc(S.model)}"></div>
 <div class="row"><button class="b" onclick="saveSet()">Save</button><button class="b alt" onclick="testKey()">Test connection</button><button class="b alt" onclick="S.key='';save();render()">Remove key</button></div></div>
 <div class="card"><h2>Backup</h2><div class="row"><button class="b alt" onclick="exportData()">Export</button><label class="b alt">Import<input type="file" hidden accept=".json" onchange="importData(this.files[0])"></label>
 <button class="b alt" onclick="confirm('Delete everything?')&&(localStorage.clear(),location.reload())">Reset all</button></div></div>`;

function render(){
  $('#nav').innerHTML=`<div class="logo">Study<b>Verse</b></div>`+NAV.map(([k,l])=>`<button class="${k==view?'on':''}" onclick="go('${k}')">${l}</button>`).join('')+`<button onclick="toggleTheme()">Light / dark</button><div class="mode" style="cursor:pointer" onclick="keyModal()">${S.key?'AI mode · Gemini':hostedOn()?'AI mode · hosted':'Demo mode · tap to add key'}${user?'<br><small>'+esc(user.email)+'</small>':''}</div>`;
  document.documentElement.dataset.theme=S.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
  $('#main').innerHTML=V[view]();
}

// ---------- actions ----------
async function addFiles(fs){await run(async()=>{for(const f of fs){try{S.mats.push({id:uid(),name:f.name,text:await parseFile(f)})}catch(e){toast(f.name+': '+e.message)}}save();render()})}
function makeCards(){const m=S.mats.find(x=>x.id==$('#gm').value);if(!m)return toast('Upload a material first.');
  run(async()=>{const c=await genCards(m,+$('#gn').value);S.cards.push(...c.map(newCard));save();render()})}
function grade(id,q){const i=S.cards.findIndex(x=>x.id==id);S.cards[i]=Core.sm2(S.cards[i],q,today());
  S.log.push({t:S.cards[i].topic,ok:q>=3,d:today(),i:uid()});ui.show=0;save();render()}
function addTopic(){const n=$('#tn').value.trim();if(n){S.exam.topics.push({name:n,conf:3});save();render()}}
function importTopics(){[...new Set(S.cards.map(c=>c.topic))].forEach(n=>{if(!S.exam.topics.some(t=>t.name==n))S.exam.topics.push({name:n,conf:3})});save();render()}
const timetable=()=>Core.timetable(S.exam.topics,isWeak,S.exam.date?daysTo(S.exam.date):null,today());
async function makeExam(){
  const type=$('#et').value,n=+$('#en').value;if(!S.cards.length&&!S.mats.length)return toast('Add materials or flashcards first.');
  await run(async()=>{
    if(aiOn()){const notes=S.mats.map(m=>m.text).join('\n').slice(0,30000);
      const shape=type=='mcq'?'{"q","opts":[4 strings],"ans":index,"topic","model":"why"}':'{"q","model":"ideal answer","topic"}';
      const kind=type=='code'?'coding questions (answer is code)':type=='desc'?'descriptive questions':'multiple choice questions';
      ui.ex=(await G.json(`Write ${n} ${kind} from these notes. Return a JSON array of ${shape}.\n\n${notes}`)).map(q=>({...q,type}));
    }else{const cs=[...S.cards].sort(()=>Math.random()-.5).slice(0,n);
      ui.ex=cs.map(c=>{if(type=='mcq'&&S.cards.length>=4){const o=[c.a,...S.cards.filter(x=>x.id!=c.id).sort(()=>Math.random()-.5).slice(0,3).map(x=>x.a)].sort(()=>Math.random()-.5);
        return{q:c.q,opts:o.map(x=>x.slice(0,140)),ans:o.indexOf(c.a),topic:c.topic,type:'mcq'}}return{q:c.q,model:c.a,topic:c.topic,type:'desc'}})}
    render()})}
function submitExam(){run(async()=>{for(const[i,q]of ui.ex.entries()){
  const el=document.querySelector(`[name=q${i}]:checked`)||document.querySelector(`textarea[name=q${i}]`),a=el?.value||'';
  if(q.opts)q.res={score:+a==q.ans&&a!==''?10:0,fb:(a!==''&&+a==q.ans?'Correct. ':'Answer: '+q.opts[q.ans]+'. ')+(q.model||'')};
  else if(aiOn())q.res=await G.json(`Grade this answer to "${q.q}". Ideal: ${q.model}. Student: ${a||'(blank)'}. Return JSON {"score":0-10,"fb":"2 sentences of feedback"}`);
  else q.res={score:Core.keywordScore(q.model,a),fb:'Keyword match only. Ideal: '+q.model}
  S.log.push({t:q.topic||'General',ok:q.res.score>=6,d:today(),i:uid()})}save();render()})}
function ask(){const c=$('#pc').value.trim(),l=$('#pl').value;ui.pc=c;if(!c)return;
  run(async()=>{if(aiOn())ui.pa=await G.text(`Explain "${c}" at ${l} level with an analogy and a worked example.${S.mats.length?' Use these notes if relevant:\n'+S.mats.map(m=>m.text).join('\n').slice(0,12000):''}`,'You are a patient professor.');
  else{const k=c.toLowerCase().split(/\s+/),ps=S.mats.flatMap(m=>m.text.split(/(?<=[.!?])\s+/)).map(s=>[k.filter(w=>s.toLowerCase().includes(w)).length,s]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,4);
    ui.pa=ps.length?'From your notes:\n\n'+ps.map(x=>'• '+x[1]).join('\n\n')+'\n\n(Add a Gemini key for analogies and examples.)':'Nothing found in your notes. Add a Gemini key for a full explanation.'}render()})}

// ---------- agent ----------
const P=(p,r)=>({type:'OBJECT',properties:p,required:r});
const DECL=[
 {name:'list_materials',description:'List uploaded study materials with ids.'},
 {name:'read_material',description:'Read text of a material.',parameters:P({id:{type:'STRING'}},['id'])},
 {name:'add_flashcards',description:'Save flashcards.',parameters:P({cards:{type:'ARRAY',items:P({q:{type:'STRING'},a:{type:'STRING'},lvl:{type:'STRING'},topic:{type:'STRING'}},['q','a'])}},['cards'])},
 {name:'set_exam',description:'Set exam date as YYYY-MM-DD.',parameters:P({date:{type:'STRING'}},['date'])},
 {name:'add_topics',description:'Add exam topics with confidence 1-5.',parameters:P({topics:{type:'ARRAY',items:P({name:{type:'STRING'},confidence:{type:'NUMBER'}},['name'])}},['topics'])},
 {name:'get_timetable',description:'Get the 7-day timetable.'}];
const TOOLS={
 list_materials:()=>S.mats.map(m=>({id:m.id,name:m.name,chars:m.text.length})),
 read_material:a=>{const m=S.mats.find(x=>x.id==a.id)||S.mats.at(-1);if(!m)throw Error('No materials');return m.text.slice(0,20000)},
 add_flashcards:a=>{S.cards.push(...a.cards.map(newCard));return{added:a.cards.length}},
 set_exam:a=>{S.exam.date=a.date;return'ok'},
 add_topics:a=>{a.topics.forEach(t=>S.exam.topics.push({name:t.name,conf:Math.min(5,Math.max(1,Math.round(t.confidence||3)))}));return'ok'},
 get_timetable:()=>timetable()};
function agent(){const t=$('#ag').value.trim();if(!t)return;if(!aiOn())return keyModal();
  S.chat.push({r:'user',t});ui.hist.push({role:'user',parts:[{text:t}]});
// ---------- bring-your-own-key dialog ----------
function keyModal(){const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="card"><h2>Connect Gemini (free)</h2>
 <p class="mut">Each person uses their own key, so anyone can use StudyVerse. The key stays in this browser and is sent only to Google.</p>
 <ol><li>Open <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio</a> and sign in.</li><li>Choose <b>Create API key</b> and copy it.</li><li>Paste it here.</li></ol>
 <div class="row"><input id="mk" type="password" placeholder="Paste API key" style="flex:1" onkeydown="event.key=='Enter'&&connectKey()"></div>
 <div class="row"><button class="b" onclick="connectKey()">Connect</button><button class="b alt" onclick="closeModal()">Use demo mode</button></div></div>`;$('#mk').focus()}
function closeModal(){S.skip=1;save();$('#modal').hidden=true}
function connectKey(id='mk'){const k=$('#'+id).value.trim();if(!k)return toast('Paste your key first.');const old=S.key;S.key=k;
  run(async()=>{try{await G.text('Reply with OK')}catch(e){S.key=old;throw Error('Key rejected: '+e.message)}save();$('#modal').hidden=true;render();toast('Connected to Gemini ✓')})}
render();
if(!S.key&&!S.skip&&!CFG.HOSTED_AI)keyModal();
  run(async()=>{const r=await G.agent(ui.hist,DECL,(n,a)=>TOOLS[n](a),n=>{S.chat.push({r:'tool',t:'🔧 '+n});render()});S.chat.push({r:'bot',t:r});save();render()})}

// ---------- settings ----------
function saveSet(){S.key=$('#sk').value.trim();S.model=$('#sm').value.trim()||'gemini-2.5-flash';save();render();toast('Saved')}
function testKey(){S.key=$('#sk').value.trim();S.model=$('#sm').value.trim();run(async()=>{await G.text('Reply with OK');save();render();toast('Connected to Gemini ✓')})}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='studyverse-backup.json';a.click()}
async function importData(f){try{S=Object.assign(S,JSON.parse(await f.text()));save();render()}catch{toast('Not a valid backup file.')}}
render();
cloudInit();
