import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createContext,runInContext} from 'node:vm';
import {fileURLToPath} from 'node:url';

const read = path => readFileSync(new URL('../../' + path, import.meta.url),'utf8');
const page = createContext({location:{search:''},URLSearchParams});
const api = runInContext(read('showcase/study.js').replace(/^export function /gm,'function ') +
  '\n;({studies,board,cpRead,cpScale})',page);

test('Experiment sheets provide all three comparisons, original panels, methods and outputs',()=>{
  for (const item of api.studies) {
    const file = read('public/labs/'+item.slug+'/index.html');
    assert.ok(file.indexOf('../technical.css') < file.indexOf('../paper.css'));
    assert.match(file,/<script defer src="\.\.\/paper\.js"><\/script>\s*<script defer src="\.\.\/preset\.js">/);
    for(const src of item.sources) runInContext(read('public/'+src),page);
    const spec=page.LabStudies[item.slug];
    for (let k=0;k<3;k++) {
      const html=api.board(item,spec,k);
      const report=spec.run(k);
      assert.ok(html.includes(report.left.svg)&&html.includes(report.right.svg));
      assert.equal(html.match(/class="cp-row cp-on"/g)?.length,1);
      assert.ok(html.includes('data-plot="'+k+'" aria-pressed="true"'));
      assert.ok(html.includes('href="labs/data/'+item.slug+'.csv"'));
      assert.ok(html.includes('href="labs/plates.pdf"'));
      assert.ok(html.includes(spec.limit)&&html.includes(spec.method));
      assert.doesNotMatch(html,/값 없음|NaN|Infinity|undefined/);
      const values=Array.from(html.matchAll(/class="cp-num"><span[^>]*><\/span><span>([^<]+)<\/span>/g),m=>m[1]);
      const expected=[];
      for (let j=0;j<3;j++) {
        const {left,right}=spec.run(j);
        const ix=item.slug==='datumguard'||item.slug==='context-bim'?1:0;
        if (item.slug==='modu-brain') expected.push(right.metrics[0][1],right.metrics[1][1]);
        else expected.push(left.metrics[ix][1],right.metrics[ix][1]);
      }
      assert.deepEqual(values,expected,item.slug+' / '+k);
      if(item.slug==='datumguard')assert.match(html,/cp-dot cp-tie/);
    }
  }
});

test('Horizontal plot positions preserve negative gaps, thousands separators and zero',()=>{
  const readValue=text=>api.cpRead({metrics:[['m',text]]},'m').value;
  assert.equal(readValue('−25 mm'),-25);
  assert.equal(readValue('2,703.34g'),2703.34);
  assert.equal(readValue('0 px'),0);
  const {at}=api.cpScale([-25,0,5]);
  assert.ok(at(-25)>=0&&at(-25)<at(0)&&at(0)<at(5)&&at(5)<=100);
  assert.ok(Math.abs((at(0)-at(-25))/(at(5)-at(0))-5)<1e-8);
});

test('Published lab CSVs can be recreated from the current study engines',()=>{
  execFileSync(process.execPath,[fileURLToPath(new URL('../../scripts/export-lab-data.mjs',import.meta.url)),'--check']);
  assert.equal(read('public/labs/plates.pdf').slice(0,5),'%PDF-');
});
