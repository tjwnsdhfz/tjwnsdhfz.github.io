// The source of each comparison is the same local engine as its full experiment.
// Only allow script paths in this manifest, never values taken from the hash.
const studies = [
  ['datumguard','DXF 면적 산정','DatumGuard','architecture','CAD / DXF'],
  ['context-bim','창 후보 판정','Context-BIM','architecture','BIM / VISION',['context/hall.js']],
  ['hillu','전기요금 예측','HILLU','environment','ENERGY / FORECAST',['labs/hillu/data.js']],
  ['water-battery','빗물 저장 한도','Water Battery','environment','WATER / BALANCE'],
  ['archipanel-studio','도면 배치 검사','ArchiPanel Studio','architecture','A3 / LAYOUT',['labs/archipanel-studio/sample.js']],
  ['architectural-line-lock','도면 선 보존','Architectural Line Lock','architecture','CAD / PIXEL DIFF'],
  ['greenmiles-mvp','운송 배출량','GreenMiles','environment','TRANSPORT / CO₂'],
  ['modu-brain','회의 근거 추적','Modu Brain','data','TEXT / EVIDENCE'],
].map(([slug, label, name, group, tag, deps=[]],idx)=>({
  slug, label, name, group, tag, number:String(idx+1).padStart(2,'0'),
  sources:[...deps,`labs/${slug}/logic.js`,`labs/${slug}/study.js`],
}));
const groups = {all:'전체',architecture:'건축',environment:'환경',data:'기록'};
const scripts = new Map();
const ext = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>';
const link = (path,label) => `<a href="${path}" target="_blank" rel="noopener noreferrer">${esc(label)} ${ext}</a>`;
function esc(v) {
  return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

function loadSource(src) {
  if (!scripts.has(src)) scripts.set(src,new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=resolve;
    script.onerror=()=>{scripts.delete(src);script.remove();reject(new Error('실험 자료를 읽을 수 없습니다.'));};
    document.head.append(script);
  }));
  return scripts.get(src);
}

export function gallery(icon) {
  return `<section class="wrap lab-gallery atlas" aria-label="기술 실험">
    <aside class="atlas-index">
      <div class="atlas-index-title">
        <h1>기술 실험 <span>08</span></h1>
        <button class="atlas-expand" type="button" aria-expanded="false" aria-controls="lab-directory">목록 보기 ${icon('down')}</button>
      </div>
      <div id="lab-directory">
        <div class="study-filters" role="group" aria-label="실험 분야">
          ${Object.entries(groups).map(([key,label])=>`<button type="button" data-filter="${key}">${label}</button>`).join('')}
        </div>
        <nav aria-label="실험 선택">
          ${studies.map(item=>`<a class="lab-card" href="#labs/${item.slug}" data-slug="${item.slug}">
            <span>${item.number}</span><div>${item.label}<small>${item.name}</small></div></a>`).join('')}
        </nav>
        <div class="pl-directory-links"><a class="atlas-home" href="#projects">${icon('left')} 프로젝트</a><a href="labs/plates.pdf">도판집 PDF ${ext}</a></div>
      </div>
    </aside>
    <div class="atlas-stage" aria-live="polite"></div>
  </section>`;
}

function comparison(panel,i) {
  return `<figure class="study-side">
    <figcaption><span>0${i}</span>${esc(panel.label)}</figcaption>
    <div class="study-image">${panel.svg}</div>
    <dl>${panel.metrics.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
  </figure>`;
}

