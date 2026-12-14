const test=require('node:test'),assert=require('node:assert/strict'),C=require('../js/core.js');
const card=o=>({id:'c',ease:2.5,int:0,reps:0,due:'2026-01-01',mod:0,...o});
test('sm2: intervals grow 1, 6, then by ease',()=>{
  let c=C.sm2(card(),4,'2026-01-01');assert.equal(c.int,1);assert.equal(c.reps,1);assert.equal(c.due,'2026-01-02');
  c=C.sm2(c,4,'2026-01-02');assert.equal(c.int,6);
  const prev=c.ease;c=C.sm2(c,4,'2026-01-08');assert.equal(c.int,Math.round(6*prev));assert.ok(c.int>6)});
test('sm2: Again resets and ease never drops below 1.3',()=>{
  let c=card({reps:5,int:30});for(let i=0;i<10;i++)c=C.sm2(c,0,'2026-01-01');
  assert.equal(c.reps,0);assert.equal(c.int,1);assert.equal(c.ease,1.3)});
test('timetable: weak/low-confidence topic appears most; respects exam days',()=>{
  const T=[{name:'A',conf:1},{name:'B',conf:5},{name:'C',conf:5}],t=C.timetable(T,()=>false,null,'2026-01-01');
  assert.equal(t.length,7);const n=x=>t.filter(d=>d.t.includes(x)).length;
  assert.equal(n('A'),7);assert.ok(n('A')>n('B')&&n('A')>n('C'));
  assert.equal(C.timetable(T,()=>false,3,'2026-01-01').length,3);assert.deepEqual(C.timetable([],()=>false,null,'x'),[]);
  const w=C.timetable([{name:'X',conf:5},{name:'Y',conf:5},{name:'Z',conf:5}],n=>n=='Z',null,'2026-01-01');
  assert.equal(w.filter(d=>d.t.includes('Z')).length,7)});
test('demoCards extracts definitions and rejects empty text',()=>{
  const c=C.demoCards('Photosynthesis is the process plants use to make food from light. Nothing here.','Bio');
  assert.equal(c.length,1);assert.equal(c[0].q,'What is Photosynthesis?');assert.throws(()=>C.demoCards('hello there','x'))});
test('keywordScore',()=>{assert.equal(C.keywordScore('mitochondria produce energy','Mitochondria produce energy'),10);
  assert.equal(C.keywordScore('mitochondria produce energy','banana'),0)});
test('merge: both devices keep their new cards and logs',()=>{
  const a={cards:[{id:'1',mod:1},{id:'2',mod:1}],mats:[],log:[{i:'x'}],updated:5},b={cards:[{id:'1',mod:1},{id:'3',mod:1}],mats:[],log:[{i:'x'},{i:'y'}],updated:4};
  const m=C.merge(a,b);assert.deepEqual(m.cards.map(c=>c.id).sort(),['1','2','3']);assert.equal(m.log.length,2)});
test('merge: newer card edit wins, deletions stay deleted, newer exam wins',()=>{
  const a={cards:[{id:'1',mod:9,q:'new'}],mats:[{id:'m'}],log:[],exam:{date:'A'},updated:2},b={cards:[{id:'1',mod:3,q:'old'}],mats:[{id:'m'},{id:'n'}],del:['m'],log:[],exam:{date:'B'},updated:7};
  const m=C.merge(a,b);assert.equal(m.cards[0].q,'new');assert.deepEqual(m.mats.map(x=>x.id),['n']);assert.equal(m.exam.date,'B');assert.deepEqual(m.del,['m'])});
