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

// Equal spacing denotes categorical test cases, not a linear axis in millimetres.
function threshold(index) {
  const dg=globalThis.DatumGuard;
  const items=[0,.5,.9999,1,1.0001,10,300].map(gap=>{
    const r=dg.inspectDxf(dg.makeDxf(gap,dg.defaults.offset));
    return {gap,total:r.rooms.reduce((n,s)=>n+(s.area??0),0),closed:r.closed};
  });
  const max=Math.max(...items.map(c=>c.total));
  const active=[300,1,1.0001][index];
  return `<section class="threshold">
    <div class="threshold-top"><h3>틈 크기별 산정 면적</h3><small>${dg.tolerance} mm 이하만 연결 · 시험값별 비교</small></div>
    <ol>${items.map(c=>`<li class="${c.closed?'whole':'partial'} ${c.gap===active?'marked':''}">
       <div><i style="height:${100*c.total/max}%"></i><b style="bottom:calc(${100*c.total/max}% + 4px)">${c.total}㎡</b></div><span>${c.gap}</span>
    </li>`).join('')}</ol><div class="axis-note">외벽 틈 (mm)</div></section>`;
}

function board(item,spec,k) {
  const result=spec.run(k);
  const {left,right,finding,delta,trace}=result;
  const {slug,name,number,tag}=item;
  const primary=slug==='datumguard';
  return `<div class="sheet-head">
      <div>${name} <span>/</span> ${tag}</div>
      <div>${esc(spec.scope)}<span>/</span>${number} · 08</div>
    </div>
    <div class="sheet-tools"><h2>${esc(spec.title)}</h2>
      <div role="group" aria-label="비교할 조건" class="sheet-options">
        ${spec.choices.map((c,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===k}">${esc(c)}</button>`).join('')}
      </div>
    </div>
    <div class="study-pair">${comparison(left,1)}${comparison(right,2)}</div>
    <div class="study-finding"><p>${esc(finding)}</p><strong>${esc(delta)}</strong></div>
    ${primary?threshold(k):''}
    <div class="study-links"><a class="direct" href="labs/${slug}/index.html" data-demo="run-${slug}">직접 조작하기 ${ext}</a>
      ${link('https://github.com/tjwnsdhfz/tjwnsdhfz.github.io/blob/main/public/labs/'+slug+'/study.js','비교 코드')}
      ${link('https://github.com/tjwnsdhfz/'+slug,'GitHub')}</div>
    ${primary?'':traceTable(trace)}
    <details class="study-notes"><summary>검증 방법과 한계 · 참고 사례 ${spec.refs.length}건</summary>
      ${primary?traceTable(trace):''}
      <dl>${[['사용 상황',spec.need],['검증 방법',spec.method],['적용 한계',spec.limit]].map(([h,b])=>`<div><dt>${h}</dt><dd>${esc(b)}</dd></div>`).join('')}
      <div><dt>참고 사례</dt><dd>${spec.refs.map(r=>`<p>${link(r.url,r.name)} <span>${esc(r.use)}</span></p>`).join('')}</dd></div></dl>
    </details>`;
}

export function bindGallery(root) {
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
      const markup=board(item,globalThis.LabStudies[item.slug],n);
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
