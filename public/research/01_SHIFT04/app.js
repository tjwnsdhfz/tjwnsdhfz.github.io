"use strict";
const $=id=>document.getElementById(id),buttons=id=>[...$(id).querySelectorAll('button')],esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), num=(x,d=1)=>Number(x).toFixed(d),sec=f=>(f-1)/24,ft=f=>'F'+String(f).padStart(4,'0'),clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),V=$('film'),frames=v=>TRACE[v],m=(i=f,v=rev)=>frames(v)[i-1],act=(id,k)=>buttons(id).forEach((b,j)=>(b.classList.toggle('active',j===k),b.setAttribute('aria-pressed',String(j===k))));
let rev=21,f=196,mode=0,tab=0,lo=73,hi=324,loop=false,view3=null,custom=null,lastTime=0;
const scenes=[[73,'접근','왼손이 발판 손잡이로 접근합니다.'],[121,'파지','패드가 닫힌 상태에서 두 중심이 맞습니다.'],[127,'축 삽입','축 중심을 받이로 옮깁니다. 아직 안착 전입니다.'],[173,'축 안착','양쪽 축과 받이 중심의 편차가 0.1 mm 이내입니다.'],[179,'발판 전개','손잡이를 쥐고 축을 중심으로 발판을 내립니다.'],[228,'수평 도달','접힘각이 0.02° 이내에 들어왔습니다.'],[252,'공구 접촉','공구 끝과 핀 표면 기준점이 맞습니다.'],[254,'핀 회전','공구와 집게를 유지한 상태에서 핀이 회전합니다.'],[279,'90° 도달','핀은 잠금 자세에 도달했고 집게는 아직 닫혀 있습니다.'],[292,'집게 열림','열림 시작은 잠금 자세보다 13프레임 뒤입니다.'],[295,'손 이탈','집게 중심과 손잡이 중심이 0.1 mm 이상 떨어졌습니다.'],[325,'상체 이동','레일 인계 구간에서 지지 기준점과 닫힘 간격을 따로 확인합니다.'],[829,'레일 접근','레일이 상체에 접근합니다.'],[861,'레일 인계','포크와 레일 기준점이 동시에 맞는 구간입니다.'],[871,'레일 이동','포크가 물러나고 레일이 상체를 이동합니다.'],[1071,'복귀 인계','레일에서 이송 포크로 되돌려 받습니다.'],[1083,'복귀','레일에서 떨어져 돌아갑니다.'],[1213,'회수 접근','잠금을 풀기 전에 집게가 다시 손잡이로 접근합니다.'],[1242,'재파지','왼손으로 다시 잡은 뒤에 핀을 역회전합니다.'],[1247,'잠금 해제','공구와 핀이 함께 돌아갑니다.'],[1283,'접기','축에 안착한 상태에서 발판을 세웁니다.'],[1331,'회수','받이에서 분리해 보관대로 이동합니다.'],[1370,'보관','집게가 열리고 발판은 보관대에 남습니다.']];
const scene=()=>scenes.findLast(s=>s[0]<=f)||[1,'내업1공장','작업장 전체 조감입니다.'];
const jumps=[[127,'축 삽입'],[173,'안착'],[196,'전개'],[254,'회전'],[279,'잠금'],[292,'집게 열림'],[865,'레일 인계'],[1247,'분해']];
function jumpMenu(){$('jump').innerHTML=jumps.map(([i,t])=>'<button data-to="'+i+'"><i></i><span>'+t+'<small>'+ft(i)+'</small></span></button>').join('')}
function range(a,b){lo=a;hi=b;$('slider').min=a;$('slider').max=b;$('scope').textContent=lo===1?'조립 구간':'전체 60초';$('marks').innerHTML=Array.from({length:6},(_,i)=>'<span>'+num(sec(a+(b-a)*i/5),1)+'s</span>').join('')}
function seek(n,auto=false){
 if(!auto)V.pause();f=clamp(Math.round(n),1,1440);
 if(f<lo||f>hi)range(1,1440)
 if(V.readyState>=1)V.currentTime=sec(f)+.002;
 draw()
}
function goto(i){
 switchtab(0);range(...(i>=800&&i<=1100?[815,1106]:i>=1212?[1213,1416]:i>=73&&i<=324?[73,324]:[1,1440]));
 switchView(i>=800&&i<=1100?2:mode===2?0:mode);seek(i)
}
function switchtab(k){tab=k;V.pause();act('tabs',k);[...document.querySelectorAll('.panel')].forEach((p,j)=>p.classList.toggle('active',j===k));
 $('headline').textContent=['영암 작업대 조립 동작','받이 형상과 인계 순서','조립 이상 신호 분류','프레임별 검토 기록'][k];
 $('byline').textContent=['내업1공장 C1 · 발판과 잠금핀의 조립 순서','내업1공장 C1 · 부싱 단면, 점유 범위, 인계 조건','시뮬레이션 · 좌표 규칙과 신경망의 비교','내업1공장 C1 · 기록 내보내기 및 원자료'][k];
 if(!k)draw();if(k===1)compare();if(k===2)runAI();if(k===3)historyView();
 window.scrollTo(0,0)}
