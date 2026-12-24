const categories = {
  all: '전체',
  architecture: '건축·도면',
  environment: '환경·에너지',
  data: '데이터',
};

const demos = [
  {
    slug: 'datumguard', group: 'architecture', name: 'DatumGuard · DXF 검사',
    title: '외벽 1mm 오차 검사', sample: '예시',
    result: '12×8m 외벽의 틈이 1mm일 때와 1.0001mm일 때 판정이 달라질까요?',
  },
  {
    slug: 'context-bim', group: 'architecture', name: 'Context-BIM',
    title: '창 후보 11개 검토',
    result: 'AI가 찾은 후보 11개 중 왜 유리 구간 3개만 채택했을까요?',
  },
  {
    slug: 'hillu', group: 'environment', name: 'HILLU',
    title: '에너지 예측 비교',
    result: '14개월간 세 집단을 비교한 결과, 국내 단지에서만 AI가 일평균보다 정확했습니다.',
  },
  {
    slug: 'water-battery', group: 'environment', name: 'Water Battery',
    title: '100일 물 수지', sample: '가정',
    result: '비가 그친 뒤 100일 동안 물을 쓰고도 542.5㎥가 남는 조건을 확인합니다.',
  },
  {
    slug: 'archipanel-studio', group: 'architecture', name: 'ArchiPanel Studio',
    title: '패널 밀도와 여백', sample: '예시',
    result: '1,600칸 중 여백을 늘리면 도면에 쓸 수 있는 칸은 얼마나 줄까요?',
  },
  {
    slug: 'architectural-line-lock', group: 'architecture', name: 'Architectural Line Lock',
    title: '보호 픽셀 변화', sample: '합성',
    result: '합성 도면에서 치수선이 누락된 189px을 원본과 대조합니다.',
  },
  {
    slug: 'greenmiles-mvp', group: 'environment', name: 'GreenMiles',
    title: '영수증 탄소 추정', sample: '모의',
    result: '모의 영수증에서 적립 포인트와 탄소 추정치는 어떻게 다를까요?',
  },
  {
    slug: 'modu-brain', group: 'data', name: 'Modu Brain',
    title: '대화 근거 찾기', sample: '합성',
    result: '합성 회의록의 결정 사항을 뒷받침하는 원문은 어디에 있을까요?',
  },
];

function matching(group) {
  return group === 'all' ? demos : demos.filter(demo => demo.group === group);
}

const external = '<svg width="16" height="16" aria-hidden="true"><use href="#external-link-icon"/></svg>';
const related = `<a class="lab-related" href="https://github.com/tjwnsdhfz/grasshopper-site-ranker" target="_blank" rel="noopener">
  <span>관련 도구</span> Grasshopper Site Ranker ${external}</a>`;

function cards() {
  return `<div class="lab-grid">${demos.map(({slug, group, name, title, result, sample}) => `
    <article class="lab-card" data-group="${group}">
      <a class="lab-demo" data-demo="${slug}" href="labs/${slug}/index.html"
        aria-label="${name} ${title}${sample ? ' · ' + sample : ''} 데모 실행" aria-describedby="result-${slug}">
        <img class="lab-preview" src="labs/${slug}/preview.svg" alt="" width="640" height="400" loading="lazy">
        <span class="lab-name">${name}</span>
        <h3>${title}${sample ? `<small>${sample}</small>` : ''}</h3>
        <p id="result-${slug}">${result}</p>
      </a>
      <a class="lab-source" href="https://github.com/tjwnsdhfz/${slug}" target="_blank" rel="noopener"
        aria-label="${name} GitHub 소스와 README 새 창에서 보기">GitHub ${external}</a>
    </article>`).join('')}</div>`;
}

