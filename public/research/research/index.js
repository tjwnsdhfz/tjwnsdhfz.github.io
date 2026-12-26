(()=>{
'use strict';
const by=id=>document.getElementById(id), args=new URLSearchParams(location.search), small=matchMedia('(max-width:680px)');
let tab=['01','02','03','04'].includes(args.get('study'))?args.get('study'):'03', plan=['A','B','C'].includes(args.get('plan'))?args.get('plan'):'B', face=['004','005','006'].includes(args.get('face'))?args.get('face'):'004', film='section',cad='door';
const source=window.RESULT;
const img=(path,desc)=>'<img src="'+path+'" alt="'+desc+'">';
const link=(url,text)=>'<a href="'+url+'">'+text+'</a>';
const at=(name,data)=>by(name).innerHTML=data;
const titles={
 '01':['영암 내업1공장','SHIFT 04　/　C1'],
 '02':['출입구 표기와 도면 검증','DatumGuard'],
 '03':['구경주역 공동주택','GJ2065　/　77세대'],
 '04':['한국과학기술회관 2관','Context-BIM']
};
function head(){
  let [t,k]=titles[tab];at('plateTitle','<i></i>'+t+'<span>'+k+'</span>');
  document.querySelectorAll('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===tab)));
}
function controls(options,chosen,onpick){
  const box=by('choices');
  if(box.dataset.rendered!==tab){
    box.innerHTML=options.map(([v,l])=>'<button data-name="'+v+'">'+l+'</button>').join('');
    box.dataset.rendered=tab;
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{onpick(b.dataset.name);display()});
  }
  box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===chosen)));
}
function draw(upper,cap,legend,lower,nums,note,links){
  at('upper',upper);at('cap',cap);at('subnote',legend);at('lower',lower);
  at('outcome',nums.map((s,i)=>i?'<span>'+s+'</span>':'<b>'+s+'</b>').join(''));
  by('explain').textContent=note;
  at('sources',links.map(q=>link(...q)).join(''));
}
function display(){
  head();
  const url=new URL(location.href);
  if(url.protocol.startsWith('http')){
    url.searchParams.set('study',tab);
    if(tab==='03')url.searchParams.set('plan',plan);else url.searchParams.delete('plan');
    if(tab==='04')url.searchParams.set('face',face);else url.searchParams.delete('face');
    history.replaceState(history.state,'',url);
  }
  if(tab==='03'){
   const r='03_SiteRanker/', c=small.matches;
   controls([['A','A 원안'],['B','B 일조 개선'],['C','C 보행 단축']],plan,v=>plan=v);
   const msg={A:'A안은 세 안 중 하지의 통로 그늘 비율이 가장 높다. 동지에 일조 2시간 미만인 세대는 4세대다.',B:'B안은 A안보다 동지 평균 일조가 0.77시간 길고, 일조 2시간 미만 세대가 4세대에서 0세대로 줄었다. 평균 보행거리는 4.11 m 늘었다.',C:'C안은 세 안 중 평균 보행거리가 가장 짧다. A안보다 0.83 m 짧고 동지 평균 일조는 약 0.8분 길다.'}[plan];
   draw('<div class="ax">'+GJFigure.axon(plan,{compact:c})+'</div>',
    '배치안별 지표 비교','<b>선택 '+plan+'안</b>각 축은 값이 클수록 위쪽',GJFigure.parallel(plan,{compact:c}),
    [plan+'안','6동 77세대','연면적 7,292.93 m²','동지 태양시 08–16시','30분 간격 16회'],
    msg+' 입면 한 칸은 한 세대의 창이다. 출입 위치를 가정한 설계 비교다.',
    [[r+'exports/비교표.csv','비교표 CSV'],[r+'exports/GJ2065_'+plan+'_units.csv','창별 일조 CSV'],[r+'index.html?plan='+plan,'배치 비교 열기 ↗']]);
  }else if(tab==='01'){
    controls([['section','절개 축측도'],['axo','작업 셀'],['cell','내부 투시']],film,v=>film=v);
    const root='01_SHIFT04/',q=root+'media/', name={section:'내업1공장 절개 축측도',axo:'작업 셀과 크레인',cell:'기존 설계의 작업 공간'}[film];
    const still=(n,text)=>'<figure>'+link(root+'index.html?v=20&amp;frame='+n,img(q+'Film20/0'+n+'.jpg',text+' 원본 정지 화면'))+'<figcaption>F0'+n+'　'+text+'</figcaption></figure>';
    draw('<div class="archivepair"><figure>'+link(q+film+'.png',img(q+film+'.png',name))+'<figcaption>'+name+'　/　SHIFT04</figcaption></figure><div class="stills">'+still(196,'발판 전개')+still(279,'잠금 자세')+'</div></div>',
     '작업대 받이 수정 전후의 부품 간섭','F127–288 · 지정 부품 쌍, n = 162',PaperPlots.timeSeries('depth',{small:small.matches}),
     ['0.01 mm 초과','원본 123 / 162','개선 0 / 162','받이 폭 117 → 128 mm'],
     '위 영상 두 장은 Film20 원본이다. 아래는 발판·캠과 고정 지그의 최대 겹침 깊이다. 핀이 잠금 자세에 도달한 뒤 13프레임(0.542초)이 지나 집게가 열리기 시작했다.',
     [[root+'media/Assembly21_18s.mp4','18초 영상'],[root+'영암_작업대_조립검토.pdf','단면 PDF'],[root+'index.html','조립 동작 열기 ↗']]);
  }else if(tab==='02'){
    const root='02_DatumGuard/',path=root+'assets/';
    controls([['door','도면 대조'],['study','기존 실험']],cad,v=>cad=v);
    const sourceStudy=cad==='study';
    draw(sourceStudy?'<div class="d-study">'+link(path+'original-study.svg',img(path+'original-study.svg','이전 R12 면적 산출 실험'))+'</div>':'<div class="cadwide">'+link(path+'door-pair.svg',img(path+'door-pair.svg','01a 정상과 01b 결함. 900 mm 출입구 도면'))+'</div><div class="cadmini">'+link(path+'door-normal.svg',img(path+'door-normal.svg','정상 01a'))+link(path+'door-hold.svg',img(path+'door-hold.svg','결함 01b'))+'</div>',
     '합성 DXF의 파일별 검사 시간','파일당 5회 · 총 60회 · 단위 ms',
     '<div class="timing">'+link(path+'time-plot.svg','<picture><source media="screen and (max-width:680px)" srcset="'+path+'time-mobile.svg">'+img(path+'time-plot.svg','DXF 파일 12개의 검사 소요 시간. 전체 중앙값 8.191 ms')+'</picture>')+'</div>',
     ['합성 도면 6쌍','결함 검출 6 / 6','정상 오탐 0 / 6','전체 중앙값 8.191 ms'],
     sourceStudy?'위는 기존 북서 모서리 간격 실험의 원도판이다. 아래 수치는 이와 별도로 만든 6쌍의 납품 검증 실험으로, 실제 프로젝트 처리 속도와 구분한다.':'01a와 01b의 열린 폭은 모두 900 mm다. 문짝과 회전호가 있는 01a만 출입구로 판별했다. 도면은 기존 시험 파일의 선분과 호를 사용했다.',
     [[root+'report/summary.csv','결과표 CSV'],[root+'cases.zip','DXF 묶음'],[root+'index.html','도면 검증 열기 ↗']]);
  }else if(tab==='04'){
    const root='04_ContextBIM/',row=source.candidates.find(a=>a.id===face);
    controls(source.candidates.filter(p=>p.state==="approved").map(p=>p.id).map(a=>[String(a),'창 '+a]),face,v=>face=v);
    draw('<div class="photo">'+FacadeFigures.photo(source,face,'../context/perspective.svg')+'</div>',
     '입면 유리 구간별 검출 점수','<b>선택 '+face+'</b>Grounding DINO Tiny',
     FacadeFigures.plot(source,face,small.matches?350:920),
     ['후보 '+face,'검출 점수 '+row.score.toFixed(3),'시연 채택 3 / 11','원자료 실측 0건'],
     '한국과학기술회관 2관 도로측 입면. 기존 시연의 검출 후보를 공개용 투시 도해에 표시했다. 검출 점수는 길이의 정확도나 현장 승인 여부를 나타내지 않는다.',
     [['../context/perspective.svg','투시 도해'],['../context/facade.svg','입면 도해'],[root+'index.html#candidate-'+face,'입면 검토 열기 ↗']]);
  }
}
by('gjSmall').innerHTML=GJFigure.axon('B',{compact:true});by('gjSmall').setAttribute('aria-hidden','true');
document.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.sheet;display()}));
by('lower').addEventListener('click',e=>{if(tab!=='03')return;const q=e.target.closest('g[data-plan]');if(q&&'ABC'.includes(q.dataset.plan)){plan=q.dataset.plan;display()}});
small.addEventListener('change',display);display();
})();