function switchView(k){mode=k;act('viewMode',k);$('viewtitle').textContent=['작업대 단면','3D 조립 모델','지지구 인계'][k];$('drawing').style.display=k===1?'none':'';$('three').hidden=$('float3d').hidden=k!==1;
 if(mode===1&&!view3)try{view3=build3()}catch(e){$('three').innerHTML='<p style="padding:18px">WebGL 2를 활성화한 브라우저에서 3D 보기를 이용하세요. 단면은 계속 사용할 수 있습니다.</p>'}
 draw()}
function revision(v){if(v===rev)return;V.pause();rev=v;act('revision',v-20);V.src='media/'+(v===21?'Review21':'Film20')+'.mp4';V.load();if(view3)view3.set();draw();if(tab===1)compare();if(tab===2)runAI()}
function draw(){
 const a=m(),s=scene(),gap=Math.max(a.left,a.right),hit=a.depth>.01;
 $('slider').value=f;$('strip').innerHTML='<i style="width:'+100*(f-lo)/(hi-lo)+'%"></i>';$('frame').textContent=ft(f)+'   /   1440';$('label').textContent=(rev===21?'REV 21':'FILM 20')+'　 /　'+s[1];$('tc').textContent=num(sec(f),3)+' s';
 $('eventNow').textContent=s[1];$('explanation').textContent=s[2];
 const b=jumps.findLastIndex(([i])=>f>=i);act('jump',b);
 sampleIndicator(); if(mode===1){if(view3)view3.render(f)}else $('drawing').innerHTML=mode===2?railGraphic(a):section(a);
 const values=mode===2?[['포크 접점',a.fork,'mm'],['레일 접점',a.rail,'mm'],['포크 폭',a.forkSpan,'mm'],['러그 폭',a.latchSpan,'mm']]:[['축 편차',gap,'mm'],['접힘각',a.fold,'°'],['핀 회전',a.pin,'°'],['집게 간격',a.gap,'mm']];
 $('values').innerHTML=values.map(([t,n,u])=>'<div><small>'+t+'</small><b>'+num(Math.max(0,n),n>999?0:1)+'</b><em>'+u+'</em></div>').join('');
 const q=[['현재 형상 판독',hit?'관통 후보':a.contact?'접촉 후보':'관통 미검출',hit?num(a.depth,3)+' mm · SAT':'지정 부품 · 0.01 mm 기준'],['조립 구간 관통 프레임',RESULT.metrics[rev].geometryFrames+' / 162','F0127 – F0288'],['잠금 → 집게 열림','0.542 s','F0279 → F0292'],['인계 시 동시 닫힘',rev===21?'각 3프레임':'양쪽 모두 0','왕로 · 복귀 각각']];
 $('stats').innerHTML=q.map(([lab,note,more],i)=>'<div><small>'+lab+'</small><b class="'+(i===0&&hit?'warn':'')+'">'+note+'</b><small>'+more+'</small></div>').join('')
}
function play(){if(!V.paused){V.pause();return}if(f>=hi)seek(lo,true);V.play().catch(()=>toast('영상을 재생할 수 없습니다. 연결 상태를 확인해 주세요.'))}
function tick(now,metadata){if(V.paused)return;
 const nf=1+Math.floor((metadata?.mediaTime??V.currentTime)*24+.00001);
 if(nf>hi){if(loop){seek(lo,true)}else{seek(hi);return}}
 else if(nf!==f){f=nf;draw()}
 if(V.requestVideoFrameCallback)V.requestVideoFrameCallback(tick);else requestAnimationFrame(tick)}
