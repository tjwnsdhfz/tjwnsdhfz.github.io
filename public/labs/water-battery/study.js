(() => {
  'use strict';
  const fmt = x => x.toLocaleString('ko-KR',{maximumFractionDigits:3});
  const volume = n => fmt(n)+'㎥';
  // The original simulator models an isolated rainfall event, followed by a dry spell.
  function capacity(rain) {
    const {calculate} = globalThis.WaterBattery;
    let ok = 1000, fail = 3000;
    if (calculate(rain,ok).kept !== 100 || calculate(rain,fail).kept === 100)
      throw new Error('이 강우량은 인원 탐색 범위를 벗어납니다.');
    while (fail - ok > 1) {
      const mid = Math.floor((ok + fail) / 2);
      if (calculate(rain,mid).kept === 100) ok = mid;
      else fail = mid;
    }
    return calculate(rain,ok);
  }

  function panel(row, label) {
    const {reserve_m3:reserve,capacity_m3:cap} = globalThis.WaterBattery.assumptions;
    const color = row.kept===100?'#0966ff':'#dd6911';
    const txt = (x,y,v,anchor='start',c='#475f73',w=500) =>
      `<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-weight="${w}">${v}</text>`;
    // Isometric section at day 100. Tank sides scale linearly with the stored volume.
    const outline = `M11 0l57 -24 85 31 -57 24Z`;
    const fillHeight = 94*row.end/cap;
    const face = (h,fill,stroke,opacity) => `<g fill="${fill}" stroke="${stroke}" fill-opacity="${opacity}" stroke-linejoin="round">
      <path d="M11 134l85 31 57 -24v-${h}l-57 24 -85 -31Z"/><path d="M96 165v-${h}"/>
      <path d="${outline}" transform="translate(0 ${134-h})"/></g>`;
    const tank = `<g stroke="#a8bdce" fill="none">
      <path d="M11 134l57 -24 85 31M68 110V16" stroke-dasharray="3 3"/>
      ${face(94,'#d7e5f0','#92acbf',.18)}
      ${row.end>0?face(fillHeight,'#448fff','#0966ff',.72):''}
      <path d="${outline}" transform="translate(0 ${134-94*reserve/cap})" stroke="#bd631c" stroke-dasharray="4 3"/>
      <path d="M11 40v94l85 31 57 -24V47M96 71v94" stroke="#718fa5"/>
      </g>
      ${txt(54,93,volume(row.end),'middle',color,700)}
      ${txt(81,197,'100일 후 잔량','middle','#213f58',650)}`;
    const x = day=>218+2.45*day;
    const y = stock=>165-118*stock/cap;
    const points = row.days.map(d=>x(d.day)+','+y(d.stored)).join(' ');
    const grid = [0,3000,6000].map(v=>`
      <path d="M218 ${y(v)}h245" stroke="#d4e1ea"/>
      ${txt(209,y(v)+4,fmt(v),'end')}`).join('');
    const ticks = [0,25,50,75,100].map(d=>`
      <path d="M${x(d)} 47v118" stroke="#e2ebf2"/>
      ${txt(x(d),197,d===100?'100일':d,'middle')}`).join('');
    const graph = `${grid}${ticks}
      <polygon points="218,165 ${points} 463,165" fill="${color}" opacity=".09"/>
      <path d="M218 ${y(reserve)}h245" stroke="#ab651a" stroke-width="1.5" stroke-dasharray="5 4"/>
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.7" stroke-linejoin="round"/>
      <circle cx="463" cy="${y(row.end)}" r="4" fill="${color}"/>
      ${txt(183,23,'저수량 (㎥)','start','#26405a',650)}
      <path d="M307 18h23" stroke="#ab651a" stroke-width="1.5" stroke-dasharray="5 4"/>
      ${txt(339,23,'예비수량 '+volume(reserve),'start','#98510d',600)}
      ${row.firstShortage?`<path d="M${x(row.firstShortage)} 165V95h-14" fill="none" stroke="#a65410"/>
        <circle cx="${x(row.firstShortage)}" cy="165" r="4" fill="${color}"/>
        ${txt(x(row.firstShortage)-18,91,row.firstShortage+'일째 고갈','end','#a4500b',650)}`:''}`;
    return {
      label,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" font-family="Pretendard" font-size="13" role="img" aria-label="${label}의 100일 저수량과 예비수량">${tank}${graph}</svg>`,
      metrics:[['예비량 유지',row.kept+'일'],['공급 부족량',volume(row.missing)]]
    };
  }

  (globalThis.LabStudies ||= {})['water-battery'] = {
    title: '가뭄 100일의 수용 인원 역산',
    scope: '캠퍼스 집수 계획 · 가정값',
    need: '빗물 저장조를 계획할 때 마지막 날까지 예비수량을 남기려면 하루에 몇 명이 이용할 수 있는지 판단해야 합니다.',
    method: '강우 한 번으로 최대 6,000㎥를 저장한 뒤 매일 수요를 차감합니다. 1,000명부터 3,000명까지 100일간 500㎥ 이상을 유지하는 최대 정수 인원을 찾고, 한 명을 더해 경계를 확인합니다.',
    limit: '지붕과 포장 면적, 집수율, 단계별 수요를 가정한 설계 실험입니다. 실제 강우 통계나 급수 성능은 검증하지 않았습니다.',
    refs:[
      {name:'Water 6(4), 945–960',url:'https://www.mdpi.com/2073-4441/6/4/945',use:'일별 유입·수요·저장 한도와 물 공급이 가능한 날짜 계산'},
      {name:'Water 8(1), 18',url:'https://www.mdpi.com/2073-4441/8/1/18',use:'저장조의 일별 잔량과 용량 초과분 구분'}
    ],
    choices:['강우 100mm','강우 80mm','강우 140mm'],
    run(i=0) {
      const rain = [100,80,140][i];
      const {calculate} = globalThis.WaterBattery;
      const base = calculate(rain,2500), plan = capacity(rain), extra = calculate(rain,plan.people+1);
      const entry = r=>[fmt(r.people)+'명',volume(r.end),r.firstBelow? r.firstBelow+'일째':'없음',volume(r.missing)];
      return {
        left:panel(base,'계획 인원 2,500명'),
        right:panel(plan,'예비량 유지 한도 '+fmt(plan.people)+'명'),
        finding:`${rain}mm 강우 후 ${fmt(plan.people)}명까지 100일간 예비수량을 유지하고, 한 명 더 이용하면 마지막 날 예비수량이 ${volume(500-extra.end)} 모자랍니다.`,
        delta:`유지 기간 +${100-base.kept}일`,
        trace:[
          ['이용 인원','마지막 잔량','예비량 미달','공급 부족량'],
          entry(base),entry(plan),entry(extra)
        ]
      };
    }
  };
})();