function traceTable(rows) {
  const [head,...body]=rows;
  return `<div class="study-log"><table aria-label="조건별 계산 결과">
    <thead><tr>${head.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${body.map(([key,...values])=>`<tr><th scope="row">${esc(key)}</th>${values.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

/* Key visuals: one headline per study, built in three compositions.
   Board, title and art share one font size, so 100 SVG units always equal 1em of type.
   Quantities come from the active result. Forms without a number carry no measurement. */
const gapCases=[300,1,1.0001];
const say=(...rows)=>rows.map(t=>`<span class="ln" data-t="${esc(t)}">${esc(t)}</span>`).join(' ');
const dup=text=>`<div class="kv-dup">${text}</div>`;
const em=(w,h,body)=>`<svg class="kv-em" viewBox="0 0 ${w} ${h}" style="width:${w/100}em;height:${h/100}em" fill="none">${body}</svg>`;
const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');

function firstNumber(text) {
  const found=String(text).replaceAll(',','').replace(/[−–]/g,'-').match(/-?\d+(?:\.\d+)?/);
  return found?Number(found[0]):NaN;
}

// A metric is drawn to scale only when both sides report it in the same unit.
function pairOf(result,pattern=/./) {
  const unit=text=>String(text).replace(/[\d.,\s]/g,'');
  for(const [label,text] of result.left.metrics) {
    const match=result.right.metrics.find(m=>m[0]===label);
    if(!match||!pattern.test(label)||unit(text)!==unit(match[1])) continue;
    const a=firstNumber(text), b=firstNumber(match[1]);
    if(a>=0&&b>=0&&Math.max(a,b)>0) return {label,a,b,max:Math.max(a,b),texts:[text,match[1]]};
  }
  return null;
}

function duel(pair) {
  if(!pair) return '';
  return `<div class="kv-duel">${[pair.a,pair.b].map((v,i)=>`<i class="${i?'is-after':'is-before'}" style="--v:${v/pair.max}"><b>${esc(pair.label)} ${esc(pair.texts[i])}</b></i>`).join('')}</div>`;
}

function gapState(k) {
  const dg=globalThis.DatumGuard, gap=gapCases[k];
  const {closed,rooms}=dg.inspectDxf(dg.makeDxf(gap,dg.defaults.offset));
  return {gap,closed,rooms,limit:dg.tolerance,state:closed?'is-after':'is-before'};
}

function panes(count,pitch,side) {
  const first=side==='is-before', n=Math.min(count,40), width=first?Math.min(100/n*1.45,100):70/Math.max(pitch,1);
  const left=i=>first?(100-width)*i/Math.max(n-1,1):100*(i+.5)/n-width/2;
  return `<span class="kv-panes ${side}">${times(n,i=>`<i style="left:${left(i).toFixed(2)}%;width:${width.toFixed(2)}%"></i>`)}</span>`;
}

function windows(result) {
  const pair=pairOf(result,/후보/);
  return {
    before:pair?panes(pair.a,pair.max,'is-before'):'',
    after:pair?panes(pair.b,pair.max,'is-after'):'',
    notes:pair?`<b class="kv-note is-before">${esc(pair.label)} ${esc(pair.texts[0])}</b><b class="kv-note is-after">${esc(pair.label)} ${esc(pair.texts[1])}</b>`:'',
  };
}

const knownDays=(spec,k)=>Number(spec.choices[k].match(/(\d+)\s*일/)?.[1]??1);

function testimony({trace}) {
  const [head,...body]=trace;
  if(!/발언/.test(head[0])) return [];
  const place=head.findIndex(h=>/위치/.test(h));
  return body.map(row=>{
    const verdict=String(row[row.length-1]);
    const range=place<0?null:String(row[place]).match(/(\d+)\D+(\d+)/);
    return {speaker:row[0],verdict,side:/통과/.test(verdict)?'is-after':'is-before',range:range&&[Number(range[1]),Number(range[2])]};
  });
}

const visuals={
  datumguard:{pick:0,draw:[
    ({k})=>{
      const {gap,closed,limit,state}=gapState(k);
      return {lay:'right',title:say(`${limit} mm 넘게 벌어지면`,'방 하나가 빠진다'),
        art:`<div class="kv-room ${state}"><i class="kv-ground"></i><i class="kv-w-left"></i><i class="kv-w-right"></i><i class="kv-w-bottom"></i>
          <i class="kv-w-top"><b>${gap} mm ${closed?'연결':'열림'}</b></i><i class="kv-joint"></i>
          <svg class="kv-door" viewBox="0 0 120 120" fill="none"><path d="M120 120V0A120 120 0 0 0 0 120"/></svg></div>`};
    },
    ({k})=>{
      const {gap,limit,state}=gapState(k);
      return {lay:'under',title:say(`${limit} mm 넘게 벌어지면`,'방 하나가 빠진다'),
        art:`<div class="kv-ruler ${state}"><b>${limit} mm까지 연결</b><b>현재 틈 ${gap} mm</b></div><i class="kv-jaw ${state}"></i>`};
    },
    ({k})=>{
      const {rooms,limit}=gapState(k);
      return {lay:'left',title:say(`${limit} mm 넘게 벌어지면`,'방 하나가 빠진다'),
        art:`<div class="kv-rooms">${rooms.map(r=>`<i class="${r.area==null?'is-before':'is-after'}"><b>${r.area==null?'미산정':esc(r.area)+'㎡'}</b></i>`).join('')}</div>`};
    },
  ]},
  'context-bim':{pick:0,draw:[
    ({result})=>{
      const {before,after,notes}=windows(result);
      return {lay:'under',art:notes,
        title:`<span class="kv-face is-before">${before}${say('겹친 창을')}</span> <span class="kv-face is-after">${after}${say('걷어 낸 입면')}</span>`};
    },
    ({result})=>{
      const {before,after}=windows(result);
      return {lay:'right',title:say('겹친 창을','걷어 낸 입면'),art:before+after};
    },
    ({result})=>{
      const {before,after,notes}=windows(result);
      return {lay:'left',title:say('겹친 창을','걷어 낸 입면'),art:`<div class="kv-bands">${before}${after}${notes}</div>`};
    },
  ]},
  hillu:{pick:2,draw:[
    ({spec,k})=>{
      const title=say('월말 요금,','달 중간에 내다보기'), days=knownDays(spec,k);
      return {lay:'under',title,vars:`--d:${days}`,
        art:`${dup(title)}<div class="kv-days"><i></i><b>${days}일까지 사용량</b><b>월말</b></div><i class="kv-cut"></i>`};
    },
    ({result})=>({lay:'left',title:say('월말 요금,','달 중간에 내다보기'),art:duel(pairOf(result,/평균/))}),
    ({spec,k})=>{
      const days=knownDays(spec,k);
      return {lay:'right',title:say('월말 요금,','달 중간에','내다보기'),
        art:`<div class="kv-lit"><b>${days}일까지 사용량 · 30일 예시</b>${times(30,i=>`<i${i<days?' class="is-on"':''}></i>`)}</div>`};
    },
  ]},
  'water-battery':{pick:1,draw:[
    ()=>({lay:'under',title:`${say('빗물은 탱크')} <span class="ln kv-tank" data-t="크기만큼만 남는다">크기만큼만 남는다</span>`,
      art:`<svg class="kv-rain" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">${times(38,i=>`<path d="M${(i*61%200)/2+.4} ${i*37%46}v${14+i*13%34}"/>`)}</svg>`}),
    ({result})=>{
      const pair=pairOf(result,/예비량 유지/);
      return {lay:'right',title:say('100일 가뭄','몇 명까지 버틸까'),
        art:'<b class="kv-unit">예비량 유지 일수</b>'+duel({...pair,label:''})};
    },
    ()=>{
      const title=say('빗물은 탱크','크기만큼만 남는다');
      return {lay:'left',title,art:`<i class="kv-sea"></i>${dup(title)}`};
    },
  ]},
  'archipanel-studio':{pick:1,draw:[
    ()=>({lay:'right',title:`<span class="kv-a3">A3</span> ${say('한 장에','도면을 앉히다')}`,
      art:`<div class="kv-sheets"><i><b>420 × 297 mm</b></i><i></i><i></i></div>`}),
    ({result})=>{
      const {original,target,board:sheet}=globalThis.panelLab;
      const fixed=original.filter(el=>el!==original[target]&&el.visible&&el.type!=='group'&&el.boardId===original[target].boardId);
      const rect=({xMm,yMm,widthMm,heightMm,type},role='')=>
        `<rect class="${role||type}" x="${xMm}" y="${yMm}" width="${widthMm}" height="${Math.max(heightMm,2)}"/>`;
      const moved=col=>rect({...original[target],xMm:firstNumber(result.trace[1][col]),yMm:firstNumber(result.trace[2][col])},col===1?'is-before':'is-after');
      return {lay:'left',title:say('겹침은 없게','이동은 적게'),
        art:`<svg class="kv-nest" viewBox="0 0 ${sheet.widthMm} ${sheet.heightMm}">${fixed.map(el=>rect(el)).join('')}${moved(2)}${moved(1)}</svg>`};
    },
    ()=>({lay:'under',title:say('A3 한 장에','도면을 앉히다'),
      art:`<div class="kv-frame">${times(4,()=>'<i></i>')}</div>`}),
  ]},
  'architectural-line-lock':{pick:2,draw:[
    ()=>{
      const title=say('색이 번져도','선은 그 자리에');
      return {lay:'right',title,art:`${dup(title)}<i class="kv-datum"></i>`};
    },
    ()=>({lay:'under',title:say('색이 번져도','선은 그 자리에'),
      art:em(960,60,times(40,i=>`<path class="is-before" d="M${i*12} ${24+(i*7%5-2)*6}h12v12h-12z"/>`)+'<path class="is-after" d="M480 24h480v12h-480z"/>')}),
    ()=>{
      const plan='<svg viewBox="0 0 420 240" fill="none"><path d="M12 12h396v216H250m-60 0H12V12M170 12v96m0 50v70M170 128h110m50 0h78"/></svg>';
      return {lay:'left',title:say('색이 번져도','선은 그 자리에'),art:`<div class="kv-trace is-before">${plan}</div><div class="kv-trace is-after">${plan}</div>`};
    },
  ]},
  'greenmiles-mvp':{pick:0,draw:[
    ()=>{
      const road='M-900 129H700a65.5 65.5 0 0 1 0 131H640';
      return {lay:'right',title:say('짐이 지나간 길마다','탄소가 남는다'),
        art:em(800,276,`<path class="kv-road" d="${road}"/><path class="kv-lane" d="${road}"/>
          ${times(17,i=>`<circle class="kv-carbon" cx="${600-i*33}" cy="260" r="${(8.5-i*.36).toFixed(2)}"/>`)}`)};
    },
    ({result})=>({lay:'left',title:say('짐이 지나간 길마다','탄소가 남는다'),art:duel(pairOf(result,/배출|CO/i)||pairOf(result))}),
    ()=>({lay:'under',art:'<i class="kv-rail-line"></i>',
      title:['짐이','지나간','길마다','탄소가','남는다'].map(t=>`<span class="kv-box">${t}</span>`).join(' ')}),
  ]},
  'modu-brain':{pick:0,draw:[
    ({result})=>{
      const rows=testimony(result), n=rows.length;
      const thread=(row,i)=>{
        const from=58+(i-(n-1)/2)*7, to=(224*(i+.5)/n).toFixed(1);
        return `<path class="${row.side}" d="M338 ${from}H600C650 ${from} 636 ${to} 690 ${to}"/>`;
      };
      return {lay:'right',
        title:'<span class="ln"><mark>결정</mark>에서</span> <span class="ln"><mark>발언</mark>까지 되짚다</span>',
        art:`${em(690,224,rows.map(thread).join(''))}<div class="kv-names">${rows.map(r=>`<span class="${r.side}"><b>${esc(r.speaker)}</b><em>${esc(r.verdict)}</em></span>`).join('')}</div>`};
    },
    ()=>({lay:'left',title:say('결정에서','발언까지 되짚다'),art:'<i class="kv-quote"></i><i class="kv-quote"></i>'}),
    ({result})=>{
      const rows=testimony(result).filter(r=>r.range), end=Math.max(1,...rows.map(r=>r.range[1]));
      return {lay:'under',title:say('결정에서','발언까지 되짚다'),
        art:`<div class="kv-script">${rows.map(({speaker,side,range:[from,to]})=>`<div><b>${esc(speaker)}</b><span><i class="${side}" style="left:${100*from/end}%;width:${100*(to-from)/end}%"></i></span></div>`).join('')}</div>`};
    },
  ]},
};

function compositionOf(slug) {
  const asked=new URLSearchParams(location.search).get('art');
  return /^[012]$/.test(asked)?Number(asked):visuals[slug].pick;
}

// Equal spacing denotes categorical test cases, not a linear axis in millimetres.
function threshold(index) {
  const dg=globalThis.DatumGuard;
  const items=[0,.5,.9999,1,1.0001,10,300].map(gap=>{
    const r=dg.inspectDxf(dg.makeDxf(gap,dg.defaults.offset));
    return {gap,total:r.rooms.reduce((n,s)=>n+(s.area??0),0),closed:r.closed};
  });
  const max=Math.max(...items.map(c=>c.total));
  const active=gapCases[index];
  return `<section class="threshold">
    <div class="threshold-top"><h3>틈 크기별 산정 면적</h3><small>${dg.tolerance} mm 이하만 연결 · 시험값별 비교</small></div>
    <ol>${items.map(c=>`<li class="${c.closed?'whole':'partial'} ${c.gap===active?'marked':''}">
       <div><i style="height:${100*c.total/max}%"></i><b style="bottom:calc(${100*c.total/max}% + 4px)">${c.total}㎡</b></div><span>${c.gap}</span>
    </li>`).join('')}</ol><div class="axis-note">외벽 틈 (mm)</div></section>`;
}

const actions={
  datumguard:'DXF 틈 조절',
  'context-bim':'원본 후보 검토',
  hillu:'예시 월 요금 예측',
  'water-battery':'2,500명 기준 조절',
  'archipanel-studio':'조정안 직접 배치',
  'architectural-line-lock':'보호 범위 조절',
  'greenmiles-mvp':'별도 영수증 실험',
  'modu-brain':'원본 회의록 실험',
};

const CP_PLOTS = {
  'datumguard': { title: '실별 면적 산정 합계', metric: '산정 합계' },
  'context-bim': { title: '창 후보 합집합의 입면 점유율', metric: '입면 점유율', names: ['비교안', '검토안'] },
  'hillu': { title: '모의요금 평균 절대오차', metric: '평균 절대오차', scope: report => report.trace?.[1]?.[0] },
  'water-battery': { title: '예비량 유지일', metric: '예비량 유지', names: ['계획 인원', '예비량 유지 한도'] },
  'archipanel-studio': { title: '요소 최소 간격', metric: '최소 간격' },
  'architectural-line-lock': { title: '원본 선 손실', metric: '원본 선 손실', names: ['일부 보호', '전체 보호'] },
  'greenmiles-mvp': { title: '운송 CO₂ 배출량', metric: '운송 CO₂', names: ['전 구간 트럭', '중간 구간 연계'] },
  'modu-brain': { title: '인용·충돌 검사 결과', stack: ['검사 통과', '재검토'] }
};

// 표시 문자열은 원본을 유지하고, 위치 계산용 숫자와 단위만 분리한다.
function cpRead(panel, name) {
  const hit = (panel.metrics || []).find(metric => metric[0] === name);
  const text = hit ? String(hit[1]).trim().replace(/^-(?=\s*\d)/, '−') : '값 없음';
  const match = text.match(/^([−+]?)\s*(\d[\d,]*(?:\.\d+)?)\s*(.*)$/);
  if (!match) return { text, value: null, unit: '' };
  const size = Number(match[2].replace(/,/g, ''));
  return { text, value: match[1] === '−' && size !== 0 ? -size : size, unit: match[3].trim() };
}

// 0을 항상 포함하는 선형 축. 세 조건의 모든 값이 같은 축을 쓴다.
function cpScale(values) {
  const known = values.filter(value => value !== null);
  const low = Math.min(0, ...known);
  let high = Math.max(0, ...known);
  if (high === low) high = low + 5;
  const raw = (high - low) / 5;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = base * [1, 2, 5, 10].find(n => n * base >= raw * (1 - 1e-9));
  const from = Math.floor(low / step + 1e-9);
  const to = Math.ceil(high / step - 1e-9);
  const ticks = [];
  for (let n = from; n <= to; n += 1) ticks.push(Number((n * step).toFixed(6)));
  const min = ticks[0];
  const span = ticks[ticks.length - 1] - min;
  return { ticks, at: value => (value - min) / span * 100 };
}

function cpNumber(value) {
  const digits = Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 6 });
  return (value < 0 ? '−' : '') + digits;
}

