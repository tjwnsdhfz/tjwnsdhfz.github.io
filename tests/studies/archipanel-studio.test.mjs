import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const __dirname = import.meta.dirname;
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dir = path.resolve(__dirname,'../../public/labs/archipanel-studio');
for (const f of ['sample.js','logic.js','study.js']) require(path.join(dir,f));
const lab=globalThis.panelLab;
const study=globalThis.LabStudies['archipanel-studio'];
const source=JSON.stringify(lab.original);

for (const [i,[x,y,tx,ty,start,space,edge,dist]] of [
  [241,108,271,97,-25,5,10,32.0],
  [295,42,286,71,-24,5,10,30.4],
  [267,79,271,79,1,5,25,4.0]
].entries()) test('A3 / '+study.choices[i],()=>{
  const a=study.run(i);
  assert.deepEqual(study.run(i),a);
  assert.equal(JSON.stringify(lab.original),source);
  assert.equal(a.trace[1][2],tx+' mm');
  assert.equal(a.trace[2][2],ty+' mm');
  assert.equal(a.trace[3][1],String(start).replace('-','−')+' mm');
  assert.equal(a.trace[3][2],space+' mm');
  assert.equal(a.trace[4][2],edge+' mm');
  // For these six objects an independent bounding argument gives a rectangular feasible set.
  // All 190 mm tall frames intersect each other's Y range. The only space left is to the right.
  // X >= (148+118)+5, X <= 420-10-124. The title rule enforces Y>=66+5.
  assert.equal(tx,Math.min(286,Math.max(271,x)));
  assert.equal(ty,Math.min(97,Math.max(71,y)));
  assert.equal(Number(Math.hypot(tx-x,ty-y).toFixed(1)),dist);
  assert.match(a.delta,new RegExp(dist.toFixed(1)+' mm'));
  assert.equal(lab.analyzeBoard(lab.original.map((item,n)=>n===lab.target?{...item,xMm:tx,yMm:ty}:item)).intrusions.length,0);
  assert.notEqual(a.left.svg,a.right.svg);
  assert.doesNotMatch(a.left.svg+a.right.svg,/NaN|undefined|<script/);
});
