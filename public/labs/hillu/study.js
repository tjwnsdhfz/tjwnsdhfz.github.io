(() => {
  'use strict';
  const money = n => Math.round(n).toLocaleString('ko-KR') + '원';
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('ko-KR');
  const cases = [['KR', 15], ['KR', 18], ['FR', 15]];

  // Both charts in a pair have identical zero lines, bucket widths and limits.
  function panel(rows, key, mae, label) {
    const color = key === 'base' ? '#cf6311' : '#0966ff';
    const all = rows.flatMap(r => [r.ai.cost - r.total, r.base.cost - r.total]);
    const ceiling = Math.ceil(Math.max(...all.map(Math.abs)) / 2000) * 2000;
    const low = Math.min(...all) < 0 ? -ceiling : 0;
    const ticks = low ? [ceiling, 0, low] : [ceiling, ceiling/2, 0];
    const y = v => 43 + 119 * (ceiling - v) / (ceiling - low);
    const text = (x, top, str, anchor = 'middle', ink = '#4a6579', w = 500) =>
      `<text x="${x}" y="${top}" text-anchor="${anchor}" fill="${ink}" font-weight="${w}">${str}</text>`;
    const grid = ticks.map(v => `<path d="M65 ${y(v)}H475" stroke="${v ? '#dce5ed' : '#8197ab'}"/>
      ${text(57,y(v)+4,signed(v),'end')}`).join('');
    const bars = rows.map((r,j) => {
      const x = 65 + (j + .5) * 410 / rows.length;
      const error = r[key].cost - r.total;
      const top = y(error);
      return `<g><title>${r.record.month} · ${signed(error)}원</title>
        <rect x="${x-13}" width="26" y="${Math.min(y(0),top)}" height="${Math.abs(top-y(0))}" fill="${color}" opacity=".82"/>
        <path d="M${x-13} ${top}h26" stroke="${color}" stroke-width="2"/>
        ${text(x,top+(error<0?16:-6),signed(error),'middle','#132f47',650)}
        ${text(x,198,r.record.month.slice(2).replace('-','.'))}</g>`;
    }).join('');
    return {
      label,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" font-family="Pretendard" font-size="13" role="img" aria-label="${label} 월별 요금 오차">
        ${text(5,16,'예측 요금 − 실측 환산 요금 (원)','start','#274157',650)}
        ${text(474,16,'+ 과대 예측   /   − 과소 예측','end')}
        ${grid}${bars}</svg>`,
      metrics: [['평균 절대오차',money(mae)],['최대 오차',money(Math.max(...rows.map(r=>r[key].error)))]]
    };
  }

  (globalThis.LabStudies ||= {})['hillu'] = {
    title: '월말 전기요금 예측 검증',
    scope: '실측 사용량 · 모의 요금',
    need: '전기요금 알림을 설계할 때, AI가 특정 달이나 가구에서만 유리하다면 모든 사용자에게 적용할 근거가 약합니다.',
    method: '기준일까지의 일평균과 후속 AI 모델의 예측을 월말 실측 사용량과 같은 요율로 환산했습니다. 한 달씩 빼고 평균 절대오차를 다시 계산해 결과가 뒤집히는지 확인했습니다.',
    limit: '국내 1,080세대의 세대당 평균 7개월과 프랑스 한 가구 6개월을 따로 비교했습니다. 국내 한 가구 1개월은 제외 검사가 불가능해 뺐습니다. 한국 주택용 고압 단가를 일괄 적용한 모의 요금이며, 모델을 재학습하지 않았습니다.',
    refs: [
      {name:'Nixtla · utilsforecast',url:'https://github.com/Nixtla/utilsforecast/blob/main/utilsforecast/losses.py',use:'같은 표본에서 기준 예측과 후보 예측의 평균 절대오차 비교'},
      {name:'Forecasting: Principles and Practice 5.10절',url:'https://otexts.com/fpp3/tscv.html',use:'예측 기준일 이후의 관측값은 평가에만 사용'}
    ],
    choices: ['국내 단지 15일','국내 단지 18일','프랑스 가구 15일'],
    run(i=0) {
      const [source,day] = cases[i];
      const rows = globalThis.Hillu.report(day).rows.filter(r => r.record.source === source);
      const mean = (pool,k) => pool.reduce((s,r) => s+r[k].error,0)/pool.length;
      const summary = pool => ({base:mean(pool,'base'),ai:mean(pool,'ai')});
      const full = summary(rows);
      const gap = r => r.ai - r.base;
      const diff = gap(full);
      const checks = rows.map(row=>({
        month:row.record.month,...summary(rows.filter(r=>r!==row))
      }));
      const flips = checks.filter(t=>gap(t)*diff<0);
      const extreme = [...checks].sort((a,b)=>gap(a)-gap(b));
      const row = (k,s) => [k,money(s.base),money(s.ai),gap(s)<0?'AI':gap(s)>0?'일평균':'동일'];
      const counts = key => rows.filter(r=>r[key].error<r[key==='ai'?'base':'ai'].error).length;
      return {
        left: panel(rows,'base',full.base,'일평균으로 예측'),
        right: panel(rows,'ai',full.ai,'AI로 예측'),
        finding: flips.length
          ? `AI의 평균 오차가 더 작지만 ${flips[0].month.replace('-','년 ')}월을 빼면 일평균 예측의 오차가 ${money(Math.abs(gap(flips[0])))} 더 작습니다.`
          : `${rows.length}개월 중 어느 한 달을 빼도 ${diff<0?'AI':'일평균 예측'}의 평균 절대오차가 더 작습니다.`,
        delta: `AI 오차 ${diff<0?'−':'+'}${money(Math.abs(diff))}`,
        trace: [
          ['평가 범위','일평균','AI','오차가 작은 쪽'],
          row(`전체 ${rows.length}개월`,full),
          row(extreme[0].month+' 제외',extreme[0]),
          row(extreme.at(-1).month+' 제외',extreme.at(-1)),
          ['우세한 달',counts('base')+'개월',counts('ai')+'개월',(rows.length-counts('base')-counts('ai'))+'개월 동률']
        ]
      };
    }
  };
})();
