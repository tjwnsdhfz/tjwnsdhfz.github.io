(() => {
  'use strict';
  const { cases, sources, lastDay, report } = globalThis.Hillu;
  const byId = id => document.getElementById(id);
  const names = { KR: '한국 단지 평균', FR: '프랑스 한 가구', HOUSE: '국내 한 가구' };
  const labels = { 개선: '← 개선', 악화: '악화 →', 동일: '= 동일' };
  const won = value => Math.round(value).toLocaleString('ko-KR');
  const kwh = value => value.toFixed(2);
  const name = c => names[c.source] + ' · ' + c.month;
  const picker = byId('case'), slider = byId('day'), chart = byId('plot');
  const initial = cases.findIndex(c => c.source === 'KR' && c.month === '2021-08');
  const order = sources.flatMap(s => cases.map((c, i) => c.source === s ? i : -1).filter(i => i >= 0));
  const pairs = byId('pairs');
  picker.innerHTML = order.map(i => `<option value="${i}">${name(cases[i])}</option>`).join('');
  // 버튼은 한 번만 만들고 내용만 갱신해 키보드 초점을 유지한다.
  for (const i of order) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pair';
    button.addEventListener('click', () => {
      picker.value = String(i);
      render();
      byId('detail').focus();
    });
    pairs.appendChild(button);
  }

  let selected;
  function draw() {
    chart.innerHTML = HilluPlot(selected, Math.max(280, Math.floor(chart.clientWidth)));
  }

  function detail(row) {
    const { record, model, day, ai, base, status } = row;
    byId('title').textContent = name(record);
    draw();
    byId('explain').innerHTML = `${day}일까지 <b>${kwh(model.used)} kWh</b> 사용했습니다.
      남은 ${model.k}일의 하루 사용량을 <b class="base">단순 ${kwh(model.used / day)}</b>에서
      <b class="ai">AI ${kwh(model.daily)} kWh</b>로 조정하면
      월말 요금 오차가 <b data-status="${status}">${status === '동일' ? '같습니다' :
        won(Math.abs(base.error - ai.error)) + '원 ' + (status === '개선' ? '줄어듭니다' : '늘어납니다')}</b>.`;
    byId('result').textContent = `월말 실측 ${kwh(row.actual)} kWh · 환산 요금 ${won(row.total)}원`;
    const bar = (v, max, text) => `<td>${text}<span class="track"><i style="width:${max ? v / max * 100 : 0}%"></i></span></td>`;
    byId('errors').innerHTML = [['단순', base, 'base'], ['AI', ai, 'ai']].map(([label, item, style]) =>
      `<tr class="${style}"><th scope="row">${label}</th>
      <td>${kwh(item.end)}<small>${won(item.cost)}원</small></td>
      ${bar(item.kwhError, Math.max(ai.kwhError, base.kwhError), kwh(item.kwhError))}
      ${bar(item.error, Math.max(ai.error, base.error), won(item.error))}</tr>`).join('');
  }

  function render() {
    const index = Number(picker.value);
    const max = lastDay(cases[index]);
    const day = Math.min(Number(slider.value), max);
    slider.max = String(max);
    slider.value = String(day);
    byId('cutoff').textContent = day + '일';
    slider.setAttribute('aria-valuetext', day + '일');
    const { rows, groups } = report(day);
    selected = rows[index];
    detail(selected);
    byId('groups').innerHTML = groups.map(g =>
      `<tr><th scope="row">${names[g.source]}<small>${g.source} · ${g.count}개월</small></th>
      <td class="base">${won(g.base)}</td><td class="ai">${won(g.ai)}</td>
      <td data-status="${g.status}">${labels[g.status]}</td></tr>`).join('');
    const adjusted = rows.filter(r => r.day !== day);
    byId('adjusted').textContent = adjusted.length ?
      `짧은 달 ${adjusted.length}건은 월말 전날로 계산했습니다. 월별 표에 적용일을 표시했습니다.` : '';
    const limit = Math.ceil(Math.max(...rows.flatMap(r => [r.ai.error, r.base.error])) / 1000) * 1000 || 1000;
    byId('limit').textContent = won(limit);
    order.forEach((i, pos) => {
      const r = rows[i], button = pairs.children[pos];
      const a = 100 * r.ai.error / limit, b = 100 * r.base.error / limit;
      button.setAttribute('aria-pressed', String(i === index));
      button.setAttribute('aria-label', `${name(r.record)} ${r.day}일 기준, 단순 오차 ${won(r.base.error)}원, AI 오차 ${won(r.ai.error)}원, ${r.status}`);
      button.innerHTML = `<span>${r.record.month}<small>${r.record.source}${r.day !== day ? ' · ' + r.day + '일' : ''}</small></span>
        <span class="base">${won(r.base.error)}</span>
        <span aria-hidden="true" class="scale" data-status="${r.status}"
          style="--ai-pos:${a}%;--base-pos:${b}%;--lo:${Math.min(a,b)}%;--width:${Math.abs(a-b)}%"><i></i></span>
        <span class="ai">${won(r.ai.error)}</span><b data-status="${r.status}">${labels[r.status]}</b>`;
    });
  }

  function reset() {
    picker.value = String(initial);
    slider.value = '15';
    render();
  }
  picker.addEventListener('change', render);
  slider.addEventListener('input', render);
  byId('reset').addEventListener('click', reset);
  window.addEventListener('resize', draw);
  reset();
})();
