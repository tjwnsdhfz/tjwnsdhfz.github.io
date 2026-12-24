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
  {
    slug: 'water-battery', group: 'environment', name: 'Water Battery',
    title: '100일 물 수지', sample: '가정',
    result: '비가 그친 뒤 100일 동안 물을 쓰고도 542.5㎥가 남는 조건을 확인합니다.',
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
  return `<section class="lab-strip" id="home-labs" aria-labelledby="demo-title" tabindex="-1">
    <div class="lab-heading">
      <h2 id="demo-title">기술 실험</h2>
      <a href="#labs">8개 실험을 그림으로 보기 ${icon('right')}</a>
    </div>
    <ol class="experiment-index">${demos.map(({slug, name, title}, i) => `
      <li><a data-demo="${slug}" href="labs/${slug}/index.html">
        <small>${String(i + 1).padStart(2, '0')}</small><b>${name}</b><span>${title}</span>${icon('up')}
      </a></li>`).join('')}</ol>
    ${related}
  </section>`;
}

export function gallery(icon) {
  const filters = Object.entries(categories).map(([key, label]) => `
    <button type="button" data-filter="${key}" aria-pressed="${key === 'all'}">
      ${label} <span>${matching(key).length}</span>
    </button>`).join('');
  return `<section class="wrap lab-gallery" aria-labelledby="gallery-title">
    <a class="lab-return" href="#home-labs">${icon('left')} 홈의 실험 목록</a>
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
