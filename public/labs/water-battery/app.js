(() => {
  'use strict';
  const {calculate, assumptions: a, initial} = globalThis.WaterBattery;
  const $ = id => document.getElementById(id);
  const put = (id, value) => { $(id).textContent = value; };
  const fmt = value => value.toLocaleString('ko-KR', {maximumFractionDigits: 4});
  const vol = value => fmt(value) + '㎥';
  const date = day => day === null ? '없음' : day + '일째';
  const base = calculate(initial.rain, initial.people);
  let result = base;
  let step = 'roof';
  // 원본 패널(1257 × 714)의 하단 도해 세 곳. 좌상단, 너비, 높이 순서.
  const regions = {
    roof: ['ROOF TO RESERVOIR', 973, 529, 274, 175],
    store: ['RETENTION / OVERFLOW LOGIC', 617, 529, 354, 175],
    use: ['WATER BATTERY SECTION', 5, 529, 608, 175]
  };
  const buttons = document.querySelectorAll('[data-step]');
  const viewer = document.querySelector('.viewer');
  const crop = document.querySelector('.crop');
  const day = () => result.days[Number($('day').value)];

  function showFormula() {
    const r = result, d = day();
    const lines = {
      roof: [
        '지붕　' + r.rain + ' / 1,000 × 45,000㎡ × 0.9 = ' + vol(r.roof),
        '포장　' + r.rain + ' / 1,000 × 35,000㎡ × 0.65 = ' + vol(r.paving),
        '강수량을 mm에서 m로 바꾼 뒤 면적과 유출계수를 곱합니다. 처리 전 합계는 ' + vol(r.roof + r.paving) + '입니다.'
      ],
      store: [
        '처리 후 집수량　' + vol(r.roof + r.paving) + ' × 0.9 = ' + vol(r.collected) + '　·　처리 손실 ' + vol(r.loss),
        '저장 상한 ' + vol(a.capacity_m3) + '　·　처음 저장 ' + vol(r.start) + '　·　월류 ' + vol(r.overflow),
        '처리한 물 중 저장 상한을 넘은 양은 밖으로 흘려보냅니다.'
      ],
      use: d.day ? [
        d.day + '일째 수요　' + fmt(r.people) + '명 × ' + fmt(d.litres) + 'L / 1,000 + 5㎥ = ' + vol(d.demand),
        '전날 잔량 ' + vol(r.days[d.day - 1].stored) + ' − 공급 ' + vol(d.supplied) + ' = ' + vol(d.stored),
        '당일 부족 ' + vol(d.shortage) + '　·　이날까지 누적 부족 ' + vol(d.missing)
      ] : ['0일은 집수 직후입니다. 아직 수요가 없습니다.', '저장 ' + vol(r.start) + '　·　월류 ' + vol(r.overflow)]
    };
    put('formula', lines[step].join('\n'));
  }

  function setZoom(large) {
    crop.classList.toggle('large', large);
    $('zoom').setAttribute('aria-pressed', String(large));
    put('zoom', large ? '원래 배율' : '2배 확대');
    viewer.scrollLeft = 0;
    viewer.scrollTop = 0;
  }
  function selectStep(next) {
    step = next;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.step === step));
    for (const group of document.querySelectorAll('[data-zone]')) {
      group.classList.toggle('selected', group.dataset.zone === step);
    }
    const [title, x, y, width, height] = regions[step];
    put('detailLabel', title);
    crop.style.aspectRatio = width + ' / ' + height;
    const image = crop.querySelector('img');
    image.style.width = 1257 / width * 100 + '%';
    image.style.left = -x / width * 100 + '%';
    image.style.top = -y / height * 100 + '%';
    setZoom(false);
    showFormula();
  }
  for (const button of buttons) {
    if (button.closest('.sheet')) {
      const [, x, y, w, h] = regions[button.dataset.step];
      Object.assign(button.style, {left: x / 1257 * 100 + '%', top: y / 714 * 100 + '%',
        width: w / 1257 * 100 + '%', height: h / 714 * 100 + '%'});
    }
    button.addEventListener('click', () => selectStep(button.dataset.step));
  }
  $('zoom').addEventListener('click', () => setZoom($('zoom').getAttribute('aria-pressed') !== 'true'));

  function plot() {
    const svg = $('chart'), w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const left = 48, right = w - 16, top = 30, bottom = h - 30;
    const x = d => left + (right - left) * d / 100;
    const y = q => bottom - (bottom - top) * q / a.capacity_m3;
    const points = model => model.days.map(d => x(d.day) + ',' + y(d.stored)).join(' ');
    const d = day();
    let html = '<rect x="' + left + '" y="' + y(a.reserve_m3) + '" width="' + (right-left) +
      '" height="' + (bottom-y(a.reserve_m3)) + '" fill="#fae7d9"/>';
    const line = (x1,y1,x2,y2,cls) => '<line class="' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
    const label = (cx,cy,txt,anchor='middle',cls='') => '<text class="' + cls + '" x="' + cx + '" y="' + cy + '" text-anchor="' + anchor + '">' + txt + '</text>';
    html += label(1,16,'㎥','start');
    for (const q of [0, 1500, 3000, 4500, 6000]) {
      html += line(left,y(q),right,y(q),'grid') + label(left-6,y(q)+4,fmt(q),'end');
    }
    for (const end of result.boundaries.slice(0,-1)) {
      html += line(x(end),top,x(end),bottom,'boundary') + label(x(end),16,end+'일');
    }
    for (const mark of [0, 20, 40, 60, 80, 100]) html += label(x(mark),bottom+21,mark+'일');
    const target = y(a.reserve_m3);
    html += line(left,target,right,target,'target') + label(left-6,target+3,'500','end','risk');
    html += '<polyline class="series" points="' + points(result) + '"/>' +
      '<polyline class="reference" points="' + points(base) + '"/>';
    if (result.firstBelow !== null) {
      const n = result.firstBelow, cx = x(n), cy = y(result.days[n].stored);
      html += '<path class="event" d="M' + cx + ' ' + cy + 'l-6 -11h12Z"/>';
    }
    if (result.firstShortage !== null) {
      html += '<rect class="event" x="' + (x(result.firstShortage)-4) + '" y="' + (bottom-4) + '" width="8" height="8"/>';
    }
    html += line(x(d.day),top,x(d.day),bottom,'cursor');
    for (const [q,cls] of [[base.days[d.day].stored,'original'],[d.stored,'active']]) {
      html += '<circle class="' + cls + '" cx="' + x(d.day) + '" cy="' + y(q) + '" r="' + (cls === 'active' ? 4 : 6) + '"/>';
    }
    svg.innerHTML = html;
  }

  function compare() {
    const r = result;
    const metrics = [
      ['처음 저장', m => vol(m.start)], ['월류', m => vol(m.overflow)],
      ['100일 후 잔량', m => vol(m.end), r.firstBelow !== null],
      ['▼ 첫 목표 미달', m => date(m.firstBelow), r.firstBelow !== null],
      ['■ 첫 공급 부족', m => date(m.firstShortage), r.firstShortage !== null],
      ['누적 부족', m => vol(m.missing), r.missing > 0]
    ];
    $('rows').innerHTML = metrics.map(([label, render, warn]) =>
      '<tr><th scope="row">' + label + '</th><td>' + render(base) + '</td><td class="' +
      (warn ? 'risk' : '') + '">' + render(r) + '</td></tr>').join('');
  }
  function renderDay() {
    const d = day(), r = result;
    put('dayLabel', d.day + '일');
    put('tankDay', d.day ? d.day + '일 후 잔량' : '집수 직후');
    put('tankText', vol(d.stored));
    put('supplyText', vol(d.supplied));
    const height = 100 * d.stored / a.capacity_m3;
    $('water').setAttribute('height', height);
    $('water').setAttribute('y', 281 - height);
    $('outlet').style.opacity = d.supplied ? 1 : 0.25;
    put('demand', vol(d.demand));
    put('supplied', vol(d.supplied));
    put('shortage', vol(d.shortage));
    put('remaining', vol(d.stored));
    $('shortage').classList.toggle('risk', d.shortage > 0);
    $('remaining').classList.toggle('risk', d.stored < a.reserve_m3);
    put('dailyHint', (d.day ? '1인당 ' + fmt(d.litres) + 'L + 기타 총 5㎥' : '0일은 집수 직후, 사용 전') +
      '　·　초기 조건의 이날 잔량 ' + vol(base.days[d.day].stored) + '　·　' +
      (d.shortage > 0 ? '공급 부족' : d.stored < a.reserve_m3 ? '목표 미달 · 수요 충족' : '목표 유지'));
    put('sectionDesc', r.rain + 'mm 강우로 ' + vol(r.start) + ' 저장, 월류 ' + vol(r.overflow) +
      '. ' + d.day + '일 후 잔량 ' + vol(d.stored) + ', 당일 공급 ' + vol(d.supplied));
    plot();
    showFormula();
  }
  function update() {
    const valid = ['rainNum','peopleNum'].every(id => $(id).validity.valid);
    $('warning').hidden = valid;
    if (!valid) return;
    const r = calculate(Number($('rainNum').value), Number($('peopleNum').value));
    result = r;
    $('rain').value = r.rain;
    $('people').value = r.people;
    put('kept', r.kept + '일');
    $('kept').classList.toggle('risk', r.firstBelow !== null);
    put('start', vol(r.start));
    put('rainText', '강우 ' + r.rain + 'mm');
    $('rainfallArea').setAttribute('opacity', r.rain / 160);
    put('roofText', vol(r.roof));
    put('pavingText', vol(r.paving));
    put('lossText', vol(r.loss));
    put('collectedText', '집수 ' + vol(r.collected));
    put('overflowText', vol(r.overflow));
    $('overflowBar').setAttribute('width', 164 * r.overflow / a.capacity_m3);
    put('current', '현재 ' + r.rain + 'mm · ' + fmt(r.people) + '명');
    put('lineNote', r.start === base.start && r.people === base.people ?
      '두 조건의 선이 겹칩니다.' : [
        r.firstBelow === null ? '목표 유지' : '▼ ' + date(r.firstBelow) + ' 목표 미달',
        r.firstShortage === null ? '공급 부족 없음' : '■ ' + date(r.firstShortage) + ' 공급 부족'
      ].join(' · '));
    compare();
    renderDay();
  }
  function setInputs(rain, people) {
    $('rainNum').value = rain;
    $('peopleNum').value = people;
    $('day').value = 100;
    update();
  }
  for (const key of ['rain','people']) {
    $(key).addEventListener('input', () => {
      $(key + 'Num').value = $(key).value;
      update();
    });
    $(key + 'Num').addEventListener('input', update);
  }
  $('day').addEventListener('input', renderDay);
  $('reset').addEventListener('click', () => {
    setInputs(initial.rain, initial.people);
    selectStep('roof');
  });
  for (const button of document.querySelectorAll('[data-case]')) {
    button.addEventListener('click', () => setInputs(...button.dataset.case.split(',').map(Number)));
  }
  window.addEventListener('resize', plot);
  setInputs(initial.rain, initial.people);
  selectStep('roof');
})();
