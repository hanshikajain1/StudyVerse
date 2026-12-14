// Pure logic with no DOM access: used by the browser app and by node tests (tests/core.test.js).
const Core=(()=>{
  const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  // SM-2 spaced repetition. q: 0 again, 3 hard, 4 good, 5 easy.
  function sm2(c,q,today){const o={...c};
    if(q<3){o.reps=0;o.int=1}else{o.int=c.reps==0?1:c.reps==1?6:Math.round(c.int*c.ease);o.reps=c.reps+1}
    o.ease=Math.max(1.3,c.ease+.1-(5-q)*(.08+(5-q)*.02));o.due=addD(today,o.int);o.mod=Date.now();return o}
  // 7-day plan: low confidence and weak topics get more sessions.
  function timetable(topics,weak,examDays,today){
    if(!topics.length)return[];
    const w=topics.map(t=>6-t.conf+(weak(t.name)?2:0)),used=topics.map(()=>0),out=[];
    const last=examDays==null?7:Math.min(7,Math.max(1,examDays));
    for(let d=0;d<last;d++){const t=[];
      for(let k=0;k<Math.min(2,topics.length);k++){let b=-1,bs=-1;
        topics.forEach((x,i)=>{const s=w[i]/(used[i]+1);if(s>bs&&!t.includes(x.name)){bs=s;b=i}});used[b]++;t.push(topics[b].name)}
      out.push({date:addD(today,d),t})}
    return out}
  function demoCards(text,topic){const out=[];
    for(const s of text.split(/(?<=[.!?])\s+/)){
      const m=s.match(/^(.{3,60}?)\s+(is|are|means|refers to)\s+(.{10,220})$/i);if(!m)continue;
      const q=m[2]=='means'?`What does ${m[1]} mean?`:m[2]=='refers to'?`What does ${m[1]} refer to?`:`What ${m[2]} ${m[1]}?`;
      out.push({q,a:s,lvl:s.length>140?'hard':s.length>80?'medium':'easy',topic});if(out.length>=25)break}
    if(!out.length)throw Error('Demo mode needs sentences like "X is Y". Add a Gemini key for any kind of notes.');
    return out}
  function keywordScore(model,answer){const ws=[...new Set((model||'').toLowerCase().match(/\w{5,}/g)||[])],aw=(answer||'').toLowerCase();
    return Math.round(ws.filter(w=>aw.includes(w)).length/Math.max(1,ws.length)*10)}
  // Conflict-free merge of two devices' data: union by id, deletions win, newer card edit wins, logs deduped.
  function merge(a,b){
    const del=[...new Set([...(a.del||[]),...(b.del||[])])],ds=new Set(del),newer=(a.updated||0)>=(b.updated||0)?a:b;
    const byId=(x,y,pick)=>{const m=new Map();[...x,...y].forEach(i=>{if(ds.has(i.id))return;const o=m.get(i.id);m.set(i.id,o?pick(o,i):i)});return[...m.values()]};
    const logs=new Map();[...(a.log||[]),...(b.log||[])].forEach(l=>logs.set(l.i||JSON.stringify(l),l));
    return{...b,...a,mats:byId(a.mats||[],b.mats||[],o=>o),cards:byId(a.cards||[],b.cards||[],(o,i)=>(i.mod||0)>(o.mod||0)?i:o),
      log:[...logs.values()],exam:newer.exam,theme:newer.theme,del,updated:Math.max(a.updated||0,b.updated||0)}}
  return{sm2,timetable,demoCards,keywordScore,merge};
})();
if(typeof module!=='undefined')module.exports=Core;
