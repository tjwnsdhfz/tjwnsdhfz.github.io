import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path = '../../public/labs/water-battery/';

require(path+'logic.js');
require(path+'study.js');
const experiment = globalThis.LabStudies['water-battery'];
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
test('water volume conservation, independent closed-form maximum users and one-user failure',()=>{
 [100,80,140].forEach((rain,i)=>{
  const days=100,other=days*5;
  const cons=(20*32.5+25*27.5+25*22.5+25*15+5*10)/1000;
  const initial=Math.min(6000,rain*(45000*.9+35000*.65)*.9/1000);
  const n=Math.floor((initial-other-500)/cons);
  const view=experiment.run(i);
  assert.equal(view.trace[2][0],n.toLocaleString('ko-KR')+'명');
  for (const p of [2500,n,n+1]) {
   const d=WaterBattery.calculate(rain,p);
   assert.equal(d.kept===100,p===n);
   assert.ok(Math.abs(d.end-d.missing-(initial-other-cons*p))<1e-6);
   assert.equal(d.days.filter(r=>r.day&&r.stored>=500).length,d.kept);
   if(p===n+1) assert.equal(d.firstBelow,100);
  }
 });
});