function cpPercent(value) {
  return value.toFixed(3) + '%';
}

function cpTicks(scale, labelled) {
  return scale.ticks.map(value => {
    const left = cpPercent(scale.at(value));
    const zero = value === 0 ? ' cp-zero' : '';
    const label = labelled
      ? `<span class="cp-label${zero}" style="left:${left}">${cpNumber(value)}</span>`
      : '';
    return `<span class="cp-tick${zero}" style="left:${left}"></span>${label}`;
  }).join('');
}

function cpPair(scale, first, second) {
  const tie = first.value !== null && first.value === second.value;
  const tieClass = tie ? ' cp-tie' : '';
  let html = '';
  if (first.value !== null && second.value !== null && !tie) {
    const a = scale.at(first.value);
    const b = scale.at(second.value);
    html += `<span class="cp-link" style="left:${cpPercent(Math.min(a, b))};width:${cpPercent(Math.abs(a - b))}"></span>`;
  }
  if (first.value !== null) {
    html += `<span class="cp-mark cp-sq${tieClass}" style="left:${cpPercent(scale.at(first.value))}"></span>`;
  }
  if (second.value !== null) {
    html += `<span class="cp-mark cp-dot${tieClass}" style="left:${cpPercent(scale.at(second.value))}"></span>`;
  }
  return html;
}

