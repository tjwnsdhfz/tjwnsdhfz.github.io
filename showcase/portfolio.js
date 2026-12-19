import { $, el, all, fig, out, row } from "./tools";
import { works } from "./projects";
import { career, activities, studies, originalAwards, waterCase, calculate } from "./archive";
import { detail, shift, testScope, choose, predict, benchmark } from "./experiments";

// The only interpolated content is this repository's fixed portfolio copy.
// URL fragments only choose a known page, never supply HTML.
const email="thatsceo@naver.com";
const pdf=out('Seojun-Kim.pdf','포트폴리오 PDF');
const contact=`<a href="mailto:${email}">${email} ↗</a>`;
const picture=(w,first=false)=>`<picture><source media="(max-width:760px)" srcset="assets/${w.id}-sm.webp"><img src="assets/${w.id}.webp" alt="${w.media}" width="2120" height="1342" draggable="false" fetchpriority="${first?'high':'low'}" ${first?'':'loading="lazy"'}></picture>`;
const icons={
  up:'M4 20 20 4M5 4h15v15',right:'M3 12h18m-8-8 8 8-8 8',left:'M21 12H3m8-8-8 8 8 8',down:'M12 2v19m-8-8 8 8 8-8',
  pdf:'M12 2v14M6 10l6 6 6-6M3 17v4h18v-4',cube:'M12 1 22 7v10l-10 6-10-6V7zM2 7l10 6 10-6M12 13v10M7 4l10 6'
};
const icon=name=>`<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const buttons=`<a href="#works">프로젝트</a><a href="#about">소개와 경력</a><a href="#awards">수상 내역</a><a class="download" href="Seojun-Kim.pdf" target="_blank" rel="noopener">PDF ${icon('pdf')}</a>`;
const mast=`<a href="#works" class="skip">본문 바로가기</a>
<header id="mast">
 <a class="name" href="#home" aria-label="김서준 포트폴리오 홈"><svg aria-hidden="true" viewBox="0 0 40 41"><path d="M2 13 20 3l18 10-9 5-9-5-9 5zm0 10 9-5 9 5 9-5 9 5-18 10zm0 0v8l18 10v-8zm18 10v8l18-10v-8z" fill="currentColor"/></svg>Seojun Kim</a>
 <div class="discipline"><b>김서준</b> <i></i> Architecture & AI</div>
 <nav id="mainlinks" aria-label="주요 메뉴">${buttons}</nav>
 <button class="hamb" aria-label="메뉴 열기" aria-controls="mobile" aria-expanded="false" aria-haspopup="dialog"><i></i><i></i></button>
