import { $, el, all, fig, out, row } from "./tools";
import { works } from "./projects";
import { career, activities, studies, originalAwards, waterCase, calculate } from "./archive";
import { detail, shift, testScope, choose, predict, benchmark, monthGrid } from "./experiments";

// The only interpolated content is this repository's fixed portfolio copy.
// URL fragments only choose a known page, never supply HTML.
const email="thatsceo@naver.com";
const pdf=out('Seojun-Kim.pdf','포트폴리오 PDF');
const contact=`<a href="mailto:${email}">${email} ↗</a>`;
const picture=(w,first=false)=>`<picture><source media="(max-width:760px)" srcset="assets/${w.id==='datum'?'b2-revit':w.id}-sm.webp"><img src="assets/${w.id==='datum'?'b2-revit':w.id}.webp" alt="${w.media}" width="${w.id==='datum'?1700:2120}" height="${w.id==='datum'?1148:1342}" draggable="false" fetchpriority="${first?'high':'low'}" ${first?'':'loading="lazy"'}></picture>`;
const icons={
  up:'M4 20 20 4M5 4h15v15',right:'M3 12h18m-8-8 8 8-8 8',left:'M21 12H3m8-8-8 8 8 8',down:'M12 2v19m-8-8 8 8 8-8',
  pdf:'M12 2v14M6 10l6 6 6-6M3 17v4h18v-4',cube:'M12 1 22 7v10l-10 6-10-6V7zM2 7l10 6 10-6M12 13v10M7 4l10 6'
};
const icon=name=>`<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const buttons=`<a href="#works">프로젝트</a><a href="#about">소개와 경력</a><a href="#awards">수상 내역</a><a class="download" href="Seojun-Kim.pdf" target="_blank" rel="noopener">PDF ${icon('pdf')}</a>`;
const mast=`<a href="#works" class="skip">본문 바로가기</a>
<header id="mast">
 <a class="name" href="#home" aria-label="김서준 포트폴리오 홈"><svg aria-hidden="true" viewBox="0 0 40 41"><path d="M2 13 20 3l18 10-9 5-9-5-9 5zm0 10 9-5 9 5 9-5 9 5-18 10zm0 0v8l18 10v-8zm18 10v8l18-10v-8z" fill="currentColor"/></svg>Seojun Kim</a>
 <div class="discipline"><b>김서준</b> <i></i> <span>Architecture & AI</span></div>
 <nav id="mainlinks" aria-label="주요 메뉴">${buttons}</nav>
 <button class="hamb" aria-label="메뉴 열기" aria-controls="mobile" aria-expanded="false" aria-haspopup="dialog"><i></i><i></i></button>
