'use strict';
const D=window.RESULT,S=D.site,P=D.plans;
const $=id=>document.getElementById(id),num=(v,d=2)=>Number(v).toFixed(d), all=(s)=>[...document.querySelectorAll(s)];
let selected=1,layer=0,t=5,focus=2,weights=[65,15,20],preset=0;
const layers=['동지 일조','하지 그늘','보행 경로'],metrics=['겨울 일조','여름 그늘','보행 거리'];
const tick=window.GJFigure.tones;
function sunColor(h){return tick[window.GJFigure.band(h)]}
function shadeColor(v){return ['#ecf4f1','#b9ded6','#7bbeb4','#318c83','#006259'][v===0?0:v<=2?1:v<=4?2:v<=8?3:4]}
const count=m=>m.toString(2).replaceAll('0','').length;
const round1=v=>Math.round(v*10)/10;
const path=pts=>pts.map(pt=>pt.map(x=>num(x,4)).join(',')).join(' ');
function hull(pts){
 const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function half(list){const r=[];for(const c of list){while(r.length>1&&turn(r[r.length-2],r[r.length-1],c)<=0)r.pop();r.push(c)}r.pop();return r}
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return half(pts).concat(half([...pts].reverse()))
}
function text(x,y,msg,c='#172938',size=2.05,anchor='middle',weight=600) {
 return '<text x="'+x+'" y="'+(60.841585-y)+'" fill="'+c+'" font-size="'+size+'" font-family="Pretendard, Arial, Malgun Gothic, sans-serif" font-weight="'+weight+'" text-anchor="'+anchor+'" dominant-baseline="central">'+msg+'</text>'
}
function rect(m,color,extra=''){return '<rect x="'+m.x+'" y="'+m.y+'" width="'+m.w+'" height="'+m.d+'" fill="'+color+'" '+extra+'/>'}
let mapLarge=false,graphLarge=false,printMap=false;
function map(p,mini=false){
 const paperWidth=printMap?690:$('map').clientWidth||window.innerWidth-32;
 const mobile=!printMap&&!mini&&paperWidth<660;
 const pixels=Math.min(paperWidth/126,475/77);
 const labelSize=Math.max(2.05,12.5/pixels);
 const digitSize=Math.max(2.8,14.5/pixels);
 const key=(mini?'m':'g')+p.key, view=mini?'-3 -3 112 67':mobile?'-10 -8 126 79':'-10 -8 126 77';
 const rays=(layer===1?S.summerRays:S.winterRays)[t];
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" role="'+(mini?'img':'group')+'" aria-label="'+p.key+'안의 '+layers[layer]+' 지도"><defs><clipPath id="mask'+key+'"><polygon points="'+path(S.boundary)+'"/></clipPath><pattern id="grid'+key+'" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5V0H5" fill="none" stroke="#899fb2" stroke-opacity=".2" stroke-width=".13"/></pattern></defs>';
 let labels='';
 s+='<g transform="translate(0 60.841585) scale(1 -1)">';
 if(!mini){s+='<rect x="-14" y="-13" width="140" height="100" fill="url(#grid'+key+')"/>';for(const r of S.roads)s+='<polyline points="'+path(r)+'" fill="none" stroke="#b8c9d8" stroke-width=".18"/>'}
 s+='<polygon points="'+path(S.boundary)+'" fill="#fff" stroke="#39566b" stroke-width=".33"/><g clip-path="url(#mask'+key+')"><rect x="0" y="0" width="107" height="61" fill="url(#grid'+key+')"/>';
 for(const lane of S.keep)s+='<polygon points="'+path(lane)+'" fill="#f2f6fb" stroke="#9eb4c3" stroke-dasharray=".6 .5" stroke-width=".14"/>';
 for(const lot of S.lots)s+='<polyline points="'+path(lot)+'" fill="none" stroke="#748b9d" stroke-width=".18" stroke-dasharray=".85 .6"/>';
 if(layer!==2){
  s+='<g opacity=".15" fill="#274760">';
  for(const m of p.masses){
   const pts=[[m.x,m.y],[m.x+m.w,m.y],[m.x,m.y+m.d],[m.x+m.w,m.y+m.d]],h=m.floor*3.6;
   const cast=hull(pts.concat(pts.map(([x,y])=>[x-h*rays[0]/rays[2],y-h*rays[1]/rays[2]])));
   s+='<polygon points="'+path(cast)+'"/>'
  }s+='</g>'
 }
 if(layer===1){
  s+='<g>';S.shadePoints.forEach(([x,y],j)=>{const mask=p.shadowMasks[j];s+='<rect x="'+(x-.5)+'" y="'+(y-.5)+'" width="1" height="1" fill="'+shadeColor(count(mask))+'"/>';if(!mini&&((mask>>t)&1))s+='<circle cx="'+x+'" cy="'+y+'" r=".22" fill="#b44416"/>'});s+='</g>'
 }
 s+='</g>';
 for(const b of p.buildings){
  const boxes=p.masses.filter(m=>m.b===b.building),m=boxes[0],x=m.x+m.w/2,y=m.y+m.d/2;
  const color=layer===0?sunColor(b.sun):(focus===b.building&&!mini?'#b7d3fc':'#dde6ee'),dark=layer===0;
  let attr=mini?'':' data-b="'+b.building+'" tabindex="0" role="button" aria-label="'+b.building+'동 선택"';
  s+='<g'+attr+'><title>'+b.building+'동 · '+b.units+'세대 · '+num(b.sun)+'h · '+num(b.walk,1)+'m</title>';
  for(const part of boxes){
   s+=rect(part,color,'stroke="'+(!mini&&b.building===focus?'#055ce6':'#516979')+'" stroke-width="'+(!mini&&b.building===focus?'.49':'.19')+'"');
   if(!mini){
    for(let k=0;k<part.units/part.floor;k++){
     let y0=part.y+k*part.d/(part.units/part.floor)+.32;
     s+='<path d="M'+(part.x+part.w-.44)+' '+y0+'v'+(part.d/(part.units/part.floor)-.64)+'" stroke="'+(dark?'#ddf1f2':'#537387')+'" stroke-width=".28"/>';
    }
   }
  }
  s+='</g>';
  if(mini){
   const digit=printMap||window.innerWidth<=480?5.4:window.innerWidth<=680?8.3:window.innerWidth<=920?7:5.6;
   labels+=text(x,y,b.building,dark?'#fff':'#172938',digit);
  }
  else{
   const h=layer===0?num(b.sun,1)+'h':layer===1?b.floor+'F':num(b.walk,1)+'m';
   const fg=dark?'#fff':'#172938';
   if(mobile)labels+=text(x,y,b.building,fg,digitSize,'middle',700);
   else labels+=text(x,y+1.46,'0'+b.building,fg,digitSize)+text(x,y-1.38,h,fg,labelSize,'middle',600);
   if(b.below>0&&layer===0)s+='<circle cx="'+(m.x+1.53)+'" cy="'+(m.y+m.d-1.48)+'" fill="#fff" r="'+Math.max(.64,2/pixels)+'"/>';
  }
 }
 if(!mini&&$('ghost').checked&&p.key!=='A')for(const m of P[0].masses)s+=rect(m,'none','stroke="#ba5224" stroke-dasharray="1 .54" stroke-width=".26"');
 if(layer===2){
  const q=[...p.buildings].sort((a,b)=>(a.building===focus)-(b.building===focus));
  for(const b of q){
   const hilite=!mini&&b.building===focus,[x,y]=b.path[0];
   if(hilite)s+='<polyline points="'+path([b.path[0],S.gate])+'" stroke="#717b7d" stroke-dasharray="1 .7" stroke-width=".34" fill="none"/>';
   s+='<polyline points="'+path(b.path)+'" stroke="'+(hilite?'#055ce6':'#4b7597')+'" stroke-width="'+(hilite?'.75':'.34')+'" stroke-linejoin="round" fill="none"/><circle cx="'+x+'" cy="'+y+'" r=".75" fill="'+(hilite?'#055ce6':'#4b7597')+'"/>';
  }
 }
 if(!mini){
  s+='<circle cx="53.096" cy="0" r=".9" fill="#b64b1b"/><path d="M53.096 0V-2.2" stroke="#b64b1b" stroke-width=".28"/><path d="M-7 64l7 1v-2z" fill="#172938"/><path d="M0 -3v1h10v-1m0 0v1h10v-1" stroke="#172938" stroke-width=".36" fill="none"/>';
  const y=mobile?-5.84:-4.77;
  labels+=text(mobile?3.6:2,64,'N','#172938',labelSize)+text(53.096,y,'서측 출구','#9a4017',labelSize)+text(.3,y,'0','#172938',labelSize);
  if(paperWidth>=335)labels+=text(10,y,'10','#172938',labelSize);
  labels+=text(20,y,'20 m','#172938',labelSize)+text(106.1,y,paperWidth>=334?'106.19 × 60.84 m':'106.19 m','#526578',labelSize,'end');
 }
 return s+'</g><g pointer-events="none">'+labels+'</g></svg>'
}
function buttons(id,names,cb){$(id).innerHTML=names.map((n,i)=>'<button data-i="'+i+'">'+n+'</button>').join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>cb(i))}
function mark(id,n){[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n?'true':'false'))}
function key(c,v){return '<span class="key" style="background:'+c+'"></span>'+v}
function score(){
 let sum=weights.reduce((a,b)=>a+b,0);
 const ratio=sum?weights.map(w=>w/sum):[1/3,1/3,1/3];
 let order=P.map((p,i)=>({i,pts:100*ratio.reduce((s,w,j)=>s+w*p.relative[j],0)})).sort((a,b)=>b.pts-a.pts||a.i-b.i);
 order.forEach((x,i)=>x.rank=order.findIndex(y=>Math.abs(y.pts-x.pts)<1e-8)+1);
 return {order,ratio,sum}
}
function drawRanks(){
 const {order,ratio,sum}=score(),w=P[order[0].i];
 const alt=order.filter(x=>x.rank===1).map(x=>P[x.i].key);
 document.querySelector('.winner').innerHTML='<h2><span class="letter">'+alt.join(' · ')+'</span>'+(alt.length>1?'공동 1위':nameOf(w))+'</h2><p>'+w.detail+'</p>';
 $('notice').textContent=sum?'가중치 합 '+sum+' · 자동 비율 환산':'합계 0 · 세 항목 동일 비중';
 mark('presets',preset);
 for(let i=0;i<3;i++){
  $('w'+i).value=weights[i];$('val'+i).textContent=num(100*ratio[i],1)+'%';
  $('w'+i).setAttribute('aria-valuetext','가중치 '+weights[i]+' · 적용 비중 '+num(100*ratio[i],1)+'%')
 }
 $('scores').innerHTML=order.map(o=>'<button class="score" data-key="'+o.i+'"><span class="rank">'+o.rank+'</span><span><b>'+P[o.i].key+'　'+nameOf(P[o.i])+'</b><div class="rail"><i style="width:'+o.pts+'%"></i></div></span><span class="sum">'+num(o.pts,1)+'</span></button>').join('');
 all('.score').forEach(b=>b.onclick=()=>choose(+b.dataset.key));
}
function drawDetail(){
 const p=P[selected],b=p.buildings[focus-1],m=p.masses.find(m=>m.b===focus);
 let shift=Math.hypot(m.dx,m.dy);
 const sgn=x=>(x>0?'+':'')+num(x);
 $('delta').innerHTML='<small>'+p.key+'안 · '+(selected?'A안과의 차이':'설계값')+'</small><div class="deltaBody">'+[['sun','동지 일조','h'],['shade','하지 그늘',selected?'%p':'%'],['walk','평균 보행','m']].map(([k,n,unit])=>'<div><small>'+n+'</small><b>'+(selected?sgn(p[k]-P[0][k]):num(p[k]))+' '+unit+'</b></div>').join('')+'</div>';
 $('detail').innerHTML='<b>'+p.key+'안　'+focus+'동</b>　'+b.floor+'층 · '+b.units+'세대　/　평균 '+num(b.sun)+' h　/　보행 '+num(b.walk,1)+' m　/　'+(shift?'원안에서 '+num(shift,1)+' m 이동':'원위치');
 $('inspection').textContent=p.key+'안의 동별 분석';
 $('unitlink').href='exports/GJ2065_'+p.key+'_units.csv';
 $('body').innerHTML=p.buildings.map(q=>'<tr class="'+(focus===q.building?'focus':'')+'"><td><button data-focus="'+q.building+'" aria-pressed="'+(focus===q.building)+'">'+q.building+'동</button></td><td>'+q.units+'</td><td>'+num(q.sun)+' h</td><td class="'+(q.below?'hot':'')+'">'+q.below+'</td><td>'+num(q.direct,1)+' m</td><td>'+num(q.walk,1)+' m</td></tr>').join('');
 all('[data-focus]').forEach(b=>b.onclick=()=>{focus=+b.dataset.focus;drawMap();drawDetail()});
 let windows=p.windows.filter(w=>w.b===focus),bays=windows.length/b.floor;
 let temp='<div class="winbig"><h3>'+focus+'동 · 세대별 동지 일조</h3><span>2 h 미만 <b class="'+(b.below?'hot':'')+'">'+b.below+'세대</b></span></div><div class="windowgrid" style="grid-template-columns:34px repeat('+bays+',1fr)">';
 for(let n=b.floor;n>=1;n--){
  temp+='<span>'+n+'F</span>';
  for(let w of windows.filter(w=>w.floor===n))temp+='<span title="배치 좌표 '+num(w.x)+', '+num(w.y)+', '+num(w.z)+' m" style="background:'+sunColor(w.sun)+';color:white">'+num(w.sun,1)+' h</span>';
 }
 $('windows').innerHTML=temp+'</div><small>왼쪽부터 원본 매스와 세대 순서로 표시했다. 한 칸은 한 세대의 창 표본으로, 적갈색은 2시간 미만이다.</small>'
}
function panToFocus(){
 if(!mapLarge)return;
 const panel=$('mapPan'),m=$('map').querySelector('[data-b="'+focus+'"]');
 if(!m)return;
 const box=m.getBoundingClientRect(), frame=panel.getBoundingClientRect();
 panel.scrollLeft+=box.left+box.width/2-frame.left-frame.width/2;
}
function readBuildings(p){
 const caption=['동지 평균 일조','주동 층수','출구까지의 보행거리'][layer];
 $('mapMetric').textContent=caption+(mapLarge?' · 좌우로 이동':'');
 $('mapRead').setAttribute('aria-label',caption+' · 동별 측정값과 선택');
 $('mapRead').innerHTML=p.buildings.map(b=>{
  const v=layer===0?num(b.sun)+' h':layer===1?b.floor+'층':num(b.walk,1)+' m';
  return '<button data-read="'+b.building+'" aria-pressed="'+(b.building===focus)+'" aria-label="'+b.building+'동 '+caption+' '+v+'"><span>'+b.building+'동</span><b>'+v+'</b></button>'
 }).join('');
 all('#mapRead button').forEach(el=>el.onclick=()=>{
   const restore=el.matches(':focus-visible');
   focus=+el.dataset.read;drawMap();drawDetail();panToFocus();
   if(restore)$('mapRead').children[focus-1].focus({preventScroll:true});
 });
}
function drawMap(){
 const p=P[selected];
 $('map').innerHTML=map(p);readBuildings(p);
 document.querySelector('.drawing').classList.toggle('read-numbers',!printMap&&$('map').clientWidth<660);
 all('[data-b]').forEach(el=>{const act=()=>{focus=+el.dataset.b;drawMap();drawDetail()};el.onclick=act;el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();act();document.querySelector('[data-b="'+focus+'"]').focus()}}});
 mark('plans',selected);mark('layers',layer);$('ghost').disabled=selected===0;$('overlay').style.opacity=selected?1:.5;
 $('timeinfo').textContent=(layer?'하지':'동지')+' · 태양시 '+S.dayparts[t];
 $('clock').parentElement.hidden=layer===2;
 $('instant').textContent=layer===1?'통로 그늘 '+num(p.shadeByTime[t],1)+'%':p.windows.filter(w=>w.mask&(1<<t)).length+' / 77세대에 햇빛';
 $('legend').innerHTML=layer===0?[1,2,3,4].map(i=>key(tick[i],['','2–4','4–6','6–7','7 h 이상'][i])).join('')+'　● 2 h 미만 포함':layer===1?key('#ecf4f1','0 h')+key('#b9ded6','1 h 이하')+key('#7bbeb4','1~2h')+key('#318c83','2~4h')+key('#006259','4h 초과')+key('#b44416','현재 그늘'):key('#055ce6','선택 동')+key('#4b7597','다른 동')+key('#717b7d','직선')
}
function drawCards(){
 const {order}=score();
 $('cards').innerHTML=P.map((p,i)=>{
  let cells=[['동지 일조','sun',' h',2,true],['2 h 미만','below',' 세대',0,false],['통로 그늘','shade',' %',2,true],['보행거리','walk',' m',2,false],['직선거리','direct',' m',2,false]];
  return '<article class="card '+(selected===i?'active':'')+'"><div class="card-head"><button data-choose="'+i+'">'+p.key+'　'+nameOf(p)+'</button><span>'+order.find(o=>o.i===i).rank+'위</span></div>'+map(p,true)+cells.map(([n,k,unit,d,plus])=>'<div class="metric"><span>'+n+'</span><b class="'+((plus?Math.max:Math.min)(...P.map(a=>a[k]))===p[k]?'best':'')+'">'+num(p[k],d)+unit+'</b></div>').join('')+'<a href="'+p.unitsCsv+'" download>'+p.key+'안 창별 CSV ↓</a></article>'
 }).join('');
 all('.card').forEach((el,i)=>{el.querySelector('button').onclick=el.querySelector('svg').onclick=()=>{choose(i);document.querySelector('.drawing').scrollIntoView({block:'start'})}})
}
function choose(i){selected=i;drawMap();drawDetail();drawCards();drawPlate()}
function update(){drawRanks();choose(score().order[0].i)}
function applyPreset(i){preset=i;weights=i===3?[50,50,50]:[...D.presets[i].weights];layer=Math.min(i,2);if(i===3)layer=0;update()}
const G=window.GJFigure;
const nameOf = p => p.key==='A' ? '원안' : p.name;
const refFigure = $('originalAxon');
function drawReference(){
  refFigure.innerHTML=G.axon('A',{compact:true});
}
drawReference();
function explain(p) {
  const a=P[0],diff=(k)=>num(Math.abs(p[k]-a[k]));
  switch(p.key){
    case 'A': return '기존 배치의 동지 평균 일조는 '+num(a.sun)+' h다. '+a.below+'세대가 2 h에 미달했고 하지 통로 그늘은 '+num(a.shade)+' %로 세 안 중 가장 높았다.';
    case 'B': return '원안보다 동지 평균 일조가 '+diff('sun')+' h 길어지고 2 h 미만 세대는 '+a.below+'세대에서 '+p.below+'세대로 줄었다. 평균 보행거리는 '+diff('walk')+' m 늘었다.';
    case 'C': return '원안보다 평균 보행거리가 '+diff('walk')+' m 짧아졌다. 2 h 미만 세대수는 '+p.below+'세대로 같고 하지 통로 그늘은 '+diff('shade')+' %p 줄었다.';
  }
}
function printDetails(open){
  for(const panel of all('#method details')){
    if(open&&!panel.open){panel.dataset.autoopen='1';panel.open=true}
    else if(!open&&panel.dataset.autoopen){panel.open=false;delete panel.dataset.autoopen}
  }
}
function keyboard(el,name,act,tab=true){
  if(!el||!tab) return;
  el.setAttribute('tabindex','0');el.setAttribute('role','button');
  el.setAttribute('aria-label',name);
  el.onkeydown=e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();act()}
  };
}
const compactPlot=window.matchMedia('(max-width: 680px)');
const svgButtons = [
  ['downloadAxon','axon','축측도'],
  ['downloadGraph','parallel','병렬좌표']
];
function drawPlate(print=false) {
  const p=P[selected],opt={compact:!print&&compactPlot.matches},s=score();
  mark('figurePlans', selected);
  $('planLabel').textContent=p.key+'안 · '+s.order.find(o=>o.i===selected).rank+'위 / 3안';
  $('curveKey').textContent='선택 '+p.key+'안';
  $('axon').innerHTML=G.axon(p.key,opt);
  $('parallel').innerHTML=G.parallel(p.key,graphLarge&&!print?{compact:false}:opt);
  $('readingTitle').textContent=p.key+'안 · '+nameOf(p);
  $('finding').textContent=explain(p);
  $('balance').textContent='순위 산정 비중　일조 '+num(s.ratio[0]*100,1)+' % · 그늘 '+num(s.ratio[1]*100,1)+' % · 보행 '+num(s.ratio[2]*100,1)+' %';
  all('#parallel [data-plan]').forEach(el=>{
    const i=P.findIndex(o=>o.key===el.dataset.plan);
    el.onclick=()=>choose(i);
    keyboard(el,el.dataset.plan+'안 선택',()=>{choose(i);$('figurePlans').children[i].focus()});
  });
  all('#axon [data-building]').forEach(el=>{
    el.onclick=()=>{
      focus=+el.dataset.building;
      drawMap();drawDetail();
      document.querySelector('.inspect').scrollIntoView({block:'start'});
    };
    keyboard(el,el.dataset.building+'동의 세대별 일조 표 보기',()=>{el.onclick();document.querySelector('[data-focus="'+focus+'"]').focus({preventScroll:true})},!!el.querySelector('text'));
  });
}
compactPlot.addEventListener('change',()=>drawPlate());
window.addEventListener('beforeprint',()=>{printMap=true;printDetails(true);drawPlate(true);drawMap();drawCards()});
window.addEventListener('afterprint',()=>{printMap=false;printDetails(false);drawPlate();drawMap();drawCards();panToFocus()});
svgButtons.forEach(([button,render,part])=>{
  $(button).onclick=()=>{
    const k=P[selected].key;
    download('<?xml version="1.0" encoding="utf-8"?>\n'+G[render](k),'image/svg+xml;charset=utf-8','GJ2065_'+k+'_'+part+'.svg');
  }
});
buttons('figurePlans',['A 원안','B 일조 개선','C 보행 단축'],choose);
buttons('plans',['A 원안','B 일조 개선','C 보행 단축'],choose);
buttons('presets',D.presets.map(p=>p.name),applyPreset);
buttons('layers',layers,i=>{layer=i;drawMap();drawCards()});
$('weights').innerHTML=metrics.map((n,i)=>'<div class="weight-row"><label for="w'+i+'">'+n+'</label><input type="range" min="0" max="100" id="w'+i+'" step="1"><output id="val'+i+'"></output></div>').join('');
weights.forEach((_,i)=>$('w'+i).oninput=e=>{weights[i]=+e.target.value;preset=-1;update()});
$('ghost').onchange=drawMap;$('clock').oninput=e=>{t=+e.target.value;drawMap();drawCards()};
function toggleMap(active){
 mapLarge=active;
 $('mapPan').classList.toggle('magnified',active);
 $('mapZoom').textContent=active?'전체 평면':'평면 확대';
 $('mapZoom').setAttribute('aria-pressed',String(active));
 $('mapPan').tabIndex=active?0:-1;
 drawMap();panToFocus();
}
function toggleGraph(active){
 graphLarge=active;
 $('parallel').classList.toggle('magnified',active);
 $('parallel').tabIndex=active?0:-1;
 $('graphZoom').setAttribute('aria-pressed',String(active));
 $('graphZoom').textContent=active?'맞춤':'확대';
 drawPlate();
}
$('mapZoom').onclick=()=>toggleMap(!mapLarge);
$('graphZoom').onclick=()=>toggleGraph(!graphLarge);
let currentWidth=window.innerWidth;
window.addEventListener('resize',()=>{
 if(window.innerWidth===currentWidth||printMap)return;
 currentWidth=window.innerWidth;
 if(currentWidth>680&&graphLarge)toggleGraph(false);
 if(currentWidth>720&&mapLarge)toggleMap(false);
 drawMap();drawCards();panToFocus();
});
$('reset').onclick=()=>{if(mapLarge)toggleMap(false);if(graphLarge)toggleGraph(false);focus=2;t=5;$('clock').value=t;$('ghost').checked=false;applyPreset(0)};
function download(txt,mime,name){
 let u=URL.createObjectURL(new Blob([txt],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
$('csv').onclick=()=>{
 const {order,ratio}=score();
 let rows=[['순위','안','배치','점수','세대','평균일조_h','2h미만_세대','하지통로그늘_pct','보행_m','직선_m','일조비중_pct','그늘비중_pct','보행비중_pct']];
 for(let o of order){let p=P[o.i];rows.push([o.rank,p.key,p.name,num(o.pts,5),p.homes,p.sun,p.below,p.shade,p.walk,p.direct,...ratio.map(r=>num(r*100,5))])}
 download('\ufeff'+rows.map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8','GJ2065_비중별순위.csv')
};
$('json').onclick=()=>download(JSON.stringify({...D,selection:{key:P[selected].key,focus,solarTime:S.dayparts[t],view:layers[layer],weights,evaluation:score()}},null,2),'application/json','GJ2065_검토.json');
$('print').onclick=()=>window.print();
$('facts').innerHTML=[['대지면적','6,445.39 m²'],['건폐율 · 용적률','24.95% · 113.15%'],['세 안의 최소 동간격',Math.min(...P.map(p=>p.gap))+' m'],['A·B 원본 창 일치','154 / 154']].map(a=>'<div><small>'+a[0]+'</small><b>'+a[1]+'</b></div>').join('');
$('searchStats').textContent='C안의 5회 탐색에서 실제 채택한 4개 이동은 '+D.verification.search.filter(x=>x.applied).map(x=>x.building+'동').join(' → ')+' 순서다. 원안 대비 평균 '+num(P[0].walk-P[2].walk)+'m를 단축했다.';
$('reserve').textContent='기존 7개 대지의 선택 기록 28건에서 물량과 체적이 일치했다. 대안 선택과 분리해 둔 중정형에서 11B 전후 379세대씩 758개 창을 다시 계산했다. 원본과 일조 시간 차이가 있는 창은 0개였다. 이 대조는 보행거리와 그늘의 현장 검증을 포함하지 않는다.';
update();

// Open the plan selected in the figure index without changing the weighting preset.
{const plan=P.findIndex(p=>p.key===new URLSearchParams(location.search).get('plan'));if(plan>=0)choose(plan)}