</header>`;
const dialogs=`<dialog id="mobile" aria-label="메뉴"><div class="spread"><b>Seojun Kim</b><button data-close>닫기 ×</button></div><nav><a href="#home">홈</a>${buttons}${contact}</nav></dialog>
<dialog id="zoom" aria-label="이미지 크게 보기"><div class="spread"><span id="caption"></span><button data-close>닫기 ×</button></div><img alt=""></dialog>`;
const foot=`<footer id="foot"><div><div class="label">Contact　 /　 김서준</div>${contact}</div><div class="links"><a href="#works">프로젝트</a><a href="#about">소개와 경력</a><a href="#awards">수상 내역</a>${out('https://github.com/tjwnsdhfz','GitHub')}${pdf}<button data-top aria-label="맨 위로">${icon('up')}</button></div></footer>`;
const casesMeta=[
 ['AI · BIM Coordination','배관 검토 대상 선정과 변경 전후 비교 기획'],
 ['AI · Computer Vision','사진과 모델 대조 절차, 판단 기록 방식 기획'],
 ['AI · Energy Forecasting','팀장 · 서비스 기획과 요금 계산 기준 설계']
];
function feature(i){
 const w=works[i], meta=casesMeta[i];
 return `<div class="label"><i></i> ${meta[0]} <span>/</span> 2026</div><h1><a href="#${w.id}">${w.title}</a></h1><p>${w.short}</p>
 <div class="byline"><b>담당</b>${meta[1]}</div>
 <div class="links"><a class="readCase" href="#${w.id}">프로젝트 보기 ${icon('up')}</a>
 <a class="demo" href="${w.demo}" target="_blank" rel="noopener">${icon('cube')} ${w.action}</a></div>`
}
function hero(n=0){
 return `<section class="hero" aria-label="대표 프로젝트" aria-roledescription="슬라이드 쇼">
 <div class="covers">${works.map((w,i)=>`<div class="slide panel${i} ${i===n?'current':''}" aria-hidden="true">${picture(w,i===n)}</div>`).join('')}</div>
 <a id="full" href="#${works[n].id}" tabindex="-1" aria-hidden="true"></a>
 <div class="feature" aria-live="polite" aria-atomic="true">${feature(n)}</div>
 <div class="pager"><span id="page">${works[n].no} <i></i> 03</span><button aria-label="이전 표지" data-step="-1">${icon('left')}</button><button aria-label="다음 표지" data-step="1">${icon('right')}</button></div>
 <div class="rail">${works.map((w,i)=>`<button data-index="${i}" aria-label="${w.title} 표지 보기" aria-pressed="${n===i}"><img width="95" height="58" src="assets/${w.id}-thumb.webp" alt=""><span><small>${w.no}　 ${w.tag}</small><b>${w.title}</b></span></button>`).join('')}
 <a href="#works">전체 작업 ${icon('down')}</a></div></section>`;
}
function index(own=false){
 return `<section id="listing" class="wrap listing ${own?'own':''}">
 ${own?'':`<div class="split greeting"><div class="label">Seojun Kim　/　김서준</div><div>
 <h2>도면을 읽고, AI가 내놓은<br>답을 다시 살핍니다.</h2>
 <p>건축학과 경제통상을 공부하는 김서준입니다. 셀프스토리지 현장에서는 고객의 짐이 통로를 지날 수 있는지 직접 재고 평면에 반영했습니다. 지금은 배관의 위치와 창의 경계, 전기요금 예측을 검토하는 도구를 AI와 함께 만듭니다.</p>
 <a class="line" href="#about">소개와 경력　↗</a></div></div>`}
 <div class="spread sectionTitle">${own?'<h1>Selected work</h1>':'<h2>Selected work</h2>'}<span>01 — 03</span></div>
 ${works.map((w,i)=>`<article class="workrow"><figure><a class="thumb" href="#${w.id}" aria-label="${w.title} 프로젝트 보기">${picture(w)}</a><figcaption>${w.media}</figcaption></figure><div><span class="label">${w.no}　/　${w.tag}</span><h2><a href="#${w.id}">${w.title} ${icon('up')}</a></h2><p>${w.claim}</p>
 <div class="brief"><b>내 역할</b><span>${w.role}</span><b>AI 활용</b><span>${["유사 배관의 수정 이력 분류","사진에서 창과 문 후보 탐지","남은 기간의 전력 사용량 예측"][i]}</span><b>기술</b><span>${w.stack}</span></div>
 <div class="links"><a href="#${w.id}" class="line">사례 읽기　↗</a>${out(w.demo,w.action,'line')}</div></div></article>`).join('')}
 <div class="spread sectionTitle archive"><h2>Archive</h2><span>그 밖의 작업</span></div>
 <a class="more water" href="#water"><span>100 Days Without Rain</span><small>집수 계획과 물 수지 실험</small><b>↗</b></a>
 ${studies.map(([title,cat,desc,file,cap,repo],i)=>`<details data-study="${['kreia','greenmiles','modu-brain','baram-2026'][i]}" class="more"><summary><span>${title}</span><small>${cat}</small></summary><div class="duo"><div><p>${desc}</p>${repo?out('https://github.com/tjwnsdhfz/'+repo,'GitHub 저장소','line'):''}</div>${fig('projects/'+file,cap)}</div></details>`).join('')}
 <a class="line history" href="resume/">이전 프로젝트와 상세 이력　↗</a>
 </section>`;
}
export function landing(){
 return mast+'<main id="stage" tabindex="-1">'+hero()+index()+'</main>'+foot+dialogs;
}

function about(){
 return `<article class="wrap bio"><div class="profile"><div><div class="label">Architecture & AI　/　About</div><h1>Seojun Kim</h1><h2>김서준</h2><p>셀프스토리지에서 현장을 재고 고객과 이야기하며 보관실을 나눴습니다. 같은 면적도 통로의 위치에 따라 짐을 옮기는 거리와 빌려줄 수 있는 공간이 달라졌습니다.</p><p>건축학에서 공간의 쓰임을, 경제통상에서 선택에 따르는 비용을 공부합니다. 제조시설과 건설 현장의 건축·BIM 업무에서 공간과 설비, 운영 기록을 연결하는 일을 하고 싶습니다.</p><div class="links">${contact} ${pdf}</div></div><img src="profile/kim-seojun.jpg" alt="김서준"></div>
 <section class="split block"><h2>작업 방식</h2><div>${row('문제를 정합니다.','도면에서 어떤 부재를 확인할지, 사진에서 어떤 정보를 모델로 옮겨야 할지 먼저 정합니다. 예측이 필요한 값과 정해진 식으로 구할 값도 분리합니다.')}${row('AI로 구현합니다.','구현할 기능과 검토할 사례를 설명하고 Codex에 코드 작성과 테스트를 맡겼습니다. 각 작품에서는 개발을 도운 AI와 프로그램 안에서 분류나 예측을 하는 모델을 구분했습니다.')}${row('다시 확인할 근거를 남깁니다.','결과를 확인할 수 있도록 원본 부재 번호와 수정 기록, 사진 좌표, 사용량과 예측 오차를 사례에 연결했습니다.')}</div></section>
 <section class="split block"><h2>학력과 교육</h2><div>${row('경북대학교 · 2028년 2월 졸업 예정','건축학부 건축학전공 5년제 재학 · 경제통상학부 복수전공')}${row('관련 교과','건물시스템계획1·2, 건축환경계획, 인공지능과 건축, 그린리모델링 실무, 건축시공, 건축과 테크놀로지')}</div></section>
 ${[['경험',career],['활동',activities]].map(([label,items])=>`<section class="split block"><h2>${label}</h2><div>${items.map(([date,name,r,desc])=>`<div class="entry"><div><h3>${name}</h3><small>${date}</small></div>${desc?`<b>${r}</b>`:''}${r?`<p>${desc||r}</p>`:''}</div>`).join('')}</div></section>`).join('')}
 <section class="split block"><h2>자격과 어학</h2><div><p>투자자산운용사 · 전산응용건축제도기능사 · 굴착기운전기능사 · 워드프로세서 · OPIc IH</p><p class="note">본인 이력서 기재 기준</p><a class="line" href="#awards">수상 내역　↗</a></div></section>
 </article>`
}
function water(){
 return `<article class="wrap case"><a class="path" href="#works">← 프로젝트 목록</a><div class="head"><div><div class="label">Water Battery　/　Archive</div><h1>100 Days<br>Without Rain</h1><h2>비가 그친 뒤 100일을 설계한 캠퍼스</h2></div><div class="meta">가뭄 시나리오 · 배치 대안 비교 · AI 이미지 검토</div></div>${fig('assets/court.webp','집수 지붕과 중정 · AI 시각화')}${waterCase()}${fig('assets/panel.webp','Water Battery · 작업 패널')}</article>`
}


const redirects={projects:'works',view:'works',profile:'about',education:'about',career:'about',activities:'about',credentials:'about',datumguard:'datum','modu-brain':'works',greenmiles:'works','baram-2026':'works',contact:'home'};

export function activate(){
 const abort=new AbortController(),on=(e,t,f)=>e.addEventListener(t,f,{signal:abort.signal});
 let slide=0,start=null,first=true;
 const prevRestoration=history.scrollRestoration;
 history.scrollRestoration='manual';
 const setSlide=n=>{
  slide=(n+works.length)%works.length;
  all('.slide').forEach((p,i)=>p.classList.toggle('current',i===slide));
  all('[data-index]').forEach((b,i)=>b.setAttribute('aria-pressed',i===slide));
  $('full').href='#'+works[slide].id;el('.feature').innerHTML=feature(slide);$('page').innerHTML=works[slide].no+' <i></i> 03'
 };
 function draw(){
  const hash=location.hash.slice(1)||'home';
  const key=Object.hasOwn(redirects,hash)?redirects[hash]:hash,w=works.find(v=>v.id===key);
  const mode=w?'work':['about','works','awards','water'].includes(key)?key:'home';
  const home=mode==='home';$('folio').classList.toggle('home',home);
  all('dialog[open]').forEach(e=>e.close());
  all('#mainlinks a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+(['work','water'].includes(mode)?'works':mode))a.setAttribute('aria-current','page')});
  if(!first||!home) $('stage').innerHTML=w?detail(w):mode==='awards'?`<article class="wrap honors"><div class="label">Seojun Kim　/　수상 내역</div><h1>Awards</h1>${originalAwards}<a class="line" href="#works">프로젝트 목록　↗</a></article>`:mode==='about'?about():mode==='water'?water():home?hero(slide)+index():index(true);
  document.title=(w?.title||({awards:'수상 내역',about:'소개와 경력',works:'프로젝트',home:'건축과 AI 포트폴리오',water:'Water Battery'})[mode])+' — 김서준 · Seojun Kim';
  if(home){const h=el('.hero');h.ontouchstart=e=>{start=e.touches[0]};h.ontouchend=e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)setSlide(slide+(dx<0?1:-1));start=null}}
  if(key==='datum'){shift(0);testScope(true);$('move').oninput=e=>shift(+e.target.value)}
  if(key==='context')choose('003');
  if(key==='hillu'){predict();benchmark();$('month').onchange=predict;$('day').oninput=predict}
  if(mode==='water'){calculate();all('input').forEach(n=>n.oninput=()=>calculate());el('.reset').onclick=()=>{all('input').forEach(n=>n.value=n.defaultValue);calculate()}}
  if(w)slide=+w.no-1;
  const study=all('[data-study]').find(e=>e.dataset.study===hash);
  const destination=study||(hash==='contact'?$('foot'):['education','career','activities','credentials'].includes(hash)?all('.bio .block')[['education','career','activities','credentials'].indexOf(hash)+1]:null);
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
  if(b.matches('a[href^="#"]')&&b.hash===location.hash)window.scrollTo(0,0);
  if(v.step)setSlide(slide+Number(v.step));
  if(v.index!==undefined)setSlide(+v.index);
  if(v.scroll)$(v.scroll).scrollIntoView();
  if(v.top!==undefined)window.scrollTo(0,0);
  if(v.shift!==undefined)shift(+v.shift);
  if(v.test)testScope(v.test==='wall');
  if(v.cand)choose(v.cand);
  if(v.reset!==undefined){$('month').value='0';$('day').value='15';predict()}
  if(v.img){const im=el('#zoom img');im.src=v.img;im.alt=b.querySelector('img').alt;$('caption').textContent=im.alt;$('zoom').showModal()}
 });
 on(window,'keydown',e=>{if(el('.hero')&&!el('dialog[open]')&&scrollY<innerHeight*.75&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setSlide(slide+(e.key==='ArrowRight'?1:-1))}});
 on(window,'hashchange',draw);
 draw();
 return ()=>{abort.abort();history.scrollRestoration=prevRestoration};
}