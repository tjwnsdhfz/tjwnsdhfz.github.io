import { $, el, all, fig, out, row } from "./tools";
import { works } from "./projects";
import { career, activities, studies, originalAwards, waterCase, calculate } from "./archive";
import { detail, shift, testScope, choose, predict, benchmark, monthGrid } from "./experiments";
import { researchShelf, researchLink, researchJump, bindResearch } from "./research";
import { homeLabs } from "./labs";
import { gallery, bindGallery } from "./study";

// All templates use fixed portfolio data. Fragments select a route, never HTML.
const icons = {
  up: 'M6 18 18 6M6 6h12v12',
  right: 'M4 12h16m-7-7 7 7-7 7',
  left: 'M20 12H4m7-7-7 7 7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  top: 'M12 20V4m-7 7 7-7 7 7',
  pdf: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  close: 'M6 6l12 12M18 6 6 18',
};
const icon = name => `<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;

// Older case, award and figure templates still include text arrows.
function withIcons(markup) {
  const symbols = {'↗':'up', '←':'left', '→':'right', '↓':'down', '↺':'reset'};
  return markup.replace(/[↗←→↓↺]/g, symbol => icon(symbols[symbol]));
}

const email = "thatsceo@naver.com";
const pdf = `<a href="Seojun-Kim.pdf" target="_blank" rel="noopener">이전 포트폴리오 PDF ${icon('pdf')}</a>`;
const contact = `<a href="mailto:${email}">${email} ${icon('up')}</a>`;
const sections = {education:'학력',career:'경력',activities:'활동 및 수상',projects:'프로젝트'};
const navigation = Object.entries(sections).map(([id,label])=>`<a href="#${id}">${label}</a>`).join('');
const sheets = `<a class="sheet-link" href="/assets/Seojun-Kim-Portfolio-A3.pdf" target="_blank" rel="noopener" aria-label="A3 포트폴리오 PDF 새 창에서 보기">A3 PDF ${icon('up')}</a>
  <a class="sheet-link" href="/assets/Seojun-Kim-Portfolio-A3.pptx" download aria-label="편집 가능한 A3 포트폴리오 PPTX 내려받기">A3 PPTX ${icon('pdf')}</a>`;
const buttons = navigation + '<a href="#research">연구 도판</a><a href="#labs">기술 실험</a>' + sheets;
const mast = `<a href="#stage" class="skip">본문 바로가기</a>
<header id="mast">
 <a class="name" href="#home" aria-label="김서준 포트폴리오 홈"><svg aria-hidden="true" viewBox="0 0 40 41"><path d="M2 13 20 3l18 10-9 5-9-5-9 5zm0 10 9-5 9 5 9-5 9 5-18 10zm0 0v8l18 10v-8zm18 10v8l18-10v-8z" fill="currentColor"/></svg>Seojun Kim</a>
 <div class="discipline"><b>김서준</b> <i></i> <span>Architecture & AI</span></div>
 <nav id="mainlinks" aria-label="주요 메뉴">${buttons}</nav>
 <button class="hamb" aria-label="메뉴 열기" aria-controls="mobile" aria-expanded="false" aria-haspopup="dialog"><i></i><i></i></button>
</header>`;
const dialogs = `<dialog id="mobile" aria-label="메뉴">
  <div class="spread"><b>Seojun Kim</b><button data-close>닫기 ${icon('close')}</button></div>
  <nav><a href="#home">홈</a>${buttons}${contact}</nav>
</dialog>
<dialog id="zoom" aria-label="이미지 크게 보기"><div class="spread"><span id="caption"></span><button data-close>닫기 ${icon('close')}</button></div><img alt=""></dialog>`;
const foot = `<footer id="foot"><div><div class="label">Contact　 /　 김서준</div>${contact}</div>
  <div class="links">${navigation}${out('https://github.com/tjwnsdhfz','GitHub')}${pdf}<button data-top aria-label="맨 위로">${icon('top')}</button></div>
