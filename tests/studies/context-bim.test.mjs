import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const __dirname = import.meta.dirname;
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const slug='context-bim';
const root=path.resolve(__dirname,'../../public/labs',slug);
const sandbox=vm.createContext({});
for (const file of ['../../context/hall.js','logic.js','study.js'])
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
test('candidate and panel unions via independent coordinate subdivision',()=>{
  const all=vm.runInContext('hall',sandbox),{width,height,panels}=sandbox.FacadeReview;
  function area(records){
    const boxes=records.map(d=>d.box);
    const cuts=(axis)=>[...new Set([...boxes,...panels].flatMap(b=>[b[axis],b[axis+2]]))].sort((a,b)=>a-b);
    const xs=cuts(0),ys=cuts(1);
    let total=0,inPanel=0,dup=0;
    for(let xi=1;xi<xs.length;xi++)for(let yi=1;yi<ys.length;yi++){
      const x=xs[xi-1],y=ys[yi-1],dx=xs[xi]-x,dy=ys[yi]-y;
      const inside=([x1,y1,x2,y2])=>x>=x1&&x<x2&&y>=y1&&y<y2;
      const n=boxes.filter(inside).length;
      if(!n)continue;
      total+=dx*dy;dup+=dx*dy*(n-1);
      if(panels.some(inside))inPanel+=dx*dy;
    }
    const pct=a=>(100*a/(width*height)).toFixed(2)+'%';
    return [pct(total),pct(inPanel),Math.round(dup).toLocaleString('ko-KR')+' px²'];
  }
  const final=all.filter(d=>d.state==='approved');
  for(const [i,records] of [all,all.filter(d=>d.state==='approved'||d.id==='003'),all.filter(d=>d.state!=='excluded')].entries()){
    const {trace}=study.run(i);
    for(const [j,set] of [[1,records],[2,final]])assert.deepEqual([trace[3][j],trace[4][j],trace[2][j]],area(set));
    assert.equal(trace[3][2],'23.00%');
  }
});