export function homeLabs(icon) {
  const list=demos.slice(3);
  const stories={
    'water-battery':'가뭄이 100일간 지속될 때 캠퍼스에 필요한 물의 양을 계산했습니다. 이용자가 2,000명에서 2,500명으로 늘면 84일째 물이 부족해집니다.',
    'archipanel-studio':'같은 도면도 여백에 따라 읽히는 순서가 달라집니다. A3 판을 1,600칸으로 나눠 여백과 도면의 분포를 비교했습니다.',
    'architectural-line-lock':'도면을 채색한 뒤 치수선이 그대로 남았는지 확인했습니다. 합성 도면에서 보호 범위를 벗어난 189픽셀의 누락을 찾았습니다.',
    'greenmiles-mvp':'모의 영수증에 생산지와 인증 정보를 연결했습니다. 적립 포인트가 늘어도 탄소 추정치가 줄어드는 이유를 계산식으로 살펴봅니다.',
    'modu-brain':'회의 요약에서 결정의 근거가 된 발언으로 돌아갈 수 있게 기획했습니다. 합성 회의록에서 문장 하나를 바꿔 판단이 어떻게 달라지는지 확인합니다.',
  };
  return `<div class="cv-work-grid">${list.map(({slug,name,title},i)=>{
    const water=slug==='water-battery';
    const link=water?'#water':'labs/'+slug+'/index.html';
    return `<article class="cv-work ${water?'cv-water':''}">
      <a class="cv-plate" href="${link}" aria-label="${name} ${water?'사례 읽기':'시각화 열기'}">
       <img src="${water?'assets/court.webp':'labs/'+slug+'/preview.svg'}" alt="${water?'집수 지붕과 중정의 AI 시각화':title}" loading="lazy">
      </a>
      <div>
        <span class="case-topic">0${i+4}　/　${water?'100 Days Without Rain':title}</span>
        <h3>${name}</h3><p>${stories[slug]}</p>
        <div class="cv-work-links">
         ${water?`<a href="#water">사례 읽기 ${icon('right')}</a>`:''}
         ${['greenmiles-mvp','modu-brain'].includes(slug)?`<a href="#${slug.replace('-mvp','')}">기획 자료 ${icon('right')}</a>`:''}
         <a href="labs/${slug}/index.html" data-demo="case-${slug}">${water?'100일 물 수지 실험':'시각화 열기'} ${icon('up')}</a>
         <a href="https://github.com/tjwnsdhfz/${slug}" target="_blank" rel="noopener">GitHub ${icon('up')}</a>
        </div>
      </div>
    </article>`;
  }).join('')}</div>`;
}

export function gallery(icon) {
  const filters = Object.entries(categories).map(([key, label]) => `
    <button type="button" data-filter="${key}" aria-pressed="${key === 'all'}">
      ${label} <span>${matching(key).length}</span>
    </button>`).join('');
  return `<section class="wrap lab-gallery" aria-labelledby="gallery-title">
    <a class="lab-return" href="#projects">${icon('left')} 프로젝트로 돌아가기</a>
    <h1 id="gallery-title">기술 실험</h1>
    <div class="lab-toolbar">
      <div class="lab-filters" role="group" aria-label="실험 분야">${filters}</div>
      <span class="lab-count" role="status" aria-atomic="true">전체 ${demos.length}개</span>
    </div>
    ${cards()}
    <div class="lab-end">${related}<a class="lab-return" href="#home">홈으로 ${icon('right')}</a></div>
  </section>`;
}

// Keep the selection with this history entry so Back from a demo restores the gallery.
export function bindGallery(root) {
  const group = root.querySelector('.lab-filters');
  const buttons = [...group.querySelectorAll('button')];
  const items = root.querySelectorAll('.lab-card');
  const count = root.querySelector('.lab-count');

  function select(key) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === key));
    }
    for (const item of items) item.hidden = key !== 'all' && item.dataset.group !== key;
    count.textContent = `${categories[key]} ${matching(key).length}개`;
  }

  const saved = history.state?.labFilter;
  if (Object.hasOwn(categories, saved)) select(saved);

  group.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const key = button.dataset.filter;
    select(key);
    history.replaceState({...history.state, labFilter: key}, '');
  };
  group.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const current = buttons.indexOf(event.target);
    const last = buttons.length - 1;
    const next = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0, End: last,
    }[event.key];
    if (current < 0 || !Number.isInteger(next)) return;
    event.preventDefault();
    buttons[next].focus();
    buttons[next].click();
  };
}
