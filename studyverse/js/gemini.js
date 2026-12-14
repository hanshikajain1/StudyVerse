// Gemini client + function-calling agent loop. Uses the user's own key if set, otherwise the hosted proxy (Supabase Edge Function).
const G={
  async raw(body){
    let r;
    if(S.key){for(const m of new Set([S.model,'gemini-2.5-flash','gemini-2.0-flash'])){ // fall back if Google renamed the model
      r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,
        {method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':S.key},body:JSON.stringify(body)});if(r.status!==404)break}}
    else if(hostedOn()){const{data}=await sb.auth.getSession();
      r=await fetch(CFG.SUPABASE_URL+'/functions/v1/gemini-proxy',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.session.access_token,apikey:CFG.SUPABASE_ANON_KEY},body:JSON.stringify({model:S.model,body})})}
    else throw Error('Add your Gemini key in Settings, or sign in to use hosted AI.');
    const j=await r.json();if(!r.ok)throw Error(j.error?.message||'Gemini error '+r.status);
    return j.candidates?.[0]?.content||{role:'model',parts:[]};
  },
  async text(p,sys){const c=await this.raw({systemInstruction:sys?{parts:[{text:sys}]}:undefined,contents:[{role:'user',parts:[{text:p}]}]});return c.parts.map(x=>x.text||'').join('')},
  async json(p){
    const c=await this.raw({contents:[{role:'user',parts:[{text:p}]}],generationConfig:{responseMimeType:'application/json'}});
    return JSON.parse(c.parts.map(x=>x.text||'').join('').replace(/^```json|```$/g,''));
  },
  async agent(contents,decls,run,onStep){
    const sys='You are StudyVerse Agent. Use tools to read the student\'s materials, create flashcards, set the exam date, add topics and build the timetable. Act, then summarise briefly what you did.';
    for(let i=0;i<8;i++){
      const c=await this.raw({systemInstruction:{parts:[{text:sys}]},contents,tools:[{functionDeclarations:decls}]});
      contents.push(c);
      const calls=c.parts.filter(p=>p.functionCall);
      if(!calls.length)return c.parts.map(p=>p.text||'').join('');
      const out=[];
      for(const{functionCall:f}of calls){onStep(f.name,f.args);let r;try{r=await run(f.name,f.args||{})}catch(e){r={error:e.message}}out.push({functionResponse:{name:f.name,response:{result:r}}})}
      contents.push({role:'user',parts:out});
    }
    return 'Stopped after 8 steps.';
  }
};