</footer>`;

function picture(work, first = false) {
  const b2 = work.id === 'datum';
  const file = b2 ? 'b2-revit' : work.id;
  return `<picture>
    <source media="(max-width:760px)" srcset="assets/${file}-sm.webp">
    <img src="assets/${file}.webp" alt="${work.media}" width="${b2 ? 1700 : 2120}" height="${b2 ? 1148 : work.id === 'hillu' ? 1335 : 1342}"
      draggable="false" ${first ? 'fetchpriority="high"' : 'loading="lazy" fetchpriority="low"'}>
  </picture>`;
}

function cvTitle(id,extra='') {
 const n = Object.keys(sections).indexOf(id)+1;
 return `<div class="cv-title"><h2><span>0${n}</span>${sections[id]}</h2>${extra}</div>`;
}

const distinctions=[
 ['2026 SVC Seoul AI 해커톤 with 현대건설','대상','우리 집 AI 비서, 힐루','hillu'],
 ['KIBIM Student Competition','우수상','Context-BIM','context'],
 ['AI 건축문화경진대회','장려상','100 Days Without Rain','water'],
 ['경북대학교 우수 취업동아리','장려상','KREIA 대체투자학회'],
 ['Google AI 노코드 해커톤','우수상','골목상권 재고 관리와 마감 할인 판매 앱 기획'],
];

function profile() {
 const events = [5,6,3,2,4,7,8,9,0,1].map(i=>activities[i]);
 const rows = entries=>entries.map(([date,org,role,task])=>`
    <li><span class="cv-date">${date==='활동'?'':date}</span>
     <div><strong>${org}</strong>${task?`<span class="cv-role">${role}</span>`:''}
     ${task||role?`<p>${task||role}</p>`:''}</div></li>`).join('');
 return `<div class="wrap cv">
  <aside class="cv-person" aria-labelledby="person">
   <img src="profile/kim-seojun.jpg" alt="김서준" width="551" height="709" fetchpriority="high">
   <div><h1 id="person">김서준</h1><p lang="en">Seojun Kim</p></div>
   <div class="cv-story">
    <p>건축과 경제통상을 공부하며 공간을 바꾸면 일하는 방식과 비용이 어떻게 달라지는지 살핍니다.</p>
    <p>셀프스토리지에서 짐이 통로를 지날 수 있는지 재던 경험을 공장 설계로 옮겼습니다. AI와 함께 장비를 들인 뒤의 정비 공간과 공사비를 비교하는 도구를 만들었습니다.</p>
   </div>
   ${researchJump()}
   <div class="cv-contact">${contact}${out('https://github.com/tjwnsdhfz','GitHub')}<a href="#about">소개와 자격 ${icon('right')}</a></div>
   <div class="cv-download">${sheets}</div>
  </aside>
  <div class="cv-records">
   <section id="education">
    ${cvTitle('education')}
    <ul class="cv-list"><li><span class="cv-date">2028.02 졸업 예정</span><div>
     <strong>경북대학교</strong><span class="cv-role">건축학부 건축학전공 5년제 재학</span>
     <p>경제통상학부 복수전공</p>
     <p class="cv-courses">건물시스템계획 1·2, 건축환경계획, 인공지능과 건축, 그린리모델링 실무, 건축시공, 건축과 테크놀로지</p>
    </div></li></ul>
   </section>
   <section id="career">
    ${cvTitle('career')}
    <ul class="cv-list">${rows(career)}</ul>
   </section>
   <section id="activities">
    ${cvTitle('activities')}
    <h3>활동</h3>
    <ul class="cv-list">${rows(events.slice(0,4))}</ul>
    <details class="cv-others"><summary>교육·해커톤·봉사 활동 6건</summary>
     <ul class="cv-list">${rows(events.slice(4))}</ul>
    </details>
    <h3>수상</h3>
    <ul class="cv-list cv-awards">${distinctions.map(([competition,prize,entry,id])=>`
     <li><span class="cv-date">${prize}</span><div><strong>${competition}</strong>
     <p>${id?`<a href="#${id}">${entry} ${icon('right')}</a>`:entry}</p></div></li>`).join('')}</ul>
    <a class="cv-evidence" href="#awards">공동 수상과 증빙 내역 ${icon('right')}</a>
   </section>
  </div>
 </div>`;
}

function b2Details() {
  const views = [
    ['door1', '시험안 반입문 폭', '2,600'],
    ['door2', '조정안 반입문 폭', '2,900'],
    ['duct1', '시험안 급기 덕트 높이', '4,100'],
    ['duct2', '조정안 급기 덕트 높이', '4,450'],
  ];
  return `<div class="detail-plates">${views.map(([file, item, mm]) => `
    <div><img src="factory/b2-${file}.png" alt="${item} ${mm}mm" loading="lazy">
      <span>${item}<b>${mm} mm</b></span></div>`).join('')}
  </div>`;
}

const caseNotes = [
  {
    caption: '제조시설 건축 · Revit으로 만든 864㎡ 가상 조립공장',
    slug: 'datumguard', lab: 'DXF 오차 실험',
    ai: 'Codex로 Revit 연동과 검증 구현 · 결정트리로 검토 순서 제안',
    result: '12개 조합 중 6개 통과 · 원안까지 7개 비교 · 관통부 1건 미결',
    action: '생산 중단 조건 바꾸기', href: 'factory/b2.html#decision',
  },
  {
    slug: 'context-bim', lab: '창 후보 판정 실험',
    caption: '한국과학기술회관 2관 · 외장재 개념 렌더링',
    ai: 'Grounding DINO로 사진에서 창과 문 후보 탐지',
    result: '시연 기록 11건 중 채택 3건, 제외 2건, 보류 6건',
    action: '11개 후보 검토', href: 'context/index.html',
  },
  {
    slug: 'hillu', lab: '월별 예측 오차 실험',
    caption: '힐루 · 가상 단지 시연 화면',
    ai: '후속 LightGBM 모델로 남은 기간의 전력 사용량 예측',
    result: '14개월 실측 비교에서 국내 단지 평균은 AI가, 국내 한 세대와 프랑스 한 가구는 일평균이 더 정확',
    action: '15일 예측 비교', href: '#forecast',
  },
];

function caseRow(work, i) {
  const {caption, ai, result, action, href, slug, lab} = caseNotes[i];
  const b2 = work.id === 'datum';
  return `<article class="workrow">
    <figure>
      <a class="case-cover" href="${b2 ? work.demo : '#' + work.id}" aria-label="${work.title} ${b2 ? 'Revit 시연' : '사례 읽기'}">${picture(work)}</a>
      <figcaption>${caption}</figcaption>
      ${b2?`<details class="cv-revit"><summary>반입문과 급기 덕트 변경 전후 보기</summary>${b2Details()}</details>`:''}
    </figure>
    <div>
      <span class="case-topic"><b>${work.no}</b>　/　${work.tag}</span>
      <h2><a href="#${work.id}">${work.title} ${icon('up')}</a></h2>
      <p>${b2 ? '생산 셀을 3개에서 5개로 늘리는 가상 증설 계획입니다. 기존 생산을 공사 내내 멈추면 원안 유지가, 중단 없이 시공할 수 있으면 문과 덕트를 조정하는 안이 유리합니다.' : work.short}</p>
      <div class="brief">
        <b>내 역할</b><span>${work.role}</span>
        <b>AI 활용</b><span>${ai}</span>
        <b>검증</b><span>${result}</span>
      </div>
      <div class="links">
        <a href="#${work.id}" class="case-link">사례 읽기 ${icon('right')}</a>
        <a href="#labs/${slug}" class="line">비교 도판 ${icon('right')}</a>
        <a href="labs/${slug}/index.html" class="line" data-demo="case-${slug}">${lab} ${icon('up')}</a>
        ${researchLink(slug)}
        ${out('https://github.com/tjwnsdhfz/'+slug, 'GitHub','line')}
      </div>
      <details class="cv-other-links"><summary>${b2?'설계안 비교와 Revit 검증 자료':work.id==='hillu'?'전력 예측 비교와 서비스 시연':'사진과 모델 대조 기록'}</summary>
       <div class="links"><a href="${href}" class="line">${action}</a>
        ${b2 ? `<a href="factory/b2.html" class="line">Revit 적용·복구 영상 ${icon('up')}</a>
          <a class="line" href="factory/b2-evidence.html">AI 대조 실험 ${icon('up')}</a>` : ''}
        ${work.id === 'hillu' ? out(work.demo, work.action, 'line') : ''}
       </div>
      </details>
    </div>
  </article>`;
}

function index(own = false) {
  return `<section id="projects" class="wrap listing ${own ? 'own' : ''}">
    ${own?`<div class="cv-title"><h1>프로젝트</h1><a href="#labs">기술 실험 도판 8개 ${icon('right')}</a></div>`:cvTitle('projects',`<a href="#labs">기술 실험 8개 비교하기 ${icon('right')}</a>`)}
    <p class="cv-projtext">제가 검토할 문제와 비교 조건을 정하고, 코드 작성과 테스트에 Codex를 활용했습니다. Claude와 함께 실험 화면을 구성했습니다. 각 도판에서 세 가지 조건을 비교할 수 있습니다.</p>
    ${researchShelf()}
    ${works.map(caseRow).join('')}
    ${homeLabs(icon)}
    <div class="spread sectionTitle archive"><h2>추가 자료</h2></div>
    <details class="more"><summary><span>DatumGuard 이전 실험</span><small>B2와 다른 모델 · 원자료 보기</small></summary><div class="links"><a class="line" href="factory/">초기 검토 ${icon('up')}</a><a class="line" href="factory/compare.html">R03 공간 비교 ${icon('up')}</a><a class="line" href="factory/cost.html">공개 단가 산출서 ${icon('up')}</a><a class="line" href="factory/operations.html">T25 운영 비교 ${icon('up')}</a>${out('datum/Revit-3D.html#53','신암초 3D','line')}</div></details>
 ${studies.map(([title,cat,desc,file,cap,repo],i)=>`<details data-study="${['kreia','greenmiles','modu-brain','baram-2026'][i]}" class="more"><summary><span>${title}</span><small>${cat}</small></summary><div class="duo"><div><p>${desc}</p>${repo?`<div class="cv-work-links"><a href="labs/${repo}/index.html" data-demo="archive-${repo}">시각화 열기 ${icon('up')}</a>${out('https://github.com/tjwnsdhfz/'+repo,'GitHub 저장소')}</div>`:''}</div>${fig('projects/'+file,cap)}</div></details>`).join('')}
 <a class="line history" href="resume/">이전 CAD 실험과 상세 이력 ${icon('right')}</a>

  </section>`;
}

function homePage() {
  return profile() + index();
}

export function landing() {
  return withIcons(mast + '<main id="stage" tabindex="-1">' + homePage() + '</main>' + foot + dialogs);
}

function background() {
  return `<section class="split block"><h2>작업 방식</h2><div>${row('문제를 정합니다.','셀프스토리지에서 실측한 통로 폭과 공병으로 조율한 작업 순서를 떠올리며, 배관이 들어갈 자리와 작업자가 접근할 공간을 따로 살핍니다.')}${row('AI로 구현합니다.','구현할 기능과 검토할 사례를 설명하고 Codex에 코드 작성과 테스트를 맡겼습니다. 각 작품에서는 개발을 도운 AI와 프로그램 안에서 분류나 예측을 하는 모델을 구분했습니다.')}${row('비교 기준을 남깁니다.','대체투자 인턴으로 해상풍력 산업을 조사할 때는 사업 검토의 전제를 정리했습니다. 힐루에서도 사용량 추정과 요금 계산을 분리해 같은 요율로 두 예측 방법을 비교할 수 있게 했습니다.')}</div></section>
 <section class="split block"><h2>학력과 교육</h2><div>${row('경북대학교 · 2028년 2월 졸업 예정','건축학부 건축학전공 5년제 재학 · 경제통상학부 복수전공')}${row('관련 교과','건물시스템계획1·2, 건축환경계획, 인공지능과 건축, 그린리모델링 실무, 건축시공, 건축과 테크놀로지')}</div></section>
 ${[['경험',career],['활동',activities]].map(([label,items])=>`<section class="split block"><h2>${label}</h2><div>${items.map(([date,name,r,desc])=>`<div class="entry"><div><h3>${name}</h3><small>${date}</small></div>${desc?`<b>${r}</b>`:''}${r?`<p>${desc||r}</p>`:''}</div>`).join('')}</div></section>`).join('')}
 <section class="split block"><h2>자격과 어학</h2><div><p>투자자산운용사 · 전산응용건축제도기능사 · 굴착기운전기능사 · 워드프로세서 · OPIc IH</p><p class="note">본인 이력서 기재 기준</p><a class="line" href="#awards">수상 내역 ${icon('right')}</a></div></section>`;
}

function about(){
 return `<article class="wrap bio"><div class="profile"><div><div class="label">Architecture & AI　/　About</div><h1>Seojun Kim</h1><h2>김서준</h2><p>셀프스토리지에서 현장을 재고 고객과 이야기하며 보관실을 나눴습니다. 같은 면적도 통로의 위치에 따라 짐을 옮기는 거리와 빌려줄 수 있는 공간이 달라졌습니다.</p><p>건축학에서 공간의 쓰임을, 경제통상에서 선택에 따르는 비용을 공부합니다. 제조시설과 건설 현장의 건축·BIM 업무에서 공간과 설비, 운영 기록을 연결하는 일을 하고 싶습니다.</p><div class="links">${contact} ${pdf}</div></div><img src="profile/kim-seojun.jpg" alt="김서준"></div>
 ${background()}
 </article>`
}
function water(){
 return `<article class="wrap case"><a class="path" href="#works">${icon('left')} 프로젝트 목록</a><div class="head"><div><div class="label">Water Battery　/　Archive</div><h1>100 Days<br>Without Rain</h1><h2>비가 그친 뒤 100일을 설계한 캠퍼스</h2></div><div class="meta">가뭄 시나리오 · 배치 대안 비교 · AI 이미지 검토</div></div>${fig('assets/court.webp','집수 지붕과 중정 · AI 시각화')}${waterCase()}${fig('assets/panel.webp','Water Battery · 작업 패널')}</article>`
}


const redirects={research:'home',forecast:'hillu',projects:'home',view:'works',profile:'about',education:'home',career:'home',activities:'home',credentials:'about',datumguard:'datum','modu-brain':'works',greenmiles:'works','baram-2026':'works',contact:'home','home-labs':'home'};

const titles = {
  awards: '수상 내역', about: '소개와 경력', works: '프로젝트', labs: '기술 실험',
  home: '건축 · BIM · AI 포트폴리오', water: 'Water Battery',
};

function renderPage(mode, work) {
  if (work || mode==='water') {
    const item=work ? caseNotes[works.indexOf(work)] : {slug:'water-battery',lab:'100일 물 수지 실험'};
    return `<nav class="wrap case-quick" aria-label="관련 프로젝트 자료"><a href="#projects">${icon('left')} 프로젝트</a>
      <a href="#labs/${item.slug}">비교 실험 ${icon('right')}</a><a href="labs/${item.slug}/index.html" data-demo="detail-${item.slug}">${item.lab} ${icon('up')}</a>
      ${researchLink(item.slug)}
      ${out('https://github.com/tjwnsdhfz/'+item.slug,'GitHub')}</nav>`+(work ? detail(work) : water());
  }
  if (mode === 'labs') return gallery(icon);
  if (mode === 'works') return index(true);
  if (mode === 'about') return about();
  if (mode === 'awards') return `<article class="wrap honors"><div class="label">Seojun Kim　/　수상 내역</div>
    <h1>Awards</h1>${originalAwards}<a class="line" href="#works">프로젝트 목록 ${icon('right')}</a></article>`;
  return homePage();
}

function destinationFor(hash) {
  const study = all('[data-study]').find(e => e.dataset.study === hash);
  if (study) {
    study.open = true;
    return study;
  }
  if (hash === 'forecast') return $('lab');
  if (hash === 'research') return $('research');
  if (hash === 'contact') return $('foot');
  if (hash === 'home-labs') return $('projects');
  if (Object.hasOwn(sections,hash)) return $(hash);
  if (hash === 'credentials') return all('.bio .block')[4];
}

function scrollToRoute(hash) {
  const target = destinationFor(hash);
  if (!target) {
    window.scrollTo(0, 0);
    return;
  }
  target.tabIndex = -1;
  target.focus({preventScroll:true});
  target.scrollIntoView();
}

export function activate(){
 const abort=new AbortController(),on=(e,t,f)=>e.addEventListener(t,f,{signal:abort.signal});
 let first=true, wasHome=true;
 const prevRestoration=history.scrollRestoration;
 history.scrollRestoration='manual';
 function draw(){
  const hash=location.hash.slice(1)||'home';
  const key=hash.startsWith('labs/')?'labs':Object.hasOwn(redirects,hash)?redirects[hash]:hash,w=works.find(v=>v.id===key);
  const mode=w?'work':Object.hasOwn(titles,key)?key:'home';
  const home=mode==='home';
  $('folio').classList.toggle('home',home);
  all('dialog[open]').forEach(e=>e.close());
  const active=home?hash:mode==='labs'?'labs':mode==='awards'?'activities':mode==='about'?'career':'projects';
  all('#mainlinks a, #mobile nav a').forEach(a=>{
    if(a.hash==='#'+active) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(!wasHome||!home) $('stage').innerHTML=withIcons(renderPage(mode,w));
  wasHome=home;
  if(home||mode==='works')bindResearch($('folio'),abort.signal);
  document.title=(w?.title||titles[mode])+' — 김서준 · Seojun Kim';
  if(mode==='labs')bindGallery($('stage'),researchLink);
  if(key==='datum'){shift(0);testScope(true);$('move').oninput=e=>shift(+e.target.value)}
  if(key==='context')choose('003');
  if(key==='hillu'){predict();benchmark();monthGrid();$('month').onchange=()=>{predict();monthGrid($('month').selectedOptions[0].dataset.source)};$('day').oninput=predict}
  if(mode==='water'){calculate();all('input').forEach(n=>n.oninput=()=>calculate());el('.reset').onclick=()=>{all('input').forEach(n=>n.value=n.defaultValue);calculate()}}
  if(!first||!home)$('stage').focus({preventScroll:true});
  const previous=history.state?.portfolioDemo;
  const demo=previous && all('[data-demo]').find(a=>a.dataset.demo===previous&&!a.closest('[hidden]'));
  if(demo){
    demo.focus({preventScroll:true});
    demo.scrollIntoView({block:'center'});
    history.replaceState({...history.state,portfolioDemo:null},'');
  }else scrollToRoute(hash);
  first=false;
 }
 on(el('.hamb'),'click',()=>{el('.hamb').setAttribute('aria-expanded','true');$('mobile').showModal()});
 on($('mobile'),'close',()=>el('.hamb').setAttribute('aria-expanded','false'));
 on($('folio'),'click',e=>{
  const b=e.target.closest('button,a,dialog');if(!b||e.defaultPrevented)return;const v=b.dataset;
  if(b.matches('[data-close],#mobile a')||e.target===b&&b.tagName==='DIALOG')b.closest('dialog').close();
  if(b.matches('.skip')){
    e.preventDefault();
    $('stage').focus();
    return;
  }
  if(v.demo && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){
    history.replaceState({...history.state,portfolioDemo:v.demo},'');
  }
  if(b.matches('a[href^="#"]')&&b.hash===location.hash){
    e.preventDefault();
    scrollToRoute(b.hash.slice(1));
  }
  if(v.scroll)$(v.scroll).scrollIntoView();
  if(v.top!==undefined)window.scrollTo(0,0);
  if(v.shift!==undefined)shift(+v.shift);
  if(v.test)testScope(v.test==='wall');
  if(v.cand)choose(v.cand);
  if(v.monthset)monthGrid(v.monthset);
  if(v.replay!==undefined){$('month').value=v.replay;$('day').value='15';predict();b.closest('tbody').querySelectorAll('tr').forEach(r=>r.classList.toggle('sel',r===b.closest('tr')));$('lab').scrollIntoView()}
  if(v.reset!==undefined){$('month').value='0';$('day').value='15';predict();monthGrid('HOUSE')}
  if(v.img){const im=el('#zoom img');im.src=v.img;im.alt=b.querySelector('img').alt;$('caption').textContent=im.alt;$('zoom').showModal()}
 });
 on(window,'hashchange',draw);
 draw();
 return ()=>{abort.abort();history.scrollRestoration=prevRestoration};
}
