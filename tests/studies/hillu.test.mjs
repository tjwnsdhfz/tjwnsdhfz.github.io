import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path = '../../public/labs/hillu/';
require(path+'data.js');
require(path+'logic.js');
require(path+'study.js');
const experiment = globalThis.LabStudies['hillu'];
test('three reproducible scenarios, labelled charts and evidence',()=>{
 assert.equal(experiment.choices.length,3);
 for(let i=0;i<3;i++){
  const v=experiment.run(i);
  assert.deepEqual(experiment.run(i),v);
  for (const p of [v.left,v.right]){
   assert.match(p.svg,/viewBox="0 0 480 210"/);
   assert.doesNotMatch(p.svg,/NaN|undefined|Infinity|<script/);
  }
 }
});
test('same cutoff, same tariff, earlier observations only, leave-one-month-out stability', ()=>{
 const groups = [['KR',15,3363,1909,0],['KR',18,2514,1633,1],['FR',15,13912,17427,0]];
 groups.forEach(([code,day,baseline,ai,flips],i)=>{
  const rows=Hillu.cases.filter(r=>r.source===code).map(r=>{
   const v=Hillu.compare(r,day);
   const copy={...r,daily:r.daily.map((x,k)=>k<day?x:x+100)};
   assert.deepEqual(Hillu.forecast(r,day),Hillu.forecast(copy,day));
   const price=end=>Hillu.bill(end,+r.month.slice(5)).total;
   const mean=r.daily.slice(0,day).reduce((x,y)=>x+y,0)/day;
   const bill=price(r.daily.reduce((x,y)=>x+y,0));
   const err=Math.abs(price(mean*r.daily.length)-bill);
   assert.equal(v.base.error,err);
   assert.equal(v.ai.error,Math.abs(Hillu.forecast(r,day).pred.total-bill));
   return v.ai.error-err;
  });
  const sum=rows.reduce((x,y)=>x+y,0);
  assert.equal(rows.filter(value=>(sum-value)*sum<0).length,flips);
  const view=experiment.run(i);
  assert.equal(view.left.metrics[0][1],baseline.toLocaleString('ko-KR')+'원');
  assert.equal(view.right.metrics[0][1],ai.toLocaleString('ko-KR')+'원');
  if (flips) assert.match(view.finding,/173원/);
 });
});