</header>`;
const dialogs=`<dialog id="mobile" aria-label="메뉴"><div class="spread"><b>Seojun Kim</b><button data-close>닫기 ×</button></div><nav><a href="#home">홈</a>${buttons}${contact}</nav></dialog>
<dialog id="zoom" aria-label="이미지 크게 보기"><div class="spread"><span id="caption"></span><button data-close>닫기 ×</button></div><img alt=""></dialog>`;
const foot=`<footer id="foot"><div><div class="label">Contact　 /　 김서준</div>${contact}</div><div class="links"><a href="#works">프로젝트</a><a href="#about">소개와 경력</a><a href="#awards">수상 내역</a>${out('https://github.com/tjwnsdhfz','GitHub')}${pdf}<button data-top aria-label="맨 위로">${icon('up')}</button></div></footer>`;
const coverNotes=[
 ['가상 조립공장 · Revit 2026','자동 조정 대상　/　관통부 1건은 별도 검토','2 → 0','건','조정안 비교','datum',''],
 ['한국과학기술회관 2관','탐지 후보 11개 중 채택','3','구간','입면 경계 비교','context','외장재 개념 렌더링'],
 ['국내 한 세대 · 2017. 04','일평균 방식의 오차가 더 작음','220','원','15일 예측 비교','hillu','가상 단지 실행 화면']
];
const firstLink=(i)=>['factory/b2.html#decision','context/index.html','#forecast'][i];
const firstAction=(i)=>['생산 중단 조건 바꾸기','11개 후보 검토','15일 예측 비교'][i];
function feature(i){
 const [site,caption,value,unit,act,key,media]=coverNotes[i];
 return `<a class="callout" href="#${key}" aria-label="${works[i].title} ${act}">
  <span class="captionKey">${works[i].title}　/　${site}</span>
  <span class="stat">${value}<small>${unit}</small></span><strong>${caption} ${icon('up')}</strong></a>
  <small class="mediaCaption">${media}</small>`
}
function intro(i){
 const [title,line,explanation,cta,href]=[
   ['공사비를 줄이면<br>생산에도 유리할까?','원안보다 437만 원 저렴한 조정안은 공기가 5일 더 깁니다.','가상 조립공장의 생산 중단 기간을 바꿔 두 안의 투자 가치를 비교해 보세요.','조건별 비교','factory/b2.html#decision'],
  ['사진에서 찾은 창을<br>도면과 대조합니다.','유리에 비친 창도 건물의 창일까요?','설계자가 AI의 제안을 보고 반영할 경계를 정하도록 검토 절차를 기획했습니다.','입면 검토 보기','#context'],
  ['한 달의 전기요금을<br>보름 만에 예측합니다.','AI는 단순한 일평균 계산보다 얼마나 정확할까요?','팀장으로 예산과 요금 기준을 기획하고, 후속 실험에서 두 예측을 비교했습니다.','15일 예측 비교','#forecast']
 ][i];
  if(i===0)return `<div class="label"><i></i> 김서준　 /　 제조시설 건축 · BIM 설계 검토</div>
  <h1>${title}</h1>
  <p>${line} ${explanation}</p>
  <div class="links"><a class="readCase" href="${href}">${cta} ${icon('right')}</a><a href="factory/b2.html">Revit 시연 86초 ${icon('up')}</a></div>
  <a class="role-jump" href="#datum">DatumGuard B2　/　내 역할과 AI 검증 ${icon('right')}</a>`;
 return `<div class="label"><i></i> 김서준　 /　 제조시설 건축 · BIM 설계 검토</div>
 <h1>${title}</h1>
 <p>${line}<br>${explanation}</p>
 <div class="links"><a class="readCase" href="${href}">${cta} ${icon('up')}</a><a href="#${works[i].id}">${works[i].title} ${icon('right')}</a></div>`
}
function hero(n=0){
 return `<section class="hero" aria-label="대표 프로젝트" aria-roledescription="슬라이드 쇼">
 <div class="covers">${works.map((w,i)=>`<div class="slide panel${i} ${i===n?'current':''}" aria-hidden="true">${picture(w,i===n)}</div>`).join('')}</div>
 <a id="full" href="#${works[n].id}" tabindex="-1" aria-hidden="true"></a>
 <div class="introCover">
 ${intro(n)}
 </div>
 <div class="feature" aria-live="polite" aria-atomic="true">${feature(n)}</div>
 <div class="pager"><span id="page">${works[n].no} <i></i> 03</span><button aria-label="이전 표지" data-step="-1">${icon('left')}</button><button aria-label="다음 표지" data-step="1">${icon('right')}</button></div>
 <div class="rail">${works.map((w,i)=>`<button data-index="${i}" aria-label="${w.title} 표지 보기" aria-pressed="${n===i}"><img width="95" height="58" src="assets/${w.id==='datum'?'b2-revit-sm':w.id+'-thumb'}.webp" alt=""><span><small>${w.no}　 ${w.tag}</small><b>${w.title}</b></span></button>`).join('')}
 <a href="#works">전체 작업 ${icon('down')}</a></div></section>`;
}
function index(own=false){
 return `<section id="listing" class="wrap listing ${own?'own':''}">
 ${own?'':`<div class="split greeting"><div class="introId"><div class="label">김서준　/　Seojun Kim</div>
 <p>경북대학교 건축학전공 5년제<br>경제통상학부 복수전공<br>2028년 2월 졸업 예정</p><a class="line" href="#about">소개와 경력　↗</a></div><div>
 <h2>통로를 실측하며 배운 것</h2>
 <p>셀프스토리지에서 고객의 짐이 통로를 지날 수 있는지 재고, 보관실 크기와 동선을 평면에 반영했습니다. 공장에서도 비슷한 질문이 생깁니다. 장비가 문을 통과해도, 설치하고 나면 정비할 자리가 남을까요?</p>
  <p>DatumGuard B2에서는 설계 변경 한 건이 간섭·물량·공사비·공기·투자 판단에 미치는 영향을 한 번에 보고, 적용 직전으로 되돌릴 수 있게 해 달라고 요청했습니다. Codex가 가상 모델과 코드를 만들고 Revit에서 적용과 복구를 시험했습니다.</p>
 <div class="links">${pdf}<a href="#awards">수상 내역　↗</a></div></div></div>`}
 <div class="spread sectionTitle">${own?'<h1>Selected work</h1>':'<h2>Selected work</h2>'}<span>01 — 03</span></div>
 ${works.map((w,i)=>`<article class="workrow"><figure><a class="thumb exhibit x${i}" href="${i===0?'factory/b2.html':'#'+w.id}" aria-label="${w.title} ${i===0?'가상 공장 검토':'프로젝트 보기'}"><img loading="lazy" alt="${['가상 조립공장 B2의 반입문과 급기 덕트, 로봇 셀 다섯 곳','유리 구간을 표시한 입면 시연 모델','국내 단지 7개월의 예측 오차 비교'][i]}" src="${['assets/b2-revit-sm.webp','context/model.png','assets/months.svg'][i]}"></a><figcaption>${['B2  /  가상 조립공장 864㎡ · Revit 시연 화면','한국과학기술회관 2관 · 입면 모델 시연','국내 단지 월별 요금 환산 오차 · 매월 15일 기준'][i]}</figcaption></figure>
 <div><span class="label">${w.no}　/　${w.tag}</span><h2><a href="#${w.id}">${w.title} ${icon('up')}</a></h2><p>${i===0?"생산 셀을 3개에서 5개로 늘리는 가상 증설 계획입니다. 기존 생산을 공사 내내 멈추면 원안 유지가, 중단 없이 시공할 수 있으면 문과 덕트를 조정하는 안이 유리합니다.":w.short}</p>
 <div class="brief"><b>내 역할</b><span>${w.role}</span><b>AI 활용</b><span>${["Codex가 Revit 연동과 검증 구현 · 결정트리가 검토 순서 제안","사진에서 창과 문 후보 탐지","남은 기간의 전력 사용량 예측"][i]}</span><b>결과</b><span>${['12개 조합 중 6개 통과 · 원안까지 7개 비교 · 관통부 1건 미결','시연 기록 11건 중 채택 3건, 제외 2건, 보류 6건','첫 알림 19건 중 적시 안내 AI 17건 · 일평균 16건'][i]}</span></div>
 <div class="links">${i===0?'<a class="primary" href="factory/b2.html">Revit 적용·복구 영상　↗</a>':''}<a href="#${w.id}" class="line">사례 읽기　↗</a><a href="${firstLink(i)}" class="line">${firstAction(i)}　↗</a>${i===0?`<a class="line" href="factory/b2-evidence.html">AI 대조 실험 ↗</a>`:i!==1?out(w.demo,w.action,'line'):''}</div></div></article>`).join('')}
  <details class="more"><summary><span>DatumGuard 이전 실험</span><small>B2와 다른 모델 · 원자료 보기</small></summary><div class="links"><a class="line" href="factory/">초기 검토 ↗</a><a class="line" href="factory/compare.html">R03 공간 비교 ↗</a><a class="line" href="factory/cost.html">공개 단가 산출서 ↗</a><a class="line" href="factory/operations.html">T25 운영 비교 ↗</a>${out('datum/Revit-3D.html#53','신암초 3D','line')}</div></details>
 <div class="spread sectionTitle archive"><h2>Archive</h2><span>그 밖의 작업</span></div>
 <a class="more water" href="#water"><span>100 Days Without Rain</span><small>집수 계획과 물 수지 실험</small><b>↗</b></a>
 ${studies.map(([title,cat,desc,file,cap,repo],i)=>`<details data-study="${['kreia','greenmiles','modu-brain','baram-2026'][i]}" class="more"><summary><span>${title}</span><small>${cat}</small></summary><div class="duo"><div><p>${desc}</p>${repo?out('https://github.com/tjwnsdhfz/'+repo,'GitHub 저장소','line'):''}</div>${fig('projects/'+file,cap)}</div></details>`).join('')}
 <a class="line history" href="resume/">이전 CAD 실험과 상세 이력　↗</a>
 </section>`;
}
export function landing(){
 return mast+'<main id="stage" tabindex="-1">'+hero()+index()+'</main>'+foot+dialogs;
}

function about(){
 return `<article class="wrap bio"><div class="profile"><div><div class="label">Architecture & AI　/　About</div><h1>Seojun Kim</h1><h2>김서준</h2><p>셀프스토리지에서 현장을 재고 고객과 이야기하며 보관실을 나눴습니다. 같은 면적도 통로의 위치에 따라 짐을 옮기는 거리와 빌려줄 수 있는 공간이 달라졌습니다.</p><p>건축학에서 공간의 쓰임을, 경제통상에서 선택에 따르는 비용을 공부합니다. 제조시설과 건설 현장의 건축·BIM 업무에서 공간과 설비, 운영 기록을 연결하는 일을 하고 싶습니다.</p><div class="links">${contact} ${pdf}</div></div><img src="profile/kim-seojun.jpg" alt="김서준"></div>
 <section class="split block"><h2>작업 방식</h2><div>${row('문제를 정합니다.','셀프스토리지에서 실측한 통로 폭과 공병으로 조율한 작업 순서를 떠올리며, 배관이 들어갈 자리와 작업자가 접근할 공간을 따로 살핍니다.')}${row('AI로 구현합니다.','구현할 기능과 검토할 사례를 설명하고 Codex에 코드 작성과 테스트를 맡겼습니다. 각 작품에서는 개발을 도운 AI와 프로그램 안에서 분류나 예측을 하는 모델을 구분했습니다.')}${row('비교 기준을 남깁니다.','대체투자 인턴으로 해상풍력 산업을 조사할 때는 사업 검토의 전제를 정리했습니다. 힐루에서도 사용량 추정과 요금 계산을 분리해 같은 요율로 두 예측 방법을 비교할 수 있게 했습니다.')}</div></section>
 <section class="split block"><h2>학력과 교육</h2><div>${row('경북대학교 · 2028년 2월 졸업 예정','건축학부 건축학전공 5년제 재학 · 경제통상학부 복수전공')}${row('관련 교과','건물시스템계획1·2, 건축환경계획, 인공지능과 건축, 그린리모델링 실무, 건축시공, 건축과 테크놀로지')}</div></section>
 ${[['경험',career],['활동',activities]].map(([label,items])=>`<section class="split block"><h2>${label}</h2><div>${items.map(([date,name,r,desc])=>`<div class="entry"><div><h3>${name}</h3><small>${date}</small></div>${desc?`<b>${r}</b>`:''}${r?`<p>${desc||r}</p>`:''}</div>`).join('')}</div></section>`).join('')}
 <section class="split block"><h2>자격과 어학</h2><div><p>투자자산운용사 · 전산응용건축제도기능사 · 굴착기운전기능사 · 워드프로세서 · OPIc IH</p><p class="note">본인 이력서 기재 기준</p><a class="line" href="#awards">수상 내역　↗</a></div></section>
 </article>`
}
function water(){
 return `<article class="wrap case"><a class="path" href="#works">← 프로젝트 목록</a><div class="head"><div><div class="label">Water Battery　/　Archive</div><h1>100 Days<br>Without Rain</h1><h2>비가 그친 뒤 100일을 설계한 캠퍼스</h2></div><div class="meta">가뭄 시나리오 · 배치 대안 비교 · AI 이미지 검토</div></div>${fig('assets/court.webp','집수 지붕과 중정 · AI 시각화')}${waterCase()}${fig('assets/panel.webp','Water Battery · 작업 패널')}</article>`
}


const redirects={forecast:'hillu',projects:'works',view:'works',profile:'about',education:'about',career:'about',activities:'about',credentials:'about',datumguard:'datum','modu-brain':'works',greenmiles:'works','baram-2026':'works',contact:'home'};

export function activate(){
 const abort=new AbortController(),on=(e,t,f)=>e.addEventListener(t,f,{signal:abort.signal});
 let slide=0,start=null,first=true;
 const prevRestoration=history.scrollRestoration;
 history.scrollRestoration='manual';
 const setSlide=n=>{
  slide=(n+works.length)%works.length;
  all('.slide').forEach((p,i)=>p.classList.toggle('current',i===slide));
  all('[data-index]').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
  $('full').href='#'+works[slide].id;el('.feature').innerHTML=feature(slide);el('.introCover').innerHTML=intro(slide);$('page').innerHTML=works[slide].no+' <i></i> 03'
 };
 function draw(){
  const hash=location.hash.slice(1)||'home';
  const key=Object.hasOwn(redirects,hash)?redirects[hash]:hash,w=works.find(v=>v.id===key);
  const mode=w?'work':['about','works','awards','water'].includes(key)?key:'home';
  const home=mode==='home';$('folio').classList.toggle('home',home);
  all('dialog[open]').forEach(e=>e.close());
  all('#mainlinks a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+(['work','water'].includes(mode)?'works':mode))a.setAttribute('aria-current','page')});
  if(!first||!home) $('stage').innerHTML=w?detail(w):mode==='awards'?`<article class="wrap honors"><div class="label">Seojun Kim　/　수상 내역</div><h1>Awards</h1>${originalAwards}<a class="line" href="#works">프로젝트 목록　↗</a></article>`:mode==='about'?about():mode==='water'?water():home?hero(slide)+index():index(true);
  document.title=(w?.title||({awards:'수상 내역',about:'소개와 경력',works:'프로젝트',home:'제조시설 건축 · DatumGuard B2',water:'Water Battery'})[mode])+' — 김서준 · Seojun Kim';
  if(home){const h=el('.hero');h.ontouchstart=e=>{start=e.touches[0]};h.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)setSlide(slide+(dx<0?1:-1));start=null}}
  if(key==='datum'){shift(0);testScope(true);$('move').oninput=e=>shift(+e.target.value)}
  if(key==='context')choose('003');
  if(key==='hillu'){predict();benchmark();monthGrid();$('month').onchange=()=>{predict();monthGrid($('month').selectedOptions[0].dataset.source)};$('day').oninput=predict}
  if(mode==='water'){calculate();all('input').forEach(n=>n.oninput=()=>calculate());el('.reset').onclick=()=>{all('input').forEach(n=>n.value=n.defaultValue);calculate()}}
  if(w)slide=+w.no-1;
  const study=all('[data-study]').find(e=>e.dataset.study===hash);
  const destination=study||(hash==='forecast'?$('lab'):null)||(hash==='contact'?$('foot'):['education','career','activities','credentials'].includes(hash)?all('.bio .block')[['education','career','activities','credentials'].indexOf(hash)+1]:null);
  if(study)study.open=true;
  if(!first||!home)$('stage').focus({preventScroll:true});
  if(destination)requestAnimationFrame(()=>destination.scrollIntoView());
  else window.scrollTo(0,0);
  first=false
 }
 on(el('.hamb'),'click',()=>{el('.hamb').setAttribute('aria-expanded','true');$('mobile').showModal()});
 on($('mobile'),'close',()=>el('.hamb').setAttribute('aria-expanded','false'));
 on($('folio'),'click',e=>{
  const b=e.target.closest('button,a,dialog');if(!b)return;const v=b.dataset;
  if(b.matches('[data-close],#mobile a')||e.target===b&&b.tagName==='DIALOG')b.closest('dialog').close();
  if(b.matches('a[href^="#"]')&&b.hash===location.hash){if(b.hash==='#forecast')$('lab').scrollIntoView();else window.scrollTo(0,0)}
  if(v.step)setSlide(slide+Number(v.step));
  if(v.index!==undefined)setSlide(+v.index);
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
 on(window,'keydown',e=>{if(el('.hero')&&!el('dialog[open]')&&scrollY<innerHeight*.75&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setSlide(slide+(e.key==='ArrowRight'?1:-1))}});
 on(window,'hashchange',draw);
 draw();
 return ()=>{abort.abort();history.scrollRestoration=prevRestoration};
}
