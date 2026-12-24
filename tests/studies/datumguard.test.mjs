import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const __dirname = import.meta.dirname;
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const slug='datumguard';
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
test('strict cycles, distance policy and affected room stay distinct',()=>{
  for (const [i,gap,expected] of [[0,300,64],[1,1,96],[2,1.0001,64]]){
    const {left,right,trace}=study.run(i);
    assert.equal(left.metrics[0][1],'2개');
    assert.equal(right.metrics[0][1],'0개');
    assert.equal(left.metrics[1][1],expected+' ㎡');
    assert.equal(right.metrics[1][1],'96 ㎡');
    assert.equal(trace[1][1],gap+' mm');
    assert.deepEqual(Array.from(trace[2].slice(1)),['2개','3개']);
    assert.equal(trace[3][1],gap<=1?'가상 연결':'연결 보류');
    assert.equal(trace[4][1],gap<=1?'32 ㎡':'미산정');
    assert.equal(trace[5][1],'32 ㎡');
    assert.equal(trace[6][1],'32 ㎡');
  }
});