V.onplay=()=>{$('play').textContent='Ⅱ';if(V.requestVideoFrameCallback)V.requestVideoFrameCallback(tick);else requestAnimationFrame(tick)};
V.onpause=()=>{$('play').textContent='▶'};V.onended=()=>{if(loop){seek(lo);play()}};
V.onloadedmetadata=()=>{V.playbackRate=+$('speed').value;V.currentTime=sec(f)+.002;$('videoNote').hidden=true};V.onerror=()=>{$('videoNote').hidden=false};
V.onclick=$('play').onclick=play;$('full').onclick=()=>V.requestFullscreen?.();
$('speed').onchange=e=>V.playbackRate=+e.target.value;$('slider').oninput=e=>seek(+e.target.value);
$('scope').onclick=()=>{V.pause();if(lo===1){range(73,324);seek(f<73||f>324?127:f)}else{range(1,1440);draw()}};
$('loop').onclick=e=>{loop=!loop;e.target.classList.toggle('active',loop);e.target.textContent=loop?'구간 반복 켬':'구간 반복 끔'};
buttons('tabs').forEach((b,i)=>b.onclick=()=>switchtab(i));buttons('revision').forEach((b,i)=>b.onclick=()=>revision(i+20));buttons('viewMode').forEach((b,i)=>b.onclick=()=>{switchView(i);if(i===2&&(f<815||f>1106))goto(865);else if(i!==2&&f>=815&&f<=1106)goto(196)});
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.to)goto(+b.dataset.to);if(b.dataset.step)seek(f+Number(b.dataset.step))});
document.addEventListener('keydown',e=>{if(tab||$('note').open||/INPUT|TEXTAREA|SELECT|BUTTON|AUDIO|VIDEO/.test(e.target.tagName))return;if(e.key===' '){e.preventDefault();play()}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(f+(e.key==='ArrowRight'?1:-1))}});
const ink='#172938',teal='#055ce6',amber='#b4c6d6',red='#a84721',steel='#657c92';
const txt=(x,y,s,c=ink,t='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+t+'" fill="'+c+'">'+s+'</text>';
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const ln=(x,y,u,v,c=steel,w=1,ds='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+ds+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(p,c,w=2,ds='')=>'<polyline points="'+p.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+ds+'"/>';
function section(a){
 const s=.271, X=n=>59+n*s,Y=n=>129-n*s, x=X(a.x),y=Y(a.z), w=rev===21?128:117,rot=(a.fold*Math.PI/180),bx=X(a.x+964.5*Math.cos(rot)),by=Y(a.z+964.5*Math.sin(rot)),cx=X(684),cy=Y(-482);
 let z=txt(18,24,'X–Z   /   측면 투영',steel)+txt(510,24,'단위  mm',steel,'end');
 z+=ln(22,cy,510,cy,steel,1,'4 5')+ln(cx,32,cx,284,steel,1,'4 5')+rect(cx-28,cy+16,56,16,ink)+rect(cx-28,cy-5,28-s*w/2,23,ink)+rect(cx+s*w/2,cy-5,28-s*w/2,23,ink);
 z+=rect(X(385),Y(-401),190*s,12,steel)+rect(X(385),Y(-322),9,24,steel)+rect(X(542),Y(-322),9,24,steel);
 z+=path(frames(rev).slice(126,174).map(u=>X(u.x)+','+Y(u.z)),teal,1.8,'4 3');
 z+=path(frames(rev).slice(172,229).map(u=>X(u.noseX)+','+Y(u.noseZ)),teal,1.6,'4 4');
 z+='<g transform="translate('+x+' '+y+') rotate('+(-a.fold)+')">'+rect(1,-11,261,25,amber,2)+rect(17,-6,234,5,'#e3edf8')+Array.from({length:8},(_,i)=>ln(70+i*13,0,75+i*13,12,ink,5)).join('')+ln(32,35,193,14,ink,4)+ln(32,35,32,11,ink,5)+'</g>';
 z+=dot(x,y,16.1,ink)+dot(x,y,11,'#fff')+dot(x,y,4,teal);
 let t=(a.fold-a.pin)*Math.PI/180;
 z+=ln(x,y,x+27*Math.cos(t),y-27*Math.sin(t),red,4);
 z+=dot(X(a.hx),Y(a.hz),5,teal)+ln(X(a.hx)-8,Y(a.hz),X(a.hx)-38,Y(a.hz)-18,teal)+txt(X(a.hx)-40,Y(a.hz)-19,'손잡이',teal,'end');
 z+=ln(22,cy+10,140,cy+10,ink)+txt(22,cy,'축  684 / −482',ink);
 z+=txt(506,53,'접힘 '+num(a.fold)+'°',teal,'end')+txt(506,75,'핀 '+num(a.pin)+'°',red,'end');
 z+=ln(455,281,509,281,ink,2)+txt(453,284,'200',ink,'end');
 return z
}
function railGraphic(a){
 let z=txt(24,26,'지지 기준점과 닫힘 간격',ink)+txt(505,26,ft(f),steel,'end');
 [[a.fork,a.forkSpan,128,'이송 포크'],[a.rail,a.latchSpan,242,'레일 러그']].forEach(([d,w,target,name],i)=>{
 const x=135+i*262,c=d<=.2&&Math.abs(w-target)<=.1?teal:steel,b=32+(w-target)*.36;
 z+=txt(x,58,name,ink,'middle')+rect(x-31,106,62,40,amber,3)+rect(x-b-14,92,14,73,c,3)+rect(x+b,92,14,73,c,3)+ln(x-b-12,94,x+b+12,94,c,7)+txt(x,194,'기준점 거리 '+num(d,2)+' mm',steel,'middle')+txt(x,218,'간격 '+num(w,1)+' / '+target+' mm',ink,'middle')+txt(x,249,c===teal?'닫힘 자세':'확인 중',c,'middle')});
 return z+txt(265,282,'접점 ≤ 0.2 mm  ·  간격 편차 ≤ 0.1 mm  /  개념도',steel,'middle')
}

function build3(){
 const T=THREE,el=$('three'),ren=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.01,50);cam.up.set(0,0,1);
 el.appendChild(ren.domElement);ren.setPixelRatio(Math.min(2,devicePixelRatio));scene.add(new T.HemisphereLight(0xf9fbff,0x99aab0,1.9));
 const sun=new T.DirectionalLight(0xfff8ed,2.25);sun.position.set(3,-4,6);scene.add(sun);
 let a=-1.05,phi=.36,r=3.8,dst=[.68,0,-.34],zoom=false,hide=false,objs=[],drag=null;
 const grid=new T.GridHelper(6,30,0x778ca3,0xd7e1ec);grid.rotation.x=Math.PI/2;grid.position.z=-1.30;scene.add(grid);
 function set(){for(let [obj] of objs){scene.remove(obj);obj.geometry.dispose();obj.material.forEach(m=>m.dispose())}
 objs=window['G'+rev].meshes.map(o=>{
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.verts.flat(),3));let idx=[];
 const materials=o.parts.map(([rgb,tri],i)=>{g.addGroup(idx.length,tri.length,i);idx.push(...tri);return new T.MeshStandardMaterial({color:new T.Color(...rgb),roughness:.62,metalness:.15,flatShading:true,side:T.DoubleSide})});g.setIndex(idx);g.computeVertexNormals();
 const obj=new T.Mesh(g,materials);obj.matrixAutoUpdate=false;scene.add(obj);
 return [obj,o,Object.keys(o.poses).map(Number).reverse()]})}
 function render(k=f){
 if(mode!==1||tab!==0||!el.clientWidth)return;
 let w=el.clientWidth,h=el.clientHeight;if(ren.domElement.clientWidth!==w||ren.domElement.clientHeight!==h||Math.abs(cam.aspect-w/h)>.00001){ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 cam.position.set(dst[0]+r*Math.cos(a)*Math.cos(phi),dst[1]+r*Math.sin(a)*Math.cos(phi),dst[2]+r*Math.sin(phi));cam.lookAt(...dst);
 for(let [obj,o,keys] of objs){
 let mat=o.poses[keys.find(z=>z<=k)];obj.matrix.set(...mat,0,0,0,1);obj.matrixWorldNeedsUpdate=true;
 obj.visible=!(hide&&['robot','bit','jaw'].includes(o.type))}
 ren.render(scene,cam)}
 set();new ResizeObserver(()=>render()).observe(el);
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,a,phi]};
 el.onpointermove=e=>{if(!drag)return;a=drag[2]-(e.clientX-drag[0])*.009;phi=clamp(drag[3]+(e.clientY-drag[1])*.008,-1.44,1.44);render()};
 el.onpointerup=el.onpointercancel=()=>drag=null;
 el.onwheel=e=>{e.preventDefault();r=clamp(r*Math.exp(e.deltaY*.001),.28,7);render()};
 function update(){$('zoom').textContent=zoom?'전체 보기':'받이 확대';$('isolate').textContent=hide?'로봇 표시':'로봇 숨기기';render()}
 $('zoom').onclick=()=>{zoom=!zoom;dst=zoom?[.684,-.365,-.5]:[.68,0,-.34];r=zoom?.83:3.8;if(zoom){a=-1.19;phi=.18;hide=true}else hide=false;update()};
 $('isolate').onclick=()=>{hide=!hide;update()};$('home3').onclick=()=>{a=-1.05;phi=.36;r=3.8;dst=[.68,0,-.34];zoom=hide=false;update()};
 return {render,set}
}
function gauge(w){
 const k=1.32,d=k*59,b=k*w/2,c=w<118?red:teal,x=245,y=123;
 return '<svg class="graph" viewBox="0 0 490 250">'+rect(x-130,y+d,260,26,ink,2)+rect(x-130,94,130-b,d+30,ink,2)+rect(x+b,94,130-b,d+30,ink,2)+dot(x,y,d,c)+dot(x,y,d-5,'#f6f8fc')+dot(x,y,12,c)+ln(x-b,30,x+b,30,c,2)+ln(x-b,25,x-b,91,c)+ln(x+b,25,x+b,91,c)+txt(x,21,w+' mm',c,'middle')+txt(x,95,'Ø118',ink,'middle')+txt(x,166,w<118?'−0.5 / 측':'+5.0 / 측',c,'middle')+txt(245,243,'Y = +345 mm　·　공칭 단면',steel,'middle')+'</svg>'
}
function compare(){
 $('beforeAfter').innerHTML=[20,21].map(v=>{
 const old=v===20,q=RESULT.metrics[v];
 return '<div class="box pad"><div class="between"><h2>'+(old?'원본 20 · 기존 받이':'개선 21 · 분리형 걸림턱')+'</h2><span class="chip">'+q.geometryFrames+' / 162장</span></div>'+gauge(old?117:128)+'<p>'+(old?'부싱 지름이 입구 너비보다 1 mm 큽니다. 양쪽 고리와 측면 부재가 받이에 겹치고 잠금 자세에서 캠이 고정물과 교차합니다.':'입구를 양쪽 합계 11 mm 넓히고 받이 접촉 폭을 바깥쪽 |Y| 338~394 mm로 조정했습니다. 고정 턱과 표시선을 분리했습니다.')+'</p><button data-version="'+v+'">F0279에서 '+(old?'원본':'개선본')+' 3D 보기</button></div>'}).join('');
 document.querySelectorAll('[data-version]').forEach(b=>b.onclick=()=>{revision(+b.dataset.version);goto(279);switchView(1);if(view3&&$('zoom').textContent==='받이 확대')$('zoom').click()});
 $('planform').innerHTML='<h2><span class="fig-id">그림 1.5</span>고정식과 분리식 발판의 점유 범위</h2><p>작업면을 계속 펼쳐 두는 조건과 조립했다가 회수하는 조건을 비교합니다. 두 조건 모두 같은 발판을 씁니다. 기준은 C1 원점에서 발판 메시의 가장 먼 +X 점까지입니다.</p><div class="row"><label class="between">가상 통로 시작선 <output id="boundary"></output></label><input aria-label="가상 통로 시작선" type="range" id="distance" min="800" max="2000" step="10" value="1300"></div><div id="plot" class="graph-plate"></div><p id="spaceResult"></p><p class="small">고정식은 완전히 펼친 자세의 X방향 점유만 비교합니다. 분리식은 F0073~0324의 정수 프레임을 사용합니다. 통로선은 사용자가 바꾸는 가정이며 현장 통행 폭과 전신의 3차원 간섭을 판단하지 않습니다.</p>';
 const samples=window.G21.checks.filter(([k])=>k>=73&&k<=324),peak=samples.find(([k])=>k===279)[1];
 function chart(){let b=+$('distance').value;$('boundary').textContent=b+' mm';
 $('plot').innerHTML=PaperPlots.footprint(samples,peak,b,{small:matchMedia('(max-width:680px)').matches});$('spaceResult').innerHTML='통로선을 넘는 표본　<b>고정식 '+(peak>b?samples.length:0)+'장 · 분리식 '+samples.filter(z=>z[1]>b).length+'장</b> / 252장. 보관 시에는 펼친 상태보다 X방향 점유가 '+num(peak-samples[0][1],1)+' mm 줄어듭니다.'}
 $('distance').oninput=chart;chart();
 $('support').innerHTML='<div class="box pad"><h2>지지구의 동시 닫힘 조건</h2><p>포크·레일 기준점 거리 각 0.2 mm 이내, 포크 폭 128 mm와 러그 폭 242 mm가 각각 ±0.1 mm 이내인 때를 동시에 만족해야 합니다.</p><table><tr><th>구간</th><th>원본</th><th>개선</th></tr><tr><td>왕로</td><td>0장</td><td>F0864~0866</td></tr><tr><td>복귀</td><td>0장</td><td>F1075~1077</td></tr></table><p>각 3개 표본의 첫 시점과 끝 시점은 83.3 ms 떨어져 있습니다. 1/16프레임 간격 578개 보간 표본에서 두 지지구 모두 명목 닫힘을 벗어나는 구간은 개선 후 검출되지 않았습니다.</p><button data-to="865">왕로 보기</button> <button data-to="1076">복귀 보기</button></div><div class="box pad"><h2>표면 접촉과 관통을 나누는 기준</h2><p>고정 지그와 발판·캠의 원시 볼록 부재를 분리축 검사로 비교했습니다. 0.01 mm를 초과해 겹친 부재 쌍이 하나라도 있는 프레임을 한 장으로 셉니다.</p><table><tr><th>표본</th><th>원본</th><th>개선</th></tr><tr><td>조립 162장</td><td>123</td><td>0</td></tr><tr><td>전체 1,440장</td><td>1,371</td><td>0</td></tr><tr><td>추가 ¼프레임 1,389개</td><td>1,185</td><td>0</td></tr></table><p class="small">개선본의 접좌면은 맞닿아 있습니다. 분류 기준은 계산용입니다. 실물 공차, 변형 및 모든 부품 간 동적 충돌은 확인 대상 밖입니다.</p><a href="data/검토결과.csv" download>1,440장 비교표 ↓</a></div>'
}

