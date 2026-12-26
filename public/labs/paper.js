(() => {
  'use strict';

  // 도판 순서와 문구. notes는 각 페이지 본문에 있는 단위, 계산, 한계만 요약한다.
  const studies = [
    {
      slug: 'datumguard',
      project: 'DatumGuard',
      ko: '외벽 폐합과 DXF 내보내기',
      en: 'Wall Closure and DXF Export',
      notes: [
        '길이 mm. 끝점 간격은 소수 넷째 자리, 문 시작점은 정수로 입력',
        'DXF 문자열을 다시 읽어 끝점 거리, 외벽 폐합, 문 범위를 검사',
        '1 mm는 이 예제의 허용 오차입니다. AutoCAD에서의 동작은 별도 확인이 필요합니다.'
      ],
      labels: [],
      titles: [['main figure > figcaption', '그림 1  평면도와 북측 끝점 확대']]
    },
    {
      slug: 'context-bim',
      project: 'Context-BIM',
      ko: '창 후보 검토와 모델 반영 범위',
      en: 'Window Candidate Review',
      notes: [
        '입면 이미지의 가로, 세로에 대한 비율. 실측 길이가 아님',
        '채택한 후보의 면적을 더하고 겹치는 부분은 한 번만 계산',
        '현장 실측과 정답 일치율은 제공하지 않음'
      ],
      labels: [
        ['.desk figcaption', '그림 1a', '그림 1b'],
        ['.detail figcaption', '그림 2a', '그림 2b', '그림 3a', '그림 3b']
      ],
      titles: []
    },
    {
      slug: 'hillu',
      project: 'HILLU',
      ko: '월말 전기요금 예측 비교',
      en: 'Month-end Electricity Bill Forecast',
      notes: [
        '사용량 kWh, 요금과 요금 오차 원',
        '월별 절대 오차를 집단 안에서 같은 비중으로 평균',
        '표본이 적어 일반화하기 어려움. 오차 차이는 절감액이 아님'
      ],
      labels: [
        ['#summary h2', '표 1'],
        ['#detail h2', '그림 1', '표 2'],
        ['#comparison h2', '그림 2']
      ],
      titles: []
    },
    {
      slug: 'water-battery',
      project: 'Water Battery',
      ko: '강우 1회와 100일 물수지',
      en: '100-day Water Balance',
      notes: [
        '저장량 ㎥, 강수량 mm, 1인 하루 사용량 L',
        '집수 직후를 0일로 두고 100일간 일별 수요와 공급을 계산',
        '실측값이 아닌 가상 시나리오. 증발과 누수는 제외'
      ],
      labels: [
        ['.drawings h2', '그림 1', '그림 2'],
        ['.comparison h2', '표 1'],
        ['.panel h2', '그림 3']
      ],
      titles: []
    },
    {
      slug: 'archipanel-studio',
      project: 'ArchiPanel Studio',
      ko: '프레임 위치와 패널 여백',
      en: 'Frame Position and Panel Whitespace',
      notes: [
        '위치와 크기 mm. 밀도 격자 한 칸은 10.5 × 7.425 mm',
        '40 × 40칸에서 밀도 0.055 미만을 빈 칸으로 집계',
        '배치 상자에 대한 규칙 기반 참고값. 미적 품질은 평가하지 않음'
      ],
      labels: [['.boards figcaption', '그림 1a', '그림 1b']],
      titles: [['.results > div', '표 1  배치 진단 전후 비교']]
    },
    {
      slug: 'architectural-line-lock',
      project: 'Architectural Line Lock',
      ko: '채색 후 원선 보존',
      en: 'Line Preservation after Colouring',
      notes: [
        '픽셀 px. 합성 배치도 192 × 152 px',
        '마스크 흰색 영역에서 RGB 한 채널이라도 다르면 1픽셀로 집계',
        '실제 도면은 마스크 범위와 이미지 위치를 사람이 확인해야 함'
      ],
      // 네 도면은 앱이 생성하므로 paper.css의 카운터로 번호를 붙인다.
      labels: [],
      titles: []
    },
    {
      slug: 'greenmiles-mvp',
      project: 'GreenMiles',
      ko: '품목별 영수증 계산 비교',
      en: 'Receipt Calculation by Item',
      notes: [
        '구매액 원, 거리 km',
        '시연 품목별로 구매액과 거리를 바꿔 적립액과 탄소 추정치를 비교',
        '운송수단과 중량은 별도의 운송 CO₂ 비교 도판에서만 적용'
      ],
      labels: [['#plot-title', '그림 1']],
      titles: [['#receipts', '표 1  변경 전후 영수증']]
    },
    {
      slug: 'modu-brain',
      project: 'Modu Brain',
      ko: '발언과 결정의 변화',
      en: 'Statements and Decision Changes',
      notes: [
        '집계는 결정 건수. 인용 위치는 원문의 글자 순번',
        '같은 ID, 문장 일치, 두 글자 묶음 유사도 0.64 이상 순으로 연결',
        '합성 대화이며 연결이 실제 인과관계를 입증하지 않음'
      ],
      labels: [
        ['#source-title', '자료 1'],
        ['#graph-title', '그림 1']
      ],
      titles: []
    }
  ];

  const index = studies.findIndex((item) => item.slug === document.body.dataset.study);
  if (index < 0 || document.querySelector('.paper-head')) return;

  const study = studies[index];
  const number = (position) => 'E' + String(position + 1).padStart(2, '0');

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const anchor = (className, href, text) => {
    const node = make('a', className, text);
    node.setAttribute('href', href);
    return node;
  };

  const assign = (groups, key) => {
    groups.forEach(([selector, ...values]) => {
      document.querySelectorAll(selector).forEach((node, position) => {
        if (values[position]) node.dataset[key] = values[position];
      });
    });
  };

  const buildHead = () => {
    const head = make('div', 'paper-head');
    head.setAttribute('role', 'group');
    head.setAttribute('aria-label', `기술 실험 ${studies.length}개 중 ${index + 1}번째 도판`);

    const row = make('div', 'paper-head-row');
    const name = make('div', 'paper-name');
    const english = make('div', 'paper-en');
    const englishTitle = make('span', '', study.en);
    englishTitle.lang = 'en';
    english.append(make('span', 'paper-project', study.project), englishTitle);
    name.append(make('div', 'paper-ko', study.ko), english);

    const state = make('div', 'paper-state');
    const selected = /^\?study=([123])$/.exec(window.location.search)?.[1];
    if (/^[123]$/.test(selected || '')) {
      const condition = make('div', 'paper-condition');
      condition.append('비교 도판 조건 ', make('b', '', selected), ' / 3');
      state.append(condition);
    }
    const scope = {
      'context-bim': '창 채택은 직접 검토',
      'greenmiles-mvp': '별도 영수증 예제',
      'modu-brain': '별도 회의록 예제',
      hillu: '선택한 한 달 기준',
      'archipanel-studio': '이동 후 배치에서 시작'
    };
    state.append(make('div', 'paper-basis', scope[study.slug] || '현재 입력 기준'));
    row.append(make('div', 'paper-no', number(index)), name, state);

    const scale = make('div', 'paper-scale');
    scale.setAttribute('aria-hidden', 'true');
    studies.forEach((item, position) => {
      scale.append(make('span', position === index ? 'paper-here' : ''));
    });

    head.append(row, scale);
    return head;
  };

  const buildStep = (position, label, className) => {
    const target = studies[position];
    const node = anchor(className, `../${target.slug}/index.html`);
    node.append(
      make('span', 'paper-step-label', `${label} ${number(position)}`),
      ' ',
      make('span', 'paper-step-name', target.ko)
    );
    return node;
  };

  const buildFoot = () => {
    const foot = make('div', 'paper-foot');
    foot.setAttribute('role', 'contentinfo');
    foot.append(make('h2', 'paper-foot-title', '단위와 해석 기준'));

    const notes = make('div', 'paper-notes');
    ['단위', '계산과 검증', '해석 범위'].forEach((term, position) => {
      const cell = make('div', 'paper-note');
      cell.append(
        make('div', 'paper-term', term),
        make('div', 'paper-text', study.notes[position])
      );
      notes.append(cell);
    });

    const links = make('div', 'paper-links');
    links.setAttribute('role', 'navigation');
    links.setAttribute('aria-label', '실험 자료');
    links.append(
      anchor('', `../../#labs/${study.slug}`, '세 조건 비교'),
      anchor('', `../data/${study.slug}.csv`, '비교 도판 데이터 CSV'),
      anchor('', '../plates.pdf', '전체 도판집 PDF')
    );

    const steps = make('div', 'paper-steps');
    steps.setAttribute('role', 'navigation');
    steps.setAttribute('aria-label', '이전과 다음 실험');
    if (index > 0) steps.append(buildStep(index - 1, '이전 실험', 'paper-prev'));
    if (index < studies.length - 1) steps.append(buildStep(index + 1, '다음 실험', 'paper-next'));

    foot.append(notes, links, steps);
    return foot;
  };

  assign(study.labels, 'paper');
  assign(study.titles, 'paperTitle');

  const nav = document.querySelector('body > .lab-nav');
  if (nav) nav.after(buildHead());
  else document.body.prepend(buildHead());

  const content = document.querySelector('body > main, body > .lab-content');
  if (content) content.after(buildFoot());
  else document.body.append(buildFoot());
})();
