'use strict';
const $=id=>document.getElementById(id), D=window.RESULT, M=D.metrics;
const chapters=[
  '900 mm 개구부의 출입문 표기',
  '동일 좌표의 단위 선언',
  '도면 좌하단과 공유 기준점',
  '기둥 블록의 삽입 배율',
  '격자 도면의 외부 참조',
  '벽 레이어의 출력 여부'
];
const prompts=[
  '문짝과 회전호의 유무에 따라 왼쪽 방 32 m²의 산정 여부가 달라진다.',
  '치수선은 원시 좌표값이다. 02b는 미터로 선언돼 가로 길이가 12,000 m로 해석된다.',
  '평면은 두 도면의 좌하단을 맞췄다. 원점 이동은 상세도의 공통 좌표계에서 비교한다.',
  '같은 C400 블록이라도 X축 삽입 배율이 1.5이면 폭이 400 mm에서 600 mm로 늘어난다.',
  '05b가 요구하는 grid-rev.dxf는 시험을 위해 제외했다. 점선은 참조선이 있어야 할 위치다.',
  '모델 선과 출력 레이어를 전환해 비교할 수 있다. 출력 길이는 A3 PDF에서 남측 벽을 재측정한 값이다.'
];
let choice=0, mode=0, plot=false, printing=false;
const narrowPanel=window.matchMedia('(max-width: 505px), (min-width: 861px) and (max-width: 1040px)');
const narrowPlot=window.matchMedia('(max-width: 820px)');
const number=i=>String(i+1).padStart(2,'0');
const nodes=id=>Array.from($(id).children);
const bind=(id,fn)=>nodes(id).forEach((b,i)=>b.addEventListener('click',()=>fn(i)));
const mark=(id,i)=>nodes(id).forEach((b,x)=>b.setAttribute('aria-pressed',String(i===x)));
const link=(file,caption,download=false)=>'<a href="'+file+'" '+(download?'download':'target="_blank" rel="noopener"')+'>'+caption+'</a>';

function panel(r,i,narrow) {
  const name=r.file.slice(0,3);
  return '<article class="case"><div class="draw">'+DGPlate.plan(r,i,plot,$('guide').checked,narrow)+'</div>'+
    '<div class="case-title"><span class="status">'+(r.status==='PASS'?'통과':'보류')+'</span><span>'+r.reason+'</span></div>'+
    '<div class="case-links screen"><span>객체 '+r.reopen.before.count+'개</span>'+
    link('cases/'+r.file,'원본 DXF',true)+link('report/'+name+'/reopened.dxf','재저장본',true)+
    link('report/'+name+'/proof.pdf','A3 출력')+link('report/'+name+'/check.json','검사값')+'</div></article>';
}
function draw() {
  const g=D.groups[choice], pairs=D.cases.slice(2*choice,2*choice+2), f=pairs[1].findings[0];
  mark('topics',choice);mark('modes',mode);mark('layers',Number(plot));
  $('code').textContent=number(choice)+' / '+g[0];
  $('prompt').textContent=chapters[choice];
  $('cards').className='compare'+(mode?' one':'');
  const narrow=!printing&&narrowPanel.matches&&(!mode||window.innerWidth<=505);
  $('cards').innerHTML=(mode?[pairs[mode-1]]:pairs).map(r=>panel(r,choice,narrow)).join('');
  const unit=choice===1?'원시 좌표값':'모델 치수 mm';
  const note=choice===4&&!$('guide').checked?'05b에 연결된 grid-rev.dxf는 시험을 위해 제외했다.':prompts[choice];
  $('geometry-note').textContent=(!narrow&&$('guide').checked?'':(plot?'출력 레이어':'모델 선')+' · '+unit+'　')+note;
  $('rule').innerHTML='<div><h3>판정 기준</h3><p>'+g[3]+'</p></div>'+
    '<div><h3>수정 전 확인'+(f.handle?' · 객체 '+f.handle:'')+'</h3><p>'+f.action+'</p></div>';
  $('chart').innerHTML=DGPlate.distribution(D,choice,narrowPlot.matches&&!printing);
  $('selected').textContent=number(choice)+'번 두 파일을 강조했다.';
  [...$('listing').rows].forEach((row,i)=>row.classList.toggle('selected',choice===Math.floor(i/2)));
}
$('metrics').innerHTML='<span>결함 검출 <b>'+M.tp+'/6</b></span><span>오탐 <b>'+M.fp+'</b></span><span>미탐 <b>'+M.fn+'</b></span><span>재개방 일치 <b>'+M.reopened+'/12</b></span>';
$('topics').innerHTML=D.groups.map((g,i)=>'<button class="topic"><span>'+number(i)+'</span>'+g[1]+'</button>').join('');
bind('topics',i=>{choice=i;mode=0;plot=i===5;draw()});
bind('modes',i=>{mode=i;draw()});
bind('layers',i=>{plot=i===1;draw()});
$('guide').addEventListener('change',draw);
narrowPanel.addEventListener('change',draw);
narrowPlot.addEventListener('change',draw);
window.addEventListener('beforeprint',()=>{printing=true;draw()});
window.addEventListener('afterprint',()=>{printing=false;draw()});
$('paper').onclick=()=>window.print();
$('listing').innerHTML=D.cases.map(r=>'<tr><td><button aria-label="'+r.file+' 묶음 비교">'+r.file+'</button></td>'+
  '<td>'+(r.expected==='PASS'?'정상':'결함')+'</td><td>'+(r.findings[0]?.code||'PASS')+'</td>'+
  '<td>'+r.reopen.before.count+' → '+r.reopen.after.count+'</td><td>'+(r.reopen.equal?'일치':'확인')+'</td>'+
  '<td>'+r.pdf.southLengthMm+' mm</td><td>'+r.medianMs.toFixed(3)+' ms</td>'+
  '<td class="screen">'+link('cases/'+r.file,'DXF',true)+'　'+link('report/'+r.file.slice(0,3)+'/proof.pdf','PDF')+'</td></tr>').join('');