const inputs=[['왼쪽 축 이동','mm',16,.1],['오른쪽 축 이동','mm',16,.1],['공구 이격','mm',15,.1],['집게 열림 앞당김','프레임',45,1],['핀 회전 부족','°',45,.5]];
const presets=[['기준',[0,0,0,0,0]],['편심',[3,0,0,0,0]],['공구 이탈',[0,0,4,0,0]],['조기 해제',[0,0,0,21,0]],['미회전',[0,0,0,0,20]],['복합',[2,4,6,22,18]]];
$('presets').innerHTML=presets.map(([t],i)=>'<button>'+t+'</button>').join('');
$('knobs').innerHTML=inputs.map(([t,u,max,step],i)=>'<div class="row"><div class="between"><label for="k'+i+'">'+t+'</label><output id="o'+i+'"></output></div><input type="range" min="0" max="'+max+'" value="0" step="'+step+'" id="k'+i+'"></div>').join('');
for(let i=0;i<inputs.length;i++)$('k'+i).oninput=runAI;
buttons('presets').forEach((b,j)=>b.onclick=()=>{presets[j][1].forEach((v,i)=>$('k'+i).value=v);runAI()});
$('clear').onclick=()=>{custom=null;$('upload').value='';$('sourceName').textContent='기본값은 현재 선택한 버전의 좌표입니다.';buttons('presets')[0].click()};
function measure(rows,[l,r,t,adv,loss]){
 let peak=(a,b,fn)=>Math.max(...rows.slice(a-1,b).map(fn)),avg=(a,b,fn)=>rows.slice(a-1,b).reduce((s,q)=>s+fn(q),0)/(b-a+1);
 let angle=q=>q.pin*(1-loss/90);
 return [peak(176,288,q=>q.left+l),peak(176,288,q=>q.right+r),peak(254,278,q=>q.tool+t),avg(254,278,q=>q.tool+t),Math.max(0,peak(127+adv,279+adv,q=>q.gap)-39),peak(127+adv,279+adv,q=>q.grip),Math.abs(90-avg(279,288,angle)),peak(279,288,q=>Math.abs(90-angle(q)))]
}
function predict(x){let w=ML.weights;const layer=(src,m,b)=>b.map((v,k)=>v+src.reduce((s,a,j)=>s+a*m[j][k],0));
 const z=x.map((v,i)=>Math.log1p(Math.min(Math.abs(v),1000)/ML.scale[i]));
 let h=layer(z,w[0],w[1]).map(Math.tanh);return layer(h,w[2],w[3]).map(v=>1/(1+Math.exp(-v)))}
