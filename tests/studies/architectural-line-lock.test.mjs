import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const __dirname = import.meta.dirname;
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const slug='architectural-line-lock';
const root=path.resolve(__dirname,'../../public/labs',slug);
const sandbox=vm.createContext({});
for (const file of ['logic.js','study.js'])
  vm.runInContext(fs.readFileSync(path.resolve(root,file),'utf8'),sandbox);
const study=sandbox.LabStudies[slug];
test('self-contained drawings and reproducible alternatives',()=>{
  assert.equal(study.choices.length,3);
  for(let i=0;i<3;i++){
    const result=study.run(i);
    for(const p of [result.left,result.right]){
      assert.match(p.svg,/viewBox="0 0 480 210"/);
      assert.doesNotMatch(p.svg,/NaN|undefined|<script|<style|<image/);
    }
    assert.notEqual(result.left.svg,result.right.svg);
    assert.deepEqual(result,study.run(i));
  }
});
test('the protected-only check misses omitted line classes and residual spill',()=>{
  for(const [i,n,regions,big] of [[0,189,12,81],[1,50,8,12],[2,319,33,25]]){
    const {left,right,trace}=study.run(i);
    assert.equal(left.metrics[0][1],n+' px');
    assert.equal(left.metrics[1][1],regions+'곳');
    assert.equal(right.metrics[0][1],'0 px');
    assert.equal(right.metrics[1][1],'0곳');
    assert.equal(trace[1][1],'0 px');
    assert.equal(trace[3][1],big+' px');
    assert.equal(trace[4][1],trace[4][2]);
    assert.equal(trace[4][2],'1117 px');
  }
});