[...$('listing').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{
  const chosen=$('topics').children[Math.floor(i/2)];
  chosen.click();chosen.focus({preventScroll:true});$('topics').scrollIntoView({block:'start'});
});
$('gaps').innerHTML=D.oldStudy.map(x=>'<button>'+x.mm+' mm</button>').join('');
bind('gaps',i=>{
  const x=D.oldStudy[i], dg=window.DatumGuard, a=dg.inspectDxf(dg.makeDxf(x.mm,dg.defaults.offset));
  mark('gaps',i);
  $('gap-size').textContent='틈 '+x.mm+' mm · 닫힌 방의 합계';
  $('area').textContent=a.rooms.reduce((s,k)=>s+(k.area||0),0)+' ㎡';
  $('reason').textContent=a.closed?(x.mm?'틈이 1 mm 이내라 계산할 때만 두 끝점을 연결했다.':'틈이 없어 세 방의 면적을 모두 집계했다.'):'경계가 열린 방 32 m²가 합계에서 빠졌다. 실제 바닥 면적은 변하지 않는다.';
});
$('gaps').lastElementChild.click();
const baseline=D.engine.wallAreaOnly;
const row=(label,r)=>'<tr><td>'+label+'</td><td>'+(M.tn+M.fp-r.fp)+'</td><td>'+r.fp+'</td><td>'+r.tp+'</td><td>'+r.fn+'</td></tr>';
$('matrix').innerHTML=row('벽 폐합 면적',baseline)+row('여섯 조건',M);
$('control').textContent='닫힌 면적이 96 m²보다 작을 때 보류하면 정상 '+baseline.fp+'건이 잘못 분류되고 결함 '+baseline.fn+'건이 누락된다. 면적만으로는 출입문 유무와 단위·좌표·참조·출력 오류를 구별할 수 없다.';
$('old').textContent='기존 범용 엔진은 12건 모두 추가 확인이 필요하다고 판정했다. 이번 비교는 이 평면에 정한 여섯 조건만 적용했다. 두 검사 방식의 목적과 적용 범위가 다르다.';
$('speed').textContent='도면당 5회, 총 60회. 작은 점은 각 측정값이다. 저장·출력·네트워크 시간은 제외했다.';
$('limits').textContent=D.conditions+' '+D.limits;
function save(name,data,mime) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}));
  a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('save-times').onclick=()=>{
  const lines=['도면,시험 조건,정답,판정,반복 순서,검사 시간 ms,파일 중앙값 ms'];
  D.cases.forEach((r,i)=>r.timesMs.forEach((t,k)=>{
    lines.push([r.file,D.groups[Math.floor(i/2)][1],r.expected,r.status,k+1,t.toFixed(3),r.medianMs.toFixed(3)].join(','));
  }));
  save('DatumGuard_60회_측정값.csv','\ufeff'+lines.join('\r\n')+'\r\n','text/csv');
};
$('save-plan').onclick=()=>{
  const guide=$('guide').checked;
  const graphic=mode?DGPlate.plan(D.cases[choice*2+mode-1],choice,plot,guide):DGPlate.pair(D,choice,plot,guide);
  save('DatumGuard_'+number(choice)+['ab','a','b'][mode]+(plot?'_plot':'_model')+(guide?'':'_clean')+'.svg',graphic,'image/svg+xml');
};
$('save-plot').onclick=()=>save('DatumGuard_'+number(choice)+'_times.svg',DGPlate.distribution(D,choice),'image/svg+xml');
draw();
