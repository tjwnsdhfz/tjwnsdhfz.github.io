import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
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

test("the exported home introduces the applicant before the eight linked projects", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  assert.ok(main, "Expected a static main element");
  const headings = {
    education: /학력/,
    career: /경력/,
    activities: /활동\s*(?:및|·|&amp;)\s*수상/,
    projects: /프로젝트/,
  };
  // Track nested sections so links in a later archive cannot satisfy the project checks.
  const stack = [];
  const sections = new Map();
  for (const tag of main.matchAll(/<\/?section\b[^>]*>/gi)) {
    if (!tag[0].startsWith("</")) {
      stack.push(tag);
      continue;
    }
    const start = stack.pop();
    assert.ok(start, "Unmatched closing section");
    const id = start[0].match(/\sid="([^"]+)"/)?.[1];
    if (!Object.hasOwn(headings, id)) continue;
    assert.ok(!sections.has(id), `Duplicate section #${id}`);
    assert.doesNotMatch(start[0], /\s(?:hidden\b|aria-hidden="true")/);
    const body = main.slice(start.index, tag.index);
    const title = body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)?.[1] ?? "";
    assert.match(title.replace(/<[^>]+>/g, ""), headings[id], `Heading for #${id}`);
    sections.set(id, body);
  }
  assert.deepEqual([...sections.keys()], Object.keys(headings));
  const articles = [...sections.get("projects").matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi)]
    .map(([markup]) => [...markup.matchAll(/<a\b[^>]*\shref="\/?([^"]+)"/gi)].map((link) => link[1]));
  const linked = new Set();
  for (const slug of [
    "datumguard", "context-bim", "hillu", "water-battery",
    "archipanel-studio", "architectural-line-lock", "greenmiles-mvp", "modu-brain",
  ]) {
    const file = `labs/${slug}/index.html`;
    const article = articles.find((hrefs) => hrefs.includes(file));
    assert.ok(article, `Missing project link for ${slug}`);
    linked.add(article);
    await access(new URL("../out/" + file, import.meta.url));
  }
  assert.equal(linked.size, 8, "Each experiment needs its own project article");
});

