(() => {
  'use strict';
  // US EPA 2025 Table 8: kg CO₂ per short ton-mile, not tonne-km or CO₂e.
  const modes = {
    truck:['트럭',0.186],
    rail:['철도',0.021],
    water:['선박',0.077],
    air:['항공',1.086]
  };
  const freightKg = 1;
  const grams = x=>x.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2})+'g';
  const emissions = (km,mode)=>freightKg / 907.18474 * (km/1.609344) * modes[mode][1] * 1000;
  const wheel = (x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#374f61" stroke="#374f61"/><circle cx="${x}" cy="${y}" r="3" fill="white"/>`;
  const crate = (x,y,w,h,color)=>`<g transform="translate(${x} ${y})" stroke="${color}">
    <rect width="${w}" height="${h}" fill="${color}" fill-opacity=".1"/>
    ${Array.from({length:Math.floor((w-4)/6)},(_,j)=>`<path d="M${5+j*6} 3v${h-6}" opacity=".48"/>`).join('')}</g>`;
  function vehicle(mode,c) {
    const fleet = {
      truck: `${crate(27,27,142,44,c)}
        <path d="M27 72h187v6H27Z" fill="#c6d5df"/><path d="M175 72V30h20l12 9 7 16v17Z" fill="#e7f1f7"/>
        <path d="M184 39h16l7 14h-23Z" fill="#8faab9"/><path d="M179 58h9M174 35V21h-5"/>
        ${[45,62,145,162,198].map(x=>wheel(x,79)).join('')}`,
      rail: `${crate(8,34,66,35,c)}${crate(76,34,66,35,c)}
        <path d="M8 70h221v5H8Z" fill="#b5ccd9"/><path d="M149 70V37h29v-9h24l17 20 10 22Z" fill="#e1eff7"/>
        <path d="M148 55h73l3 6h-76Z" fill="${c}" stroke="none"/><path d="M185 35h15l11 13h-26Z" fill="#88a7b9"/>
        <path d="M165 36l12 -15 -17 -9h28" fill="none"/>${[21,36,115,130,163,178,208].map(x=>wheel(x,79)).join('')}`,
      water: `<path d="M13 59H193l33 -9 -20 31H34Z" fill="#dcebf3"/>
        <path d="M26 59V26h29v33ZM21 18h40v8H21Z" fill="#f3f8fa"/><path d="M32 17V8M36 34h13M36 43h13"/>
        ${[0,1,2].map(j=>crate(62+j*44,39,42,18,c)).join('')}${[0,1].map(j=>crate(62+j*44,19,42,18,c)).join('')}
        <path d="M10 82H218 M34 87h195" stroke="#90b7d2"/>`,
      air: `<path d="M7 16h19L58 43h118q24 0 33 7l20 12q9 11 -33 11H65L9 60l13 -4Z" fill="#e6f0f7"/>
        <path d="M96 44L71 15h17l47 29Z" fill="#bdd6e5"/>
        <path d="M136 60L77 86H56l40 -26" fill="${c}" fill-opacity=".32"/>
        <path d="M12 21h12l25 22H24ZM200 49h8l13 8h-18Z" fill="${c}" stroke="none"/><path d="M65 51H187" stroke-dasharray="3 5"/>`
    };
    return `<g transform="translate(2 6)" fill="none" stroke="#637d90" stroke-width="1.5" stroke-linejoin="round">${fleet[mode]}</g>`;
  }

  function panel(mode, row, max, points) {
    const c = mode==='truck'?'#d3660a':'#0966ff';
    const label = mode==='truck'?'전 구간 트럭':`중간 구간 ${modes[mode][0]}`;
    const text = (x,y,v,a='start',ink='#486476',w=500,size=13)=>
      `<text x="${x}" y="${y}" text-anchor="${a}" fill="${ink}" font-weight="${w}" font-size="${size}">${v}</text>`;
    const route = [28,120,360,452];
    return {
      label,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" font-family="Pretendard" font-size="13" role="img" aria-label="${label}, 1kg 운송 시 이산화탄소 ${grams(row.total)}">
        ${vehicle(mode,c)}
        ${text(253,29,'운송 CO₂  /  화물 1kg','start','#2b475b',650,14)}
        ${text(253,64,grams(row.total),'start',c,700,28)}
        <path d="M253 83H463" stroke="#e4edf4" stroke-width="7"/>
        <path d="M253 83h${210*row.total/max}" stroke="${c}" stroke-width="7"/>
        <path d="M28 145H452" stroke="#91a8b8" stroke-width="2"/>
        <path d="M120 145H360" stroke="${c}" stroke-width="3"/>
        ${route.map(x=>`<circle cx="${x}" cy="145" r="5" fill="white" stroke="${c}" stroke-width="2"/>`).join('')}
        ${[74,240,406].map((x,j)=>text(x,129,j===1?modes[mode][0]+' 3,600km':'트럭 100km','middle',j===1?c:'#496275',650)).join('')}
        ${[74,240,406].map((x,j)=>text(x,170,grams(j===1?row.middle:row.end),'middle')).join('')}
        ${text(240,201,'구간 개념도  ·  거리 비례 아님','middle','#63798a')}
      </svg>`,
      metrics:[['운송 CO₂',grams(row.total)],['적립',points+'P']]
    };
  }

  (globalThis.LabStudies ||= {})['greenmiles-mvp'] = {
    title: '운송수단별 CO₂ 배출 비교',
    scope: '모의 영수증 · 미국 배출계수',
    need: '물류 담당자가 배송 경로를 바꿀 때 거리와 인증 여부로 정한 적립 점수만으로는 운송 중 배출량을 비교하기 어렵습니다.',
    method: '기존 모의 거래에서 3,800km와 12,000원을 고정했습니다. 1kg 화물의 각 구간에 미국 EPA의 운송수단별 계수를 곱했습니다. kg을 미국식 톤(907.18474kg), km를 마일(1.609344km)로 환산한 뒤 합산했습니다.',
    limit: '경로와 중량은 가정입니다. 미국 평균 계수로 추정한 혼재 화물의 운송 CO₂만 비교합니다. 냉장·생산·다른 온실가스는 제외하며 실제 감축 실적은 확인하지 않았습니다.',
    refs:[
      {name:'GHG Protocol · 식 4.6',url:'https://ghgprotocol.org/sites/default/files/2023-03/Scope3_Calculation_Guidance_0%5B1%5D.pdf#page=61',use:'구간별 화물 중량 × 거리 × 운송수단별 계수의 합'},
      {name:'미국 EPA · 2025 표 8',url:'https://www.epa.gov/system/files/documents/2025-01/ghg-emission-factors-hub-2025.pdf#page=4',use:'미국식 톤·마일당 CO₂ 배출계수(kg) · 트럭 0.186, 철도 0.021, 선박 0.077, 항공 1.086'}
    ],
    choices:['철도 연계','선박 연계','항공 연계'],
    run(i=0) {
      const mode = ['rail','water','air'][i];
      const {skus,sampleAmount,calculateReward} = globalThis.GreenMiles;
      const sku = skus.find(s=>s.id==='sku-004');
      const points = calculateReward({...sku,amountKrw:sampleAmount}).rewardPoints;
      const end = emissions(100,'truck');
      const trip = m => {
        const middle = emissions(sku.distanceKm-200,m);
        return {end,middle,total:middle+2*end};
      };
      const a = trip('truck'), b = trip(mode), max = Math.max(a.total,b.total);
      const percent = (b.total/a.total-1)*100;
      const delta = Math.abs(percent).toFixed(1)+'%';
      return {
        left:panel('truck',a,max,points),
        right:panel(mode,b,max,points),
        finding:`적립은 ${points}P로 같지만 중간 3,600km를 ${modes[mode][0]}${mode==='rail'?'로':'으로'} 바꾸면 운송 CO₂ 추정량은 ${delta} ${percent<0?'줄어듭니다':'늘어납니다'}.`,
        delta:`CO₂ ${percent<0?'−':'+'}${delta}`,
        trace:[
          ['구간','트럭 단일 운송',modes[mode][0]+' 연계'],
          ['출발 100km',grams(a.end),grams(b.end)],
          ['중간 3,600km',grams(a.middle),grams(b.middle)],
          ['도착 100km',grams(a.end),grams(b.end)],
          ['합계 · 반올림 전 합산',grams(a.total),grams(b.total)]
        ]
      };
    }
  };
})();