function cpStack(scale, first, second) {
  const a = first.value || 0;
  const b = second.value || 0;
  const segment = (start, size, shape) => size > 0
    ? `<span class="cp-seg ${shape}" style="left:${cpPercent(scale.at(start))};width:${cpPercent(scale.at(start + size) - scale.at(start))}"></span>`
    : '';
  return segment(0, a, 'cp-full') + segment(a, b, 'cp-void');
}

function comparisonPlot(item, spec, k, interactive = false) {
  const plot = CP_PLOTS[item.slug];
  if (!plot) return '';

  const current = Number(k);
  const stacked = Boolean(plot.stack);
  const shapes = stacked ? ['cp-full', 'cp-void'] : ['cp-sq', 'cp-dot'];
  const rows = spec.choices.map((choice, i) => {
    const report = plateReport(spec,i);
    const pair = stacked
      ? plot.stack.map(name => cpRead(report.right, name))
      : [cpRead(report.left, plot.metric), cpRead(report.right, plot.metric)];
    return { choice, report, pair };
  });

  // 패널명이 세 조건에서 같으면 열 제목으로, 다르면 각 행에 원문을 표시한다.
  const series = [0, 1].map(s => {
    if (stacked) return { head: plot.stack[s], subs: rows.map(() => '') };
    const labels = rows.map(row => row.report[s === 0 ? 'left' : 'right'].label);
    const same = labels.every(label => label === labels[0]);
    return {
      head: same ? labels[0] : (plot.names?.[s] || (s === 0 ? '왼쪽 그림' : '오른쪽 그림')),
      subs: labels.map(label => same ? '' : label)
    };
  });

  const scale = cpScale(stacked
    ? rows.map(row => (row.pair[0].value || 0) + (row.pair[1].value || 0))
    : rows.flatMap(row => row.pair.map(entry => entry.value)));
  const unit = rows.flatMap(row => row.pair).find(entry => entry.unit)?.unit || '';
  const title = plot.title + (unit ? ` (${unit})` : '');

  const before = stacked
    ? rows.map(({ report }) => `${report.left.label} · ${report.left.metrics.map(metric => metric.join(' ')).join(' · ')}`)
    : [];
  const sameBefore = before.every(text => text === before[0]);
  const hasTie = !stacked && rows.some(({ pair }) => pair[0].value !== null && pair[0].value === pair[1].value);

  const key = s => `<span class="cp-key ${shapes[s]}" aria-hidden="true"></span>`;
  const side = s => s === 0 ? 'cp-a' : 'cp-b';
  const sub = text => text ? `<span class="cp-sub">${esc(text)}</span>` : '';
  const headCell = s => `<div class="cp-val ${side(s)}" role="columnheader"><span class="cp-series">${key(s)}<span>${esc(series[s].head)}</span></span></div>`;
  const valueCell = (row, i, s) => `<div class="cp-val ${side(s)}" role="cell"><span class="cp-num">${key(s)}<span>${esc(row.pair[s].text)}</span></span>${sub(series[s].subs[i])}</div>`;

  const body = rows.map((row, i) => {
    const selected = i === current;
    const detail = plot.scope ? plot.scope(row.report) : (stacked && !sameBefore ? `검사 전 · ${before[i]}` : '');
    const marks = stacked ? cpStack(scale, ...row.pair) : cpPair(scale, ...row.pair);
    const label = `<span class="cp-no">${i + 1}</span> ${esc(row.choice)}`;
    const choice = interactive
      ? `<button type="button" class="cp-choice" data-plot="${i}" aria-pressed="${selected}">${label}</button>`
      : `<span class="cp-choice">${label}</span>`;
    return `<div class="cp-row${selected ? ' cp-on' : ''}" role="row"${selected ? ' aria-current="true"' : ''}>
      <div class="cp-name" role="rowheader">${choice}${sub(detail)}</div>
      ${valueCell(row, i, 0)}
      <div class="cp-plot" aria-hidden="true"><div class="cp-track">${cpTicks(scale, false)}${marks}</div></div>
      ${valueCell(row, i, 1)}
    </div>`;
  }).join('');

  const notes = [
    hasTie ? '네모 안에 점이 있으면 두 값이 같습니다.' : '',
    stacked && sameBefore && before.length ? `검사 전 · ${before[0]}` : ''
  ].filter(Boolean).map(text => `<p class="cp-note">${esc(text)}</p>`).join('');

  return `<figure class="cp-figure">
    <figcaption class="cp-cap"><span class="cp-title">그림 2 · ${esc(title)}</span><span class="cp-now">${interactive ? '조건명으로 선택' : `선택 조건 ${current + 1}`}</span></figcaption>
    <div class="cp-table" role="table" aria-label="${esc(title)}">
      <div class="cp-row cp-head" role="row"><div class="cp-name" role="columnheader">조건</div>${headCell(0)}${headCell(1)}</div>
      ${body}
      <div class="cp-row cp-axis" aria-hidden="true"><div class="cp-plot"><div class="cp-track">${cpTicks(scale, true)}</div><div class="cp-unit">${unit ? `단위 ${esc(unit)} · ` : ''}세 조건 공통 축</div></div></div>
    </div>
    ${notes}
  </figure>`;
}