test("the home links to the published A3 PowerPoint and PDF", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
  for (const extension of ["pptx", "pdf"]) {
    const asset = `assets/Seojun-Kim-Portfolio-A3.${extension}`;
    assert.ok(html.includes(`href="/${asset}"`), `Missing download for ${asset}`);
    const info = await stat(new URL("../out/" + asset, import.meta.url));
    assert.ok(info.isFile() && info.size > 0, `Empty export for ${asset}`);
  }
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

test("factory geometry and scope drive quantity, price and timeline independently", async () => {
  const { runInNewContext } = await import("node:vm");
  const here = (file) => readFile(new URL("../out/factory/" + file, import.meta.url), "utf8");
  const sandbox = {window:{}};
  runInNewContext(await here('options-geometry.js'), sandbox);
  runInNewContext(await here('study.js'), sandbox);
  const {DGStudy:s,window:{DG_BOXES:data}}=sandbox;
  const result=s.compare(data);
  const flat=arr=>JSON.parse(JSON.stringify(arr));
  assert.deepEqual(flat(result.map(r=>r.slots)),[[3200,-50,1450,600,1500],[3600,150,1250,1200,900],[3400,100,1300,1000,1100],[3500,125,1275,1050,1050]]);
  assert.deepEqual(flat(result.map(r=>[r.total,r.parallel,r.serial,r.min])),[[0,0,0,-400],[198,5,10,-100],[158,4,8,0],[177,5,9,25]]);
  assert.deepEqual(flat(result.map(r=>r.qty)),[[0,0,0,0],[1.44,10.5,1,1.2],[0.72,10.5,1,0.8],[1.08,10.5,1,0.9]]);
  assert.equal(s.compare(data,{...s.defaults,top:130}).some(r=>r.pass),false);
  assert.equal(s.compare(data,{...s.defaults,gateCost:100})[3].total,231);
  assert.equal(s.compare(data,{...s.defaults,gateRate:0.25})[3].parallel,7);
  for(const r of result){
    assert.equal(Object.keys(data[r.key]).length,19);
    assert.match(await here("DatumGuard-"+r.key+".ifc"),/END-ISO-10303-21/);
    for (const mode of ['parallel','serial']){
      const jobs=s.timeline(r,mode);
      assert.equal(jobs[4][1],jobs[3][1]+jobs[3][2]);
      assert.equal(jobs[5][1],Math.max(...jobs.slice(0,5).map(t=>t[1]+t[2])));
      assert.equal(jobs[5][1]+jobs[5][2],r[mode]);
    }
  }
  const coords=(await here('options-coordinates.csv')).trim().split(/\r?\n/).slice(1);
  assert.equal(coords.length,76);
  for(const row of coords){
    const [key,tag,...values]=row.split(',');
    assert.deepEqual(flat(data[key][tag]),values.map(Number));
  }
  const home=await readFile(new URL("../out/index.html",import.meta.url),"utf8");
  assert.match(home,/href="factory\/compare.html"/);
});

test("public unit prices and IFC quantities stay distinct from the hypothetical four-plan study", async () => {
  const out = (file) => readFile(new URL('../out/' + file, import.meta.url), 'utf8');
  const box = {window:{}};
  const vm = await import('node:vm');
  for(const f of ['options-geometry','probes','cost-model']) {
    vm.runInNewContext(await out('factory/'+f+'.js'), box);
  }
  const models = {...box.window.DG_BOXES,...box.window.DG_PROBES};
  const calc = (key, ...args)=>box.DGCost.takeoff(models,key,...args);
  assert.deepEqual(Object.keys(models).map(k=>calc(k).amount),[0,2425053,2414017,2416964,2415491,2416964]);
  const sample = calc('T25');
  assert.deepEqual(Array.from(sample.lines,l=>l.amount), [44968,1539920,181574,627176,21853]);
  assert.equal(sample.min,25);
  assert.equal(calc('T50').min,25);
  assert.equal(calc('T50',0).min,50);
  assert.equal(calc('R03',50).min,-25);
  assert.equal(calc('T25',25,16,4).amount - sample.amount, 181574);
  assert.equal(calc('T25',25,6).lines.at(-1).amount,12710);
  assert.throws(()=>calc('T25',30));
  assert.match(await out("index.html"), /factory\/cost\.html/);
});

test("production window, packing, shift rounding and quote thresholds are independent", async () => {
  const out = file => readFile(new URL('../out/'+file,import.meta.url),'utf8');
  const box = {window:{}};
  const vm = await import('node:vm');
  for(const f of ['options-geometry','probes','cost-model','operations-model']){
    vm.runInNewContext(await out('factory/'+f+'.js'),box);
  }
  const calc = (p={})=>box.FactoryOps.compare({...box.window.DG_BOXES,...box.window.DG_PROBES},p);
  const {a,b,lead,delta} = calc();
  assert.deepEqual([a.stop,b.stop,a.total,b.total,lead,delta],[20,28,36,44,'T25',1473]);
  for(const rate of [40,44,45,50,53,54,60]){
    const r=calc({rate});
    assert.equal(r.b.stop-r.a.stop,rate>=45&&rate<54?8:0);
  }
  assert.equal(calc({rateShock:-10}).diff,1473);
  assert.equal(calc({rateShock:10}).diff,1473);
  assert.equal(calc({loss:100000}).delta,801473);
  assert.equal(calc({pack:30}).lead,'재검토');
  assert.equal(calc({pack:30,window:32}).lead,'T50');
  assert.equal(calc({yaw:5,window:32}).lead,'재검토');
  assert.equal(calc({service:1050}).lead,'재검토');
  assert.equal(calc({layout:'early'}).b.stop,20);
  assert.equal(calc({layout:'early'}).b.total,60);
  assert.equal(calc({extra:8}).lead,'재검토');
  assert.equal(calc({window:32,unpriced:-1473}).lead,'동률');
  assert.equal(calc({window:32,unpriced:-1474}).lead,'T50');
  assert.equal(calc({unpriced:-1474}).lead,'T25');
  assert.match(await out('index.html'),/factory\/operations\.html/);
  assert.match(await out('factory/operations.html'),/revit-review\.mp4/);
});

test("B2 links a captioned, opt-in Revit film and preserves the pre-application state", async () => {
  const exported = file => new URL("../out/" + file, import.meta.url);
  const [home, operations, film, captions] = await Promise.all(
    ["index.html", "factory/operations.html", "factory/b2.html", "factory/b2-ko.vtt"]
      .map(file => readFile(exported(file), "utf8"))
  );
  assert.match(home, /href="factory\/b2\.html"/);
  assert.match(operations, /href="b2\.html"/);
  assert.match(film, /href="\.\.\/#datum"/);
  const player = film.match(/<video\b[^>]*>/)?.[0] ?? "";
  for (const attr of ["controls", "playsinline", 'preload="none"', 'poster="b2-poster.jpg"']) {
    assert.ok(player.includes(attr));
  }
  assert.doesNotMatch(player, /autoplay/);
  assert.match(film, /<source[^>]*src="b2-demo\.mp4"/);
  assert.match(film, /<track[^>]*src="b2-ko\.vtt"/);
  assert.match(captions, /^\uFEFF?WEBVTT/);
  assert.match(captions, /-->/);
  for (const asset of ["b2-demo.mp4", "b2-poster.jpg"]) await access(exported("factory/" + asset));
  for (const series of [["2","0","2"], ["49","59","49"], ["259.270","330.187","259.270"], ["184.443","97.267","184.443"]]) {
    assert.ok(film.includes(series.map(number => `<td>${number}</td>`).join("")));
  }
  assert.doesNotMatch(film, /127\.0\.0\.1|file:\/\/\/|OneDrive/);
});

test("B2 role, evidence and Revit review are discoverable without hiding earlier cases", async () => {
  const out = file => readFile(new URL("../out/"+file,import.meta.url),"utf8");
  const [home, film, evidence, cases] = await Promise.all(["index.html","factory/b2.html","factory/b2-evidence.html","factory/b2-cases.json"].map(out));
  for (const term of ["DatumGuard B2","assets/b2-revit.webp","factory/b2.html#decision","factory/b2-evidence.html","Codex","factory/operations.html","factory/cost.html"]) assert.ok(home.includes(term),term);
  for (const term of ['id="roles"','id="decision"','id="checks"',"29.4%","P-02","W-01","7,091.7만","b2-evidence.html","b2-compare.js"]) assert.ok(film.includes(term),term);
  for (const term of ["b2-cases.json","12개","결정트리","고정 순서","752건","378건"]) assert.ok(evidence.includes(term),term);
  assert.doesNotMatch(home+film+evidence+cases,/OneDrive|file:\/\/\/|127\.0\.0\.1|B2-portfolio-redesign/);
  const rows = JSON.parse(cases);
  assert.equal(rows.length,8);
  for(const row of rows){
    assert.ok(row.identicalByID);
    assert.equal(row.fixed.best,row.tree.best);
    assert.equal(row.rows.length,12);
    assert.equal(row.rows.filter(plan=>plan.feasible).length,row.maxDays===57?2:6);
  }
});

test("manufacturing comparison preserves every option, checks schedule gates and stop crossover",async()=>{
  const { runInNewContext } = await import("node:vm");
  const nodes = {};
  function element(){
    return {dataset:{},style:{},addEventListener:(key,cb)=>{if(key==="input")nodes.run=cb;},setAttribute(){},
      append(x){(this.cells??=[]).push(x);}, replaceChildren(...rows){this.rows=rows;}};
  }
  const document={createElement:element,querySelectorAll:()=>[],getElementById:id=>nodes[id]??=element()};
  const run=([allow,limit,stop])=>{
    [allow,limit,stop].forEach((v,i)=>{document.getElementById(["allow","limit","stop"][i]).value=String(v);});
    if(nodes.run)nodes.run();
  };
  run([1,365,100]);
  runInNewContext(await readFile(new URL("../out/factory/b2-compare.js",import.meta.url),"utf8"),{document});
  const plans=[["original",334.55378,54],["tight+lift",330.18678,59],["tight+prefab",336.58878,57],
    ["kit+lift",336.47878,58],["kit+prefab",342.88078,56],["reserve+lift",342.66078,62],["reserve+prefab",349.06278,60]];
  for(const allow of [0,1]) for(const limit of [365,62,61,60,59,58,57,56,55,54,53]) for(let stop=0;stop<=100;stop++){
    run([allow,limit,stop]);
    const expected=plans.map(([id,cost,days])=>({
      id,ok:!!(days<=limit&&(allow||id!=="original")),
      npv:225.12*(1-1.1**-5)/0.1-(225.12+427.68*stop/100)*days/(365*1.1)-cost-330,
    })).sort((a,b)=>Number(b.ok)-Number(a.ok)||b.npv-a.npv);
    assert.equal(nodes.rows.rows.length,7);
    for(const [i,tr] of nodes.rows.rows.entries()){
      assert.equal(tr.dataset.id,expected[i].id);
      assert.equal(tr.className==="rejected",!expected[i].ok);
      assert.equal(tr.cells[5].textContent,expected[i].npv.toFixed(3));
    }
    assert.equal(nodes.winner.textContent==="충족안 없음",!expected[0].ok);
    assert.equal(nodes.pin.style.left,stop+"%");
  }
});