let lastAI;
function runAI(){
 const knobs=inputs.map(([t,u],i)=>{const n=+$('k'+i).value;$('o'+i).value=n+' '+u;return n});act('presets',presets.findIndex(x=>String(x[1])===String(knobs)));
 const x=measure(custom?.rows||frames(rev),knobs),scores=predict(x),values=[Math.max(x[0],x[1]),x[2],x[4],x[6]],limits=[.1,.1,.1,.02],rules=values.map((v,j)=>v>limits[j]),flags=rules.map((v,j)=>v||scores[j]>=.5);
 lastAI={rev,input:custom?.name||'Blender '+rev,knobs,values,scores,rules,flags,labels:ML.classes,scope:'합성 변동에 대한 확인 순서. 실제 안전 판정 아님'};
 $('scores').innerHTML=ML.classes.map((v,i)=>i).sort((a,b)=>Number(flags[b])-Number(flags[a])||scores[b]-scores[a]).map(i=>'<div class="row '+(flags[i]?'warn':'')+'"><div class="between"><b>'+ML.classes[i]+'</b><span>'+(rules[i]&&scores[i]<.5?'규칙 경고 · ':scores[i]>=.5?'AI 후보 · ':'')+num(scores[i],3)+'</span></div><div class="meter"><i style="width:'+scores[i]*100+'%"></i></div></div>').join('');
 $('rules').innerHTML=values.map((v,i)=>'<div class="row between '+(rules[i]?'warn':'')+'"><span>'+['받이 축 편차 최댓값','회전 중 공구 이격','잠금 전 패드 간격 증가','잠금 구간 평균 각도 편차'][i]+'</span><b>'+num(v,3)+' / '+limits[i]+(i===3?'°':' mm')+'</b></div>').join('')+'<p>'+(!flags.some(Boolean)?'네 가지 신호에서 추가 확인 후보가 없습니다. 지그 관통은 별도입니다.':'확인 우선　'+flags.map((v,i)=>v?ML.classes[i]:'').filter(Boolean).join(' · '))+'</p>';
 $('modelInfo').innerHTML='<h2>모델과 시험 조건별 비교</h2><p>실제 추출한 한 동작에 축 이동, 공구 이격, 빠른 해제, 회전 부족을 합성했습니다. 기본 4,096개와 짧은 변동 4,096개를 함께 학습한 2차 신경망(8–16–4)을 브라우저에서 실행합니다. AI와 규칙 중 하나라도 표시하면 검토 대상으로 남깁니다.</p><table><tr><th>합성 평가</th><th>네 가지 판정 모두 일치</th><th>범위</th></tr><tr><td>초기 모델 · 같은 생성 방식</td><td>'+ML.match+' / '+ML.holdout+'</td><td>독립 난수 · 동일 원본</td></tr><tr><td>초기 모델 · 짧은 펄스</td><td>'+ML.stress.neural.match+' / 768</td><td>변동 모양 변경</td></tr><tr><td>짧은 펄스 / 좌표 규칙</td><td>'+ML.stress.rule.match+' / 768</td><td>동일한 추가 시험</td></tr><tr><td>2차 모델 · 새 계단형 신호</td><td>'+ML.final.neural.match+' / 1,536</td><td>미탐 '+ML.final.neural.misses+' · 오탐 '+ML.final.neural.fp+'</td></tr><tr><td>같은 신호 / 기존 규칙</td><td>'+ML.final.rule.match+' / 1,536</td><td>미탐 '+ML.final.rule.misses+' · 오탐 '+ML.final.rule.fp+'</td></tr><tr><td>둘 중 하나라도 표시</td><td>'+ML.final.both.match+' / 1,536</td><td>미탐 '+ML.final.both.misses+' · 오탐 '+ML.final.both.fp+'</td></tr></table><p class="small">초기 모델은 짧은 변동을 많이 놓쳤습니다. 2차 모델은 짧은 변동 학습과 최대 각도 편차를 추가했습니다. 새 평가에서는 별도 난수·구간에 계단형 변동과 잡음을 적용했습니다. 기존 고정 규칙은 0.02°의 각도 기준과 비슷한 규모의 잡음에서도 경고할 수 있습니다. 미탐과 오탐은 4개 신호별 합계입니다. 평가용 이상 신호를 주입한 시나리오와 분류 결과를 비교한 수치이며 현장 정확도는 알 수 없습니다. AI는 영상 픽셀에서 실물 치수를 추정하지 않습니다.</p><details><summary>특징과 비교 창</summary><p>F0176~0288 각 축 편차의 최대, F0254~0278 공구 편차 최대·평균, F0127~0279 패드 간격의 39 mm 초과량·손잡이 중심 오차 최대, F0279~0288 핀 각도의 평균과 90° 차이, 90°에서 가장 멀리 벗어난 편차를 사용합니다. 입력은 이 구간에 맞춘 비교용 신호입니다. 슬라이더는 해당 좌표열만 가상 변경하며 모델의 형상과 물리 동작을 변경하지 않습니다.</p></details>'
}
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{if(file.size>16000000)throw Error();
 const raw=(await file.text()).replace(/^\uFEFF/,'').trim();let rows;
 if(raw[0]==='{'||raw[0]==='['){let x=JSON.parse(raw);rows=x.frames||x}
 else{let [h,...lines]=raw.split(/\r?\n/);let names=h.split(',');rows=lines.map(s=>{let cells=s.split(',');return Object.fromEntries(names.map((name,j)=>[name,cells[j]]))})}
 if(rows.length!==1440)throw Error();
 let data=rows.map((r,j)=>Object.fromEntries(['f','left','right','tool','gap','grip','pin'].map(k=>{if(!['number','string'].includes(typeof r[k])||String(r[k]).trim()===''||!Number.isFinite(+r[k])||Math.abs(+r[k])>1000000||(k==='f'&&+r[k]!==j+1)||(k!=='pin'&&+r[k]<0))throw Error();return [k,+r[k]]})));
 custom={name:file.name,rows:data};$('sourceName').textContent='개인 입력 · '+file.name+' · 1,440행. AI 분석에만 적용됩니다.';buttons('presets')[0].click()
 }catch(err){toast('입력 거부 · 1,440행의 열 이름과 숫자, 프레임 순서를 확인하세요. 기존 입력을 유지합니다.')}e.target.value=''}
