(() => {
 const $=id=>document.getElementById(id), model=window.FactoryOps, boxes={...DG_BOXES,...DG_PROBES};
 const fmt=n=>n.toLocaleString('ko-KR'),sign=n=>n>0?'+'+fmt(n):fmt(n);
 const vals=(a,b,by)=>Array.from({length:Math.round((b-a)/by)+1},(_,i)=>a+i*by);
 const sets={base:{},fast:{rate:55},early:{layout:'early'},packing:{pack:30,window:32},extra:{extra:8},price:{window:32,unpriced:-50000}};
 const groups={
 mainControls:[['rate','개구부 ㎡/일',vals(40,60,1),n=>(n/100).toFixed(2)],['window','정지 한도 h',vals(12,80,4)],['layout','작업 방식',Object.keys(model.layouts),k=>model.layouts[k]],['ins','보온 mm',[0,25,50]]],
 taskControls:[['extra','배관 추가 h',[0,4,8,12,16,24]],['weld','용접 개소',[2,4]]],
 priceControls:[['rateShock','강관 설치 단가',[-20,-10,0,10,20],n=>sign(n)+'%'],['wire','4C 전선 ㎟',[6,16]],['loss','정지 부담 원/h',[0,50000,100000,500000,1000000]],['unpriced','별도 견적 차이 원',[-1000000,-100000,-50000,-1473,0,50000,100000,1000000],sign]],
 shippingControls:[['pack','포장 편측 mm',vals(0,60,5)],['yaw','진입 각도 °',[0,1,2,3,5,10]],['rise','높이 증가 mm',[0,100,300,500,800,900]],['service','정비 폭 mm',[900,1000,1025,1050,1100,1200]]]
 };
 const controls=Object.values(groups).flat();
 for(const [where,list] of Object.entries(groups)){
  $(where).innerHTML=list.map(([k,title,opts,display=fmt])=>`<label>${title}<select id="${k}">${opts.map(v=>`<option value="${v}">${display(v)}</option>`).join('')}</select></label>`).join('');
 }
 const matrix=(cols,rows)=>'<table><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const pick=()=>Object.fromEntries(controls.map(([k])=>[k,k==='layout'?$(k).value:Number($(k).value)]));
 const calc=change=>model.compare(boxes,{...pick(),...change});
 const mark=n=>'<span class="'+(n<0?'bad':n===0?'edge':'')+'">'+sign(n)+'</span>';
 const reason=x=>x.reason.length?x.reason.join(' · '):x.margin===0?'입력 기준 경계 · 추가 여유 없음':'입력 기준 충족';
 const task=x=>x.early?'개구부를 정지 전에 마치고 배관과 전기팀만 병행합니다. 정지시간이 짧아져도 전체 작업은 길어질 수 있습니다.':x.single?'한 구역을 순서대로 사용하므로 세 팀의 작업시간을 합산합니다.':'세 팀이 독립된 구역에서 동시에 시작합니다. 가장 오래 걸린 팀이 정지 중 작업시간을 결정합니다.';
 function update(){
  const {p,a,b,lead,diff,delta,exposure}=calc(),both=[a,b],ok=both.filter(x=>!x.reason.length);
  const head=lead==='재검토'?'두 안 모두 재검토':lead==='동률'?'두 안의 비교액이 같습니다':lead+' 우선 검토';
  const why=ok.length===2?'두 안이 입력 기준을 충족해 부분 소계와 가정한 추가 부담을 비교했습니다.':ok.length===1?'공간과 정지 한도를 함께 충족한 안은 하나입니다.':'반입 조건이나 정지 계획을 다시 협의해야 합니다.';
  $('answer').innerHTML='<h2>'+head+'</h2><p>'+why+'</p>';
  const large=Math.max(p.window,a.stop,b.stop);
  $('summary').innerHTML=both.map(x=>`<div class="stoprow ${x.reason.length?'reject':''}"><div class="number"><b>${x.key}</b><strong>${x.stop}<small> h 정지</small></strong><span>한도 ${Math.abs(x.slack)} h ${x.slack<0?'초과':'남음'}</span></div><div class="track"><div style="width:${100*x.stop/large}%"></div><i style="left:${100*p.window/large}%"></i></div><span>${reason(x)}</span></div>`).join('');
  $('why').innerHTML='세로선은 정지 한도 '+p.window+'시간입니다. 아래 표는 선택한 조건에서 다시 계산됩니다.';
  document.querySelectorAll('[data-p]').forEach(e=>e.setAttribute('aria-pressed',String(Object.entries({...model.base,...sets[e.dataset.p]}).every(([k,v])=>p[k]===v))));
  const longest=Math.max(a.total,b.total);
  $('gantt').innerHTML=both.map(x=>`<div class="scheduleline"><b>${x.key}　전체 ${x.total} h · 정지 ${x.stop} h</b><div>${[8+(x.early?x.gate:0),2,x.work,2,8].map((n,i)=>`<span class="s${i}" style="width:${100*n/longest}%" title="${n}시간">${n>=8?n:''}</span>`).join('')}</div></div>`).join('');
  $('hours').innerHTML=matrix(['소요 시간 h','T25','T50'],[['개구부',a.gate,b.gate],['배관',a.plumbing,b.plumbing],['전기',a.electric,b.electric],['정지 중 시공',a.work,b.work],['준비 + 재가동','2 + 2','2 + 2'],['정지 합계',a.stop,b.stop]]);
  $('modeNote').textContent=task(a);
  const sweep=vals(40,60,1).map(rate=>calc({rate}));
  $('curve').innerHTML=[['생산성',...sweep.map(r=>(r.p.rate/100).toFixed(2))],['T25 정지 h',...sweep.map(r=>r.a.stop)],['T50 정지 h',...sweep.map(r=>r.b.stop)]].map((line,i)=>'<div>'+line.map((v,j)=>j?'<span class="'+(i&&v>p.window?'over ':'')+(p.rate===sweep[j-1].p.rate?'here':'')+'">'+v+'</span>':'<b>'+v+'</b>').join('')+'</div>').join('');
  const gap=sweep.filter(r=>r.b.stop>r.a.stop);
  $('switch').textContent=(gap.length?'현재 다른 조건을 고정하면 '+(gap[0].p.rate/100).toFixed(2)+'~'+(gap.at(-1).p.rate/100).toFixed(2)+' ㎡/일에서만 T25의 정지시간이 '+(gap[0].b.stop-gap[0].a.stop)+'시간 짧습니다.':'현재 조건에서는 생산성을 바꿔도 두 안의 정지시간이 같습니다.')+' 0.01㎡/일 간격으로 계산했습니다. 주황색은 한도 초과입니다.';
  $('priceRows').innerHTML=matrix(['강관 단가','T25 소계 원','T50 소계 원'],[...new Set([-10,0,10,p.rateShock])].sort((x,y)=>x-y).map(n=>{let r=calc({rateShock:n});return [sign(n)+'%'+(n===p.rateShock?' ◀':''),fmt(r.a.amount),fmt(r.b.amount)]}));
  $('econ').innerHTML='<div>'+matrix(['금액 비교 원','T25','T50'],[['공개 단가 조정분',fmt(a.amount),fmt(b.amount)],['정지 부담 가정',fmt(a.exposure),fmt(b.exposure)]])+'</div><div><b>T50 − T25　'+sign(delta)+'원</b><p>부분 소계 차이 '+sign(diff)+'원 ＋ 정지 부담 차이 '+sign(exposure)+'원 ＋ 별도 견적 차이 '+sign(p.unpriced)+'원</p><p>두 안이 공간과 정지 한도를 충족할 때만 금액으로 비교합니다. 별도 견적 차이가 '+sign(-diff-exposure)+'원이면 동률입니다.</p></div>';
  $('gaps').innerHTML=matrix(['추가 여유 mm','T25','T50'],Object.keys(a.checks).map(k=>[k,mark(a.checks[k]),mark(b.checks[k])]));
  const scale=.066;
  $('gate').innerHTML='<svg viewBox="0 0 430 385" role="img" aria-label="포장 장비의 평면과 투영폭 '+a.envelope+'밀리미터"><defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 22V0H22" stroke="#dce2dd" fill="none"/></pattern></defs><rect width="430" height="385" fill="url(#grid)"/>'+
  `<g transform="translate(215 180) rotate(${p.yaw})"><rect x="${-(1500+p.pack)*scale}" y="${-(2200+p.pack)*scale}" width="${(3000+2*p.pack)*scale}" height="${(4400+2*p.pack)*scale}" fill="#ce4c21"/><rect x="-99" y="-145.2" width="198" height="290.4" fill="#1c5755"/><text x="0" y="-5" text-anchor="middle" fill="white" font-size="21">M-01</text><text x="0" y="20" text-anchor="middle" fill="white">3,000 × 4,400</text></g>
  <path d="M${215-a.envelope*scale/2} 22V351H${215+a.envelope*scale/2}V22" stroke="#c74216" stroke-dasharray="5 4" fill="none" stroke-width="1.6"/>
  <text x="215" y="375" font-size="17" text-anchor="middle">투영폭　${fmt(a.envelope)} mm</text></svg>`;
 }
 function reset(which){const p={...model.base,...sets[which]};controls.forEach(([k])=>$(k).value=p[k]);update()}
 controls.forEach(([k])=>$(k).onchange=update);
 $('presets').onclick=e=>{if(e.target.dataset.p)reset(e.target.dataset.p)};
 $('clearAll').onclick=()=>reset('base');$('report').onclick=()=>window.print();
 $('download').onclick=()=>{
  const {a,p,lead,delta}=calc();
  const rows=[['가상 설계 비교','입력값'],...controls.map(([k,t])=>[t,k==='layout'?model.layouts[p[k]]:k==='rate'?p[k]/100:p[k]]),['입력 조건 판정',lead],['T50−T25 가정 차액 원',delta],['실제 견적·작업승인 미확정',''],[],['생산성 ㎡/일','안','변경분 소계 원','정지 h','전체 h','한도 잔여 h','정지 부담 원','투영폭 mm',...Object.keys(a.checks).map(k=>k+' 잔여 mm'),'판정','우선안','차액 원']];
  for(const rate of vals(40,60,1)){const r=calc({rate});for(const x of [r.a,r.b])rows.push([rate/100,x.key,x.amount,x.stop,x.total,x.slack,x.exposure,x.envelope,...Object.values(x.checks),reason(x),r.lead,r.delta])}
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+v+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download='DatumGuard-operations.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2500)
 };
 function scene(k){
  const beam=k==='beam'||k==='round';
  const notes=beam?['B-02　#137902　 /　 P-02　#137307','보 하단 4,500 − 관 상단 4,550 = −50 mm','보 하단 4,500 − 관 상단 4,350 = 150 mm','관 중심을 4,400에서 4,200 mm로 낮췄습니다. T25에서 보온 25 mm와 요구 이격 100 mm를 빼면 25 mm가 남습니다.']:['M-03　#137277　 /　 CP-03　#137291','정비 폭 600 mm　·　반대편 1,500 mm','정비 폭 1,025 mm　·　반대편 1,075 mm','제어반 왼쪽 끝을 15,400에서 15,825 mm로 옮겼습니다. 설비 끝 14,800 mm를 기준으로 정비 폭이 425 mm 넓어집니다.'];
  $('replay').innerHTML='<p>'+notes[0]+'</p><div class="viewsPair">'+['R00','T25'].map((s,i)=>`<figure><a href="rv-${s}-${k}.png" class="photo ${k}"><img src="rv-${s}-${k}.png" alt="${s} ${notes[i+1]}"></a><figcaption><b>${s}　${i?'변경 후':'변경 전'}</b>${notes[i+1]}</figcaption></figure>`).join('')+'</div><p>'+notes[3]+'</p>';
  document.querySelectorAll('[data-view]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.view===k)));
 }
 $('viewChoices').onclick=e=>{if(e.target.dataset.view)scene(e.target.dataset.view)};
 scene('beam');reset('base');
})();