const downIcon='<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M8 2v9M4 7.5 8 11.5l4-4M3 14h10"/></svg>';

const plateUnits={
  datumguard:['개 · ㎡','mm · 개 · ㎡'],
  'context-bim':['건 · %','% · px²'],
  hillu:['원','개월 · 원'],
  'water-battery':['일 · ㎥','명 · ㎥ · 일'],
  'archipanel-studio':['mm','mm'],
  'architectural-line-lock':['px · 곳','px'],
  'greenmiles-mvp':['g CO₂ · P','km · g CO₂'],
  'modu-brain':['건','자'],
};

function unitNote(slug,idx) {
  return `<span class="pl-unit">단위 ${plateUnits[slug][idx]}</span>`;
}

// Results are deterministic for the three comparison inputs. Standalone editors use their own engines.
const plateCache = new WeakMap();
function plateReport(spec,i) {
  if (!plateCache.has(spec)) plateCache.set(spec,[]);
  const rows=plateCache.get(spec);
  return rows[i] ??= spec.run(i);
}

function plateCaption(mark,text,unit) {
  return `<figcaption class="pl-cap"><span><b>${mark}</b> ${esc(text)}</span>${unit}</figcaption>`;
}

// comparison()의 01, 02 표기를 조건 번호와 구분되도록 A, B로 바꾼다. 도해와 측정값은 그대로다.
function plateSide(panel,i) {
  return comparison(panel,i).replace(`<span>0${i}</span>`,`<span>${'AB'[i-1]}</span>`);
}