const key='shift04-rev21-review-1';let entries=[],volatile=false;
try{entries=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(entries))entries=[]}catch(e){volatile=true}
let toTimer;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toTimer);toTimer=setTimeout(()=>$('toast').hidden=true,4200)}
let pending=null;
function beginNote(sim=false){V.pause();pending=sim?lastAI:null;$('at').textContent='REV '+rev+'　/　'+ft(f)+'　/　'+(sim?'AI 입력 조건':'장면 검토');$('memo').value=sim?'확인 후보　'+(lastAI.labels.filter((x,i)=>lastAI.flags[i]).join(' · ')||'없음'):'';$('note').showModal()}
$('bookmark').onclick=()=>beginNote(tab===2);$('saveSim').onclick=()=>beginNote(true);$('close').onclick=()=>$('note').close();
function persist(){try{localStorage.setItem(key,JSON.stringify(entries));volatile=false}catch(e){volatile=true}
 toast(volatile?'이 탭에만 보관됩니다. JSON을 내려받으세요.':'검토 기록을 저장했습니다.');historyView()}
$('noteform').onsubmit=e=>{e.preventDefault();entries.unshift({date:new Date().toISOString(),rev,f,seconds:sec(f),status:$('status').value,memo:$('memo').value.trim(),sat:m().depth,angle:m().pin,ai:pending});$('note').close();persist();switchtab(3)};
function download(file,data,mime='application/json'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
$('simJson').onclick=()=>download('SHIFT04_AI.json',JSON.stringify(lastAI,null,2));
$('exportJson').onclick=()=>download('SHIFT04_검토기록.json',JSON.stringify(entries,null,2));$('print').onclick=()=>window.print();
$('export').onclick=()=>{let q=x=>'"'+String(x??'').replace(/^[=+@-]/,a=>"'"+a).replaceAll('"','""')+'"';download('SHIFT04_검토기록.csv','\ufeff'+['UTC,버전,프레임,초,상태,메모,SAT최대mm,핀각도,시나리오',...entries.map(x=>[x.date,x.rev,x.f,x.seconds,x.status,x.memo,x.sat,x.angle,JSON.stringify(x.ai)].map(q).join(','))].join('\r\n'),'text/csv;charset=utf-8')};
function historyView(){
 $('persist').textContent=(volatile?'이 탭에서만 보관 중입니다.':'현재 브라우저에만 보관합니다. 다른 장치로 자동 전송되지 않습니다.')+' 중요한 기록은 따로 내려받으세요.';
 $('entries').innerHTML=entries.map((x,i)=>'<div class="entry"><div class="between"><b>'+esc(x.status)+' · REV '+x.rev+' · '+ft(x.f)+'</b><div class="tools"><button data-open="'+i+'">'+(x.ai?'조건 보기':'장면 보기')+'</button><button data-del="'+i+'">삭제</button></div></div><p>'+esc(x.memo)+'</p><small>'+esc(new Date(x.date).toLocaleString('ko-KR'))+(x.ai?'　·　가상 입력 '+esc(x.ai.input)+'　·　'+x.ai.knobs.join(' / '):'　·　핀 '+num(x.angle)+'°　·　SAT '+num(x.sat,3)+' mm')+'</small></div>').join('')||'<p>저장된 기록이 없습니다. 영상에서 프레임을 고른 뒤 상단의 검토 기록을 누르세요.</p>';
 $('entries').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{let x=entries[+b.dataset.open];revision(x.rev);goto(x.f);if(x.ai){if(x.ai.input!=='Blender '+x.rev){toast('별도 입력의 원본 좌표는 저장하지 않습니다. 당시 수치는 JSON에서 확인하세요.');return}custom=null;$('sourceName').textContent='기본 좌표 · '+x.rev;x.ai.knobs.forEach((v,i)=>$('k'+i).value=v);switchtab(2)}});
 $('entries').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('이 검토 기록 한 건을 삭제할까요?')){entries.splice(+b.dataset.del,1);persist()}});
 $('files').innerHTML=[['영암_작업대_조립검토.pdf','A3 두 장'],['media/Review21.mp4','개선 검토 영상 60초'],['media/Assembly21_18s.mp4','조립·회수 18초'],['media/Film20.mp4','원본 20 동작 60초'],['data/검토결과.csv','1,440행 비교표'],['data/motion.csv','원본 좌표 CSV'],['data/rev21/motion.csv','개선 좌표 CSV'],['result.json','검증 수치와 파일 해시']].map(([p,t])=>'<a href="'+p+'" target="_blank" rel="noopener">'+t+' ↗</a>').join('');
 $('methods').innerHTML='<details open><summary>읽는 방법과 한계</summary><p>시간은 (프레임 번호 − 1) ÷ 24입니다. 단면은 작업대 기준 X–Z 투영을 단순화했습니다. 3D는 Blender 원시 메시와 프레임별 변환을 가져왔으며 모서리 가공·조명은 다릅니다. 드래그로 회전하고 휠로 확대할 수 있습니다.</p><p>개선 영상은 수정 대상 465프레임을 다시 렌더하고 기존 975프레임과 같은 타임라인에서 조합했습니다. 웹 영상은 원래 시점과 프레임 수를 유지한 무음본입니다. 지그 외 부재의 모든 간섭·강도·피로·하중·현장 운용성은 보증할 수 없습니다.</p></details>'
}
function sampleIndicator(){
  const row=PaperData.rows[f-127],valid=f>=127&&f<=288;
  $('rawSample').textContent=valid?ft(f)+'   /   원본 '+num(row[1],5)+' mm    ·    개선 '+num(row[2],5)+' mm':ft(f)+'   /   조립 표본 구간 밖';
  PaperPlots.cursor($('depth'),f,rev);
  if(valid){$('depth').setAttribute('aria-valuetext',$('rawSample').textContent)}
}
function paintFigures(){
 const small=matchMedia('(max-width:680px)').matches;
 $('depth').innerHTML=PaperPlots.timeSeries('depth',{small,frame:f});
 $('angleFig').innerHTML=PaperPlots.timeSeries('angle',{small});$('railFig').innerHTML=PaperPlots.rail({small});$('aiFig').innerHTML=PaperPlots.ai({small});
 if($('distance'))$('distance').oninput();
 sampleIndicator()
}
$('depth').onclick=e=>{const n=PaperPlots.fromPointer(e);if(n===null)return;if(mode===2)switchView(0);range(73,324);seek(n)};
$('depth').onkeydown=e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();e.stopPropagation();if(mode===2)switchView(0);range(73,324);seek(clamp(f+(e.key==='ArrowLeft'?-1:1),127,288))};
$('graphExport').onclick=()=>PaperPlots.saveSVG(PaperPlots.timeSeries('depth'),'SHIFT04_1-2_depth');
$('angleExport').onclick=()=>PaperPlots.saveSVG(PaperPlots.timeSeries('angle'),'SHIFT04_1-4_rotation');
$('railExport').onclick=()=>PaperPlots.saveSVG(PaperPlots.rail(),'SHIFT04_1-6_handover');
$('aiExport').onclick=()=>PaperPlots.saveSVG(PaperPlots.ai(),'SHIFT04_1-7_synthetic');
$('filmRefs').innerHTML=[[173,'안착'],[196,'전개'],[279,'잠금'],[292,'집게 열림']].map(([k,t])=>'<button data-fref="'+k+'"><img src="media/Film20/'+ft(k).slice(1)+'.jpg" alt="'+t+' 원본 영상 정지 화면"><span>'+ft(k)+'　'+t+'</span></button>').join('');
$('filmRefs').querySelectorAll('button').forEach(el=>el.onclick=()=>{revision(20);goto(Number(el.dataset.fref))});
matchMedia('(max-width:680px)').addEventListener('change',paintFigures);
jumpMenu();range(73,324);paintFigures();act('revision',1);act('tabs',0);act('viewMode',0);seek(196);historyView();runAI();
const linkParams=new URLSearchParams(location.search);
if(linkParams.get('v')==='20')revision(20);
if(/^\d{1,4}$/.test(linkParams.get('frame')||'')&&+linkParams.get('frame')>=1&&+linkParams.get('frame')<=1440)goto(+linkParams.get('frame'));
if(['1','2','3'].includes(linkParams.get('tab')))switchtab(+linkParams.get('tab'));
