import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const page = createContext({ location: { search: '' }, URLSearchParams });
const moduleSource = read('showcase/study.js').replace(/^export function /gm, 'function ');
const { studies, board } = runInContext(moduleSource + '\n;({studies,board})', page);

test('All eight galleries load their own simulator preset after its controls', () => {
  assert.equal(studies.length, 8);
  for (const {slug} of studies) {
    const html = read('public/labs/' + slug + '/index.html');
    assert.equal(html.match(/src="\.\.\/preset\.js"/g)?.length, 1);
    assert.match(html, /<script defer src="\.\.\/preset\.js"><\/script>\s*<\/body>/);
  }
});

for (const item of studies) {
  test(item.slug + ' keeps both evidence panels and selected condition across art directions', () => {
    for (const src of item.sources) runInContext(read('public/' + src), page);
    const spec = page.LabStudies[item.slug];
    for (let i=0;i<3;i++) {
      const variants = new Set();
      const report = spec.run(i);
      for (const art of [0,1,2]) {
        page.location.search = '?art=' + art;
        const html = board(item, spec, i);
        assert.ok(html.includes('data-art="' + art + '"'));
        assert.ok(html.includes('href="labs/' + item.slug + '/index.html?study=' + (i+1) + '"'));
        assert.ok(html.includes('data-choice="' + i + '" aria-pressed="true"'));
        assert.ok(html.includes(report.left.svg) && html.includes(report.right.svg));
        assert.doesNotMatch(html, /NaN|undefined|Infinity|<script\b/);
        variants.add(html.split('class="study-pair"')[0].replace(/data-art="\d"/,''));
      }
      assert.equal(variants.size, 3);
      page.location.search = '?art=-1';
      const fallback = board(item, spec, i);
      page.location.search = '';
      assert.equal(board(item, spec, i), fallback);
    }
  });
}