// 같은 실험에서 조건만 바꿀 때 펼쳐 둔 표제 그래픽을 유지한다.
function graphicOpen(slug) {
  const details=globalThis.document?.querySelector?.(`.atlas-stage[data-slug="${slug}"] .pl-graphic`);
  return Boolean(details?.open);
}

function board(item,spec,k,researchLink=() => "") {
  const result=plateReport(spec,k);
  const {left,right,finding,delta,trace}=result;
  const {slug,name,number,tag}=item;
  const primary=slug==='datumguard';
  const prev=studies[Number(number)-2], next=studies[Number(number)];
  const art=compositionOf(slug);
  const kv=visuals[slug].draw[art]({result,spec,k});
  return `<div class="pl-sheet">
    <div class="pl-head">
      <div class="pl-id">
        <p class="pl-no"><b>E${number}</b> ${esc(name)} <span>${esc(tag)}</span></p>
        <h2>${esc(spec.title)}</h2>
        <p class="pl-scope">${esc(spec.scope)}</p>
      </div>
      <div class="pl-tools">
        <p class="pl-now"><span>선택 조건</span> <b>${k+1}</b> <span>/ ${spec.choices.length}</span></p>
        <a href="labs/${slug}/index.html?study=${k+1}" data-demo="top-${slug}">직접 실험 ${ext}</a>
      </div>
    </div>
    <div role="group" aria-label="비교할 조건" class="sheet-options pl-options">
      ${spec.choices.map((c,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===k}"><span aria-hidden="true">${i+1}</span> ${esc(c)}</button>`).join('')}
    </div>
    <details class="pl-graphic"${graphicOpen(slug)?' open':''}><summary>표제 그래픽</summary>
      <div class="pl-graphic-body">
        <div class="kv kv-${slug}" data-art="${art}" data-lay="${kv.lay}"${kv.vars?` style="${kv.vars}"`:''}>
          <div class="kv-board"><div class="kv-art" aria-hidden="true">${kv.art}</div><div class="kv-title">${kv.title}</div></div>
        </div>
      </div>
    </details>
    <figure class="pl-plate">
      <div class="study-pair">${plateSide(left,1)}${plateSide(right,2)}</div>
      ${plateCaption('그림 1',`${spec.choices[k]} · A·B 비교`,unitNote(slug,0))}
    </figure>
    <div class="pl-slot">${comparisonPlot(item,spec,k,true)}</div>
    <div class="pl-result">
      <div class="study-finding"><p>${esc(finding)}</p><strong>${esc(delta)}</strong></div>
      <figure class="pl-table">
        ${plateCaption('표 1',`조건 ${k+1}의 계산 결과`,unitNote(slug,1))}
        ${traceTable(trace)}
      </figure>
    </div>
    ${primary?`<figure class="pl-plate pl-steps">${threshold(k)}
      ${plateCaption('그림 3','외벽 틈 시험값별 산정 면적. 채운 막대는 연결된 경우, 빈 막대는 열린 경우입니다. 파란색이 선택한 조건입니다. 가로 간격은 실측 비례가 아닙니다.','<span class="pl-unit">단위 세로 ㎡ · 가로 mm</span>')}
    </figure>`:''}
    <dl class="pl-basis">
      <div><dt>검증 방법</dt><dd>${esc(spec.method)}</dd></div>
      <div><dt>유의점</dt><dd>${esc(spec.limit)}</dd></div>
    </dl>
    <div class="study-links"><a class="direct" href="labs/${slug}/index.html?study=${k+1}" data-demo="run-${slug}">${actions[slug]} ${ext}</a>
      ${researchLink(slug)}
      ${link('https://github.com/tjwnsdhfz/tjwnsdhfz.github.io/blob/main/public/labs/'+slug+'/study.js','비교 코드')}
      ${link('https://github.com/tjwnsdhfz/'+slug,'GitHub')}
      <span class="pl-files"><a href="labs/data/${slug}.csv" download>세 조건 CSV ${downIcon}</a>
        <a href="labs/plates.pdf" download>도판집 PDF · 8쪽 ${downIcon}</a></span></div>
    <details class="study-notes"><summary>사용 상황 · 참고 사례 ${spec.refs.length}건</summary>
      <dl><div><dt>사용 상황</dt><dd>${esc(spec.need)}</dd></div>
      <div><dt>참고 사례</dt><dd>${spec.refs.map(r=>`<p>${link(r.url,r.name)} <span>${esc(r.use)}</span></p>`).join('')}</dd></div></dl>
    </details>
    <nav class="pl-turn" aria-label="도판 이동">
      ${prev?`<a href="#labs/${prev.slug}">← E${prev.number}　${esc(prev.label)}</a>`:''}
      ${next?`<a href="#labs/${next.slug}" rel="next">E${next.number}　${esc(next.label)} →</a>`:''}
    </nav>
  </div>`;
}

export function bindGallery(root,researchLink) {
  const atlas=root.querySelector('.atlas');
  const stage=atlas.querySelector('.atlas-stage');
  const filters=[...atlas.querySelectorAll('[data-filter]')];
  const items=[...atlas.querySelectorAll('[data-slug]')];
  const expand=atlas.querySelector('.atlas-expand');
  const [ ,requested,scenario]=location.hash.split('/');
  let chosen=studies.find(v=>v.slug===requested)||studies[0];
  let group=history.state?.labFilter;
  if (group!==chosen.group) group='all';
  let revision=0, activeCase=0;
  const allowed=v=>group==='all'||group===v.group;
  function disclosure(open) {
    atlas.classList.toggle('expanded',open);
    expand.setAttribute('aria-expanded',String(open));
    expand.firstChild.textContent=open?'목록 닫기 ':'목록 보기 ';
  }
  function updateNav(){
    items.forEach((el,i)=>{
      el.hidden=!allowed(studies[i]);
      if (studies[i]===chosen) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    });
    for(const el of filters) el.setAttribute('aria-pressed',String(el.dataset.filter===group));
  }
  async function show(item,idx,update=true,focus=false) {
    chosen=item;
    const seq=++revision;
    updateNav();
    const n=Number.isInteger(idx)&&idx>=0&&idx<3?idx:0;
    activeCase=n;
    if (update) history.replaceState({...history.state,labFilter:group},'',`#labs/${item.slug}${n?'/'+(n+1):''}`);
    document.title=item.label+' · 기술 실험 — 김서준';
    stage.setAttribute('aria-busy','true');
    if (!globalThis.LabStudies?.[item.slug]) stage.innerHTML=`<div class="sheet-loading">${item.name} · 비교 자료를 읽고 있습니다.</div>`;
    try {
      for (const src of item.sources) {
        await loadSource(src);
        if (seq!==revision || !atlas.isConnected) return;
      }
      const wasOpen=stage.querySelector('.study-notes')?.open && stage.dataset.slug===item.slug;
      const markup=board(item,globalThis.LabStudies[item.slug],n,researchLink);
      // The headline enters once per study. A new condition only replays the changed form.
      stage.dataset.enter=stage.dataset.slug===item.slug?'choice':'study';
      stage.innerHTML=markup;
      stage.dataset.slug=item.slug;
      if(wasOpen) stage.querySelector('.study-notes').open=true;
      if(focus) stage.querySelector(`[data-choice="${n}"]`).focus({preventScroll:true});
    } catch(error) {
      if(seq!==revision || !atlas.isConnected)return;
      console.error(error);
      stage.innerHTML=`<div class="sheet-loading">${item.name} 비교 자료를 열지 못했습니다. <button type="button" data-retry>다시 시도</button> <a href="labs/${item.slug}/index.html">원본 실험 열기</a></div>`;
    } finally {
      if(seq===revision) stage.removeAttribute('aria-busy');
    }
  }
  atlas.onclick=e=>{
    const el=e.target.closest('a,button');
    if(!el||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const {filter,slug,choice,retry,plot}=el.dataset;
    if(el===expand) disclosure(!atlas.classList.contains('expanded'));
    if(filter){
      group=filter;
      if(!allowed(chosen)) show(studies.find(allowed),0);
      else {updateNav();history.replaceState({...history.state,labFilter:group},'');}
    }
    if(slug){
      e.preventDefault();
      if(atlas.classList.contains('expanded')) expand.focus({preventScroll:true});
      disclosure(false);
      show(studies.find(t=>t.slug===slug),0);
      if(atlas.getBoundingClientRect().top<0)atlas.scrollIntoView({block:'start'});
    }
    if(plot!==undefined){
      const top=el.getBoundingClientRect().top;
      const active=chosen;
      show(chosen,Number(plot)).then(()=>{
        if(active!==chosen || !atlas.isConnected) return;
        const next=stage.querySelector(`[data-plot="${plot}"]`);
        if(!next)return;
        next.focus({preventScroll:true});
        window.scrollBy({top:next.getBoundingClientRect().top-top,behavior:'instant'});
      });
    }
    if(choice!==undefined)show(chosen,Number(choice),true,true);
    if(retry!==undefined)show(chosen,activeCase);
  };
  atlas.onkeydown=e=>{
    if (e.key==='Escape' && atlas.classList.contains('expanded')){disclosure(false);expand.focus();return;}
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const controls=filters.includes(e.target)?filters:items.filter(a=>!a.hidden);
    const idx=controls.indexOf(e.target);
    if(idx===-1)return;
    const last=controls.length-1;
    const next={ArrowLeft:idx===0?last:idx-1,ArrowRight:idx===last?0:idx+1,Home:0,End:last}[e.key];
    if(!Number.isInteger(next))return;
    e.preventDefault();controls[next].focus();controls[next].click();
  };
  show(chosen,Number(scenario)-1,false);
}
