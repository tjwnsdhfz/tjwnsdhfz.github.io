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
        <a class="atlas-home" href="#projects">${icon('left')} 프로젝트</a>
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

function board(item,spec,k,researchLink=() => "") {
  const result=spec.run(k);
  const {left,right,finding,delta,trace}=result;
  const {slug,name,number,tag}=item;
  const primary=slug==='datumguard';
  const art=compositionOf(slug);
  const kv=visuals[slug].draw[art]({result,spec,k});
  return `<div class="kv kv-${slug}" data-art="${art}" data-lay="${kv.lay}"${kv.vars?` style="${kv.vars}"`:''}>
      <div class="sheet-head">
        <div>${name} <span>/</span> ${tag}</div>
        <div>${esc(spec.scope)}<span>/</span>${number} · 08</div>
      </div>
      <div class="sheet-tools">
        <div class="kv-board"><div class="kv-art" aria-hidden="true">${kv.art}</div><h2 class="kv-title">${kv.title}</h2></div>
        <div class="kv-rail">
          <p class="kv-topic">${esc(spec.title)}</p>
          <div role="group" aria-label="비교할 조건" class="sheet-options">
            ${spec.choices.map((c,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===k}">${esc(c)}</button>`).join('')}
          </div>
          <p class="kv-result" aria-hidden="true">${esc(delta)}</p>
        </div>
      </div>
    </div>
    <div class="study-pair">${comparison(left,1)}${comparison(right,2)}</div>
    <div class="study-finding"><p>${esc(finding)}</p><strong>${esc(delta)}</strong></div>
    ${primary?threshold(k):''}
    <div class="study-links">${researchLink(slug)}<a class="direct" href="labs/${slug}/index.html?study=${k+1}" data-demo="run-${slug}">${actions[slug]} ${ext}</a>
      ${link('https://github.com/tjwnsdhfz/tjwnsdhfz.github.io/blob/main/public/labs/'+slug+'/study.js','비교 코드')}
      ${link('https://github.com/tjwnsdhfz/'+slug,'GitHub')}</div>
    ${primary?'':traceTable(trace)}
    <details class="study-notes"><summary>검증 방법과 한계 · 참고 사례 ${spec.refs.length}건</summary>
      ${primary?traceTable(trace):''}
      <dl>${[['사용 상황',spec.need],['검증 방법',spec.method],['적용 한계',spec.limit]].map(([h,b])=>`<div><dt>${h}</dt><dd>${esc(b)}</dd></div>`).join('')}
      <div><dt>참고 사례</dt><dd>${spec.refs.map(r=>`<p>${link(r.url,r.name)} <span>${esc(r.use)}</span></p>`).join('')}</dd></div></dl>
    </details>`;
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
    const {filter,slug,choice,retry}=el.dataset;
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
