import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const __dirname = import.meta.dirname;
const test = require('node:test');
const assert = require('node:assert/strict');
const path=require('node:path');
const dir=path.resolve(__dirname,'../../public/labs/modu-brain');
for (const f of ['logic.js','study.js']) require(path.join(dir,f));
const lab=globalThis.ModuLab;
const study=globalThis.LabStudies['modu-brain'];
const original=lab.experiment();
for(const [i,statuses] of [
  ['통과','통과','결정 충돌','결정 충돌'],
  ['통과','통과','인용 누락','통과'],
  ['통과','중복 인용','결정 충돌','결정 충돌']
].entries())test('Modu / '+study.choices[i],()=>{
  const a=study.run(i);
  assert.deepEqual(a,study.run(i));
  const rows=a.trace.slice(1);
  assert.deepEqual(rows.map(r=>r[3]),statuses);
  assert.deepEqual(a.left.metrics,[['확정 표기','4건'],['재검토','0건']]);
  const ok=statuses.filter(x=>x==='통과').length;
  assert.deepEqual(a.right.metrics,[['검사 통과',ok+'건'],['재검토',4-ok+'건']]);
  rows.forEach(([,,src,reason],k)=>{
    if(reason==='중복 인용') return assert.equal(src,'2곳 일치');
    if(reason==='인용 누락') return assert.equal(src,'인용 없음');
    const [start,end]=src.match(/\d+/g).map(Number);
    assert.equal(original.records[k+1].text.slice(start-1,end),original.latest.decisions[k].decision);
  });
  assert.deepEqual(lab.experiment().records,original.records);
  assert.notEqual(a.left.svg,a.right.svg);
  assert.doesNotMatch(a.left.svg+a.right.svg,/NaN|undefined|<script/);
});
