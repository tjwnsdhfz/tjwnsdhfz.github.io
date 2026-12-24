import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path = '../../public/labs/greenmiles-mvp/';

require(path+'logic.js');
require(path+'study.js');
const experiment = globalThis.LabStudies['greenmiles-mvp'];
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
test('EPA short ton-mile conversion, segment sum and invariant points',()=>{
 [0.021,0.077,1.086].forEach((factor,i)=>{
  const v=experiment.run(i);
  const grams=kg=>Number(kg.replace(/[,g]/g,''));
  const expected=(200*.186+3600*factor)*1000/(2000*.45359237*1.609344);
  const before=3800*.186*1000/(2000*.45359237*1.609344);
  assert.ok(Math.abs(grams(v.right.metrics[0][1])-expected)<.005);
  assert.ok(Math.abs(grams(v.left.metrics[0][1])-before)<.005);
  assert.equal(v.left.metrics[1][1],'84P');
  assert.equal(v.right.metrics[1][1],'84P');
  assert.equal(v.delta,['CO₂ −84.0%','CO₂ −55.5%','CO₂ +458.4%'][i]);
 });
});
