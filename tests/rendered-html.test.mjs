import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("the retained resume contains the original information architecture", async () => {
  const html = await readFile(new URL("../out/resume/index.html", import.meta.url), "utf8");
  for (const label of ["Education", "Career", "Activities", "Credentials", "Projects", "View"]) assert.match(html, new RegExp(label, "i"));
  assert.match(html, /건축의 복잡한 문제를/);
  assert.match(html, /대구경제교육연구소/);
  assert.match(html, /그린하버투자/);
  assert.match(html, /CES 2026/);
  assert.match(html, /해피무브 더 그린/);
  assert.match(html, /<details/);
  assert.match(html, /<summary/);
  assert.match(html, /application\/ld\+json/);
  assert.doesNotMatch(html, /100\+|312건|9\.5억원|현재 재직|대표 작업/);
});

test("public edit route supports local editing without GitHub token publishing", async () => {
  const edit = await readFile(new URL("../out/edit/index.html", import.meta.url), "utf8");
  const editor = await readFile(new URL("../app/edit/portfolio-editor.tsx", import.meta.url), "utf8");
  assert.match(edit, /내 포트폴리오 직접 수정/);
  assert.match(editor, /JSON 내려받기/);
  assert.match(editor, /내 사진 선택/);
  assert.match(editor, /프로젝트 사진 선택/);
  assert.match(editor, /localStorage/);
  assert.doesNotMatch(`${edit}${editor}`, /api\.github\.com|GitHub에 게시|fine-grained token/);
  await access(new URL("../out/robots.txt", import.meta.url));
  await access(new URL("../out/sitemap.xml", import.meta.url));
});

test("accessibility and motion safeguards remain wired", async () => {
  const [site, css] = await Promise.all([readFile(new URL("../app/portfolio-site.tsx", import.meta.url), "utf8"), readFile(new URL("../app/globals.css", import.meta.url), "utf8")]);
  assert.match(site, /본문 바로가기/);
  assert.match(site, /aria-expanded/);
  assert.match(site, /Escape/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /focus-visible/);
  assert.match(css, /details\[open\]/);
  assert.match(css, /disclosure-mark/);
  assert.match(css, /@media \(max-width: 760px\)/);
});

test("public cover has independent project and demo links on first render", async () => {
  const doc = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
  for (const [id, label, demo] of [
    ["datum", "DatumGuard", "datum/Revit-3D.html#53"],
    ["context", "Context-BIM", "context/index.html"],
    ["hillu", "HILLU", "hillu/HILLU.html"],
  ]) {
    assert.ok(doc.includes(label));
    assert.ok(doc.includes(`href="#${id}"`));
    assert.ok(doc.includes(`href="${demo}"`));
    await access(new URL("../out/" + demo.split("#")[0], import.meta.url));
  }
  for (const file of ["context/facade.svg", "context/perspective.svg", "datum/Revit-solid.csv", "Seojun-Kim.pdf"]) {
    await access(new URL("../out/" + file, import.meta.url));
  }
  assert.match(doc, /application\/ld\+json/);
  assert.match(doc, /href="#awards"/);
  assert.match(doc, /href="#about"/);
  assert.doesNotMatch(doc, /file:\/\/\/|OneDrive|roadview\.png|facade\.png|\.mp4/);
  for (const file of ["context/roadview.png", "context/facade.png", "assets/facade.png", "assets/context.mp4", "assets/hillu.mp4"]) {
    await assert.rejects(access(new URL("../out/" + file, import.meta.url)), { code: "ENOENT" });
  }
});

test("published case studies keep the industrial mockup separate from school evidence", async()=>{
  const out = (file) => readFile(new URL("../out/" + file, import.meta.url), "utf8");
  const [home, workshop, review, resume, content] = await Promise.all(["index.html","factory/index.html","review/index.html","resume/index.html","portfolio-content.json"].map(out));
  for(const link of ["factory/","#forecast","Seojun-Kim.pdf","#datum"]) assert.ok(home.includes('href="'+link+'"'));
  assert.match(home,/제조시설 건축/);
  assert.match(workshop,/가상 모델/);
  assert.match(review,/모의 설계 질의|모의 설계질의/);
  for(const file of ["factory/DatumGuard-R00.ifc","factory/DatumGuard-R01.ifc"]){
    const ifc=await out(file);
    assert.match(ifc,/ISO-10303-21/);
    assert.match(ifc,/END-ISO-10303-21/);
  }
  for(const file of ["assets/months.svg","factory/preview.svg","factory/initial.svg","review/angles.js","review/review.js","factory/coordinates.csv","factory/checks.csv"]) assert.ok((await out(file)).length>80);
  assert.doesNotMatch(resume+content,/사용자 최종 확인|승인 전 공개|상장 미대조|수상 표현은|직접 설계하고 구현했습니다/);
  assert.match(resume,/AI를 활용/);
});
