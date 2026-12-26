const arrow = (path) => `<svg class="rs-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;

const ARROW_RIGHT = arrow('M2.5 8h11M9 3.5 13.5 8 9 12.5');
const ARROW_DOWN = arrow('M8 2.5v11M3.5 9 8 13.5 12.5 9');

const STUDIES = [
  {
    no: '01',
    name: 'SHIFT04',
    href: 'research/01_SHIFT04/index.html',
    thumb: 'research/01_SHIFT04/media/Film20/0196.jpg',
    alt: '작업대 조립 동작의 한 프레임',
    topic: '영암 내업1공장 작업대 조립 동작',
    note: '받이 수정 전후 각 162프레임 비교',
  },
  {
    no: '02',
    name: 'DatumGuard',
    href: 'research/02_DatumGuard/index.html',
    thumb: 'research/02_DatumGuard/assets/door-normal.svg',
    alt: '검증에 쓴 문 도면',
    topic: '합성 DXF 6쌍 검증',
    note: '도면당 5회 · 판정 시간 60개',
  },
  {
    no: '03',
    name: 'SiteRanker',
    href: 'research/03_SiteRanker/index.html',
    thumb: 'research/figures/03B_axon.svg',
    alt: 'B안 축측도',
    topic: '구경주역 공동주택 배치 3안',
    note: '77세대의 일조와 보행거리 비교',
  },
  {
    no: '04',
    name: 'Context-BIM',
    href: 'research/04_ContextBIM/index.html',
    thumb: 'context/perspective.svg',
    alt: '입면 검토 투시도',
    topic: '입면 후보 11개 검토',
    note: '도로측 입면 도해 · 시연 기록',
  },
];

// GJ2065 배치 3안. 수치는 모두 시뮬레이션 결과다.
const FIRST_PLAN = 'B';
const PLANS = {
  A: { label: '원안', sun: '6.21 h', under: '4세대', walk: '41.63 m' },
  B: { label: '일조 개선', sun: '6.98 h', under: '0세대', walk: '45.74 m' },
  C: { label: '보행 단축', sun: '6.23 h', under: '4세대', walk: '40.79 m' },
};
const METRICS = [
  { id: 'sun', label: '동지 평균 일조' },
  { id: 'under', label: '일조 2시간 미만' },
  { id: 'walk', label: '평균 보행거리' },
];
const FIGURES = [
  { name: 'axon', file: 'axon', label: '축측도', height: 430 },
  { name: 'graph', file: 'parallel', label: '평행좌표 그래프', height: 270 },
];

const planTitle = (key) => `GJ2065 ${key}안`;
const planHref = (key) => `research/index.html?study=03&plan=${key}`;
const figureSrc = (key, file, suffix = '') => `research/figures/03${key}_${file}${suffix}.svg`;
const figureAlt = (key, label) => `${planTitle(key)} ${label}`;

const planButton = ([key, plan]) => `
            <button class="rs-pick" type="button" data-rs-plan="${key}" aria-pressed="${key === FIRST_PLAN}">${key} ${plan.label}</button>`;

const planFigure = ({ name, file, label, height }) => `
          <picture>
            <source media="(max-width: 680px)" srcset="${figureSrc(FIRST_PLAN, file, '-compact')}">
            <img class="rs-${name}" src="${figureSrc(FIRST_PLAN, file)}" alt="${figureAlt(FIRST_PLAN, label)}" width="1040" height="${height}" loading="lazy" decoding="async">
          </picture>`;

const planMetric = ({ id, label }) => `
          <div><dt>${label}</dt><dd data-rs-value="${id}">${PLANS[FIRST_PLAN][id]}</dd></div>`;

const studyItem = (study) => `
        <li>
          <a class="rs-item" data-demo="research-${study.no}" href="${study.href}">
            <img class="rs-thumb" src="${study.thumb}" alt="${study.alt}" width="120" height="80" loading="lazy" decoding="async">
            <span class="rs-text">
              <span class="rs-name"><span class="rs-no">${study.no}</span> ${study.name}</span>
              <strong class="rs-topic">${study.topic}</strong>
              <span class="rs-note">${study.note}</span>
            </span>
          </a>
        </li>`;

export function researchShelf() {
  return `<section id="research" class="rs-shelf" aria-labelledby="rs-title">
    <header class="rs-head">
      <h3 id="rs-title" class="rs-title">건축 기술 연구</h3>
    </header>
    <div class="rs-body">
      <div class="rs-main">
        <div class="rs-caption">
          <h4 class="rs-plan">${planTitle(FIRST_PLAN)}</h4>
          <span class="rs-about">구경주역 공동주택 77세대</span>
          <div class="rs-plans" role="group" aria-label="배치안 선택" hidden>${Object.entries(PLANS).map(planButton).join('')}
          </div>
        </div>
        <a class="rs-plate" data-demo="research-main" href="${planHref(FIRST_PLAN).replaceAll('&', '&amp;')}">${FIGURES.map(planFigure).join('')}
          <span class="rs-cue">자세히 보기 ${ARROW_RIGHT}</span>
        </a>
        <dl class="rs-values">${METRICS.map(planMetric).join('')}
        </dl>
        <p class="rs-basis">동지 태양시 08–16시 · 30분 간격 16회 · 출입 위치 가정</p>
        <p class="rs-status" role="status" aria-live="polite"></p>
      </div>
      <ol class="rs-index" role="list">${STUDIES.map(studyItem).join('')}
      </ol>
    </div>
    <div class="rs-more">
      <a href="research/연구도판.pdf" type="application/pdf">연구 도판 6쪽 PDF ${ARROW_RIGHT}</a>
      <a href="research/research/개별그림.pdf">그림 24장 PDF ${ARROW_RIGHT}</a>
      <a href="research/archive/index.html">배치 원도판 21안 ${ARROW_RIGHT}</a>
    </div>
  </section>`;
}

export function researchLink(slug) {
  switch (slug) {
    case 'datumguard':
      return `<a class="rs-link" href="research/02_DatumGuard/index.html">DatumGuard 연구 도판 ${ARROW_RIGHT}</a>`;
    case 'context-bim':
      return `<a class="rs-link" href="research/04_ContextBIM/index.html">Context-BIM 연구 도판 ${ARROW_RIGHT}</a>`;
    default:
      return '';
  }
}

export function researchJump() {
  return `<a class="rs-jump" href="#research"><span>건축 기술 연구 4건</span>${ARROW_DOWN}</a>`;
}

// 연결한 section과 그때 받은 signal. signal이 중단된 section은 다시 연결할 수 있다.
const boundSections = new WeakMap();

// 같은 문서에서 hash 전환으로 section이 다시 그려져도 고른 안을 유지한다.
let currentPlan = null;

// The portfolio already records a return target on the current history entry.
function planFromHistory() {
  const key = globalThis.history?.state?.researchPlan;
  return Object.hasOwn(PLANS, key) ? key : null;
}

function showPlan(section, key) {
  section.querySelector('.rs-plan').textContent = planTitle(key);
  section.querySelector('.rs-plate').setAttribute('href', planHref(key));

  for (const { name, file, label } of FIGURES) {
    const img = section.querySelector(`.rs-${name}`);
    img.parentElement.querySelector('source').srcset = figureSrc(key, file, '-compact');
    img.src = figureSrc(key, file);
    img.alt = figureAlt(key, label);
  }
  for (const { id } of METRICS) {
    section.querySelector(`[data-rs-value="${id}"]`).textContent = PLANS[key][id];
  }
  for (const button of section.querySelectorAll('[data-rs-plan]')) {
    button.setAttribute('aria-pressed', String(button.dataset.rsPlan === key));
  }
}

export function bindResearch(root, signal) {
  const section = root?.querySelector('#research');
  const group = section?.querySelector('.rs-plans');
  if (!group || signal?.aborted) return;
  if (boundSections.has(section) && !boundSections.get(section)?.aborted) return;
  boundSections.set(section, signal);

  currentPlan ??= planFromHistory() ?? FIRST_PLAN;
  if (currentPlan !== FIRST_PLAN) showPlan(section, currentPlan);
  group.hidden = false;

  section.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rs-plan]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;

    currentPlan = button.dataset.rsPlan;
    showPlan(section, currentPlan);
    history.replaceState({ ...history.state, researchPlan: currentPlan }, '');

    const plan = PLANS[currentPlan];
    const values = METRICS.map(({ id, label }) => `${label} ${plan[id]}`).join(', ');
    section.querySelector('.rs-status').textContent = `${currentPlan}안 ${plan.label}. ${values}`;
  }, { signal });
}
