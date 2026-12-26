(() => {
'use strict';
const F=window.FacadeFigures, D=window.RESULT, $=key=>document.getElementById(key), sv=$('graph'), ns='http://www.w3.org/2000/svg';
const esc=x=>String(x??'').replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
const clone=x=>JSON.parse(JSON.stringify(x)), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const fmt=(x,n=1)=>Number.isFinite(x)?x.toLocaleString('ko-KR',{minimumFractionDigits:n,maximumFractionDigits:n}):'–';
const dict={approved:'기존 시연 채택',unknown:'기존 검토 보류',excluded:'기존 시연 제외'};
const fields=['reference','refSource','target','date','measured','evidence','reviewer','memo'];
const sampleImage={sample:true,hash:D.source.hash,file:'perspective.svg',path:D.source.url,width:D.source.width,height:D.source.height};
const today=()=>{const x=new Date();return new Date(x.getTime()-x.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const clock=()=>new Date().toISOString(), sha=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
function toMm(v){const x=Number(v);return Number.isFinite(x)&&x>=.01&&x<=1e7?x:null}
function candidate(id){return D.candidates.find(x=>x.id===id)}
function segment(id){const [x,y,u,v]=candidate(id).box;return [[x,(y+v)/2],[u,(y+v)/2]]}
function fresh(sample){
 return {id:sample?D.selected:'',AB:sample?[[0,1034],[1206,1034]]:null,CD:sample?segment(D.selected):null,reference:sample?'9890':'',refSource:sample?'model':'',target:sample?'유리 구간 004':'',manual:!sample,measured:'',date:'',evidence:'',reviewer:'',memo:'',approval:null};
}
let img=sampleImage,state,log=[],redo=[],view='source',zoom=1,center,mode='',start=null,drag=null,temp=null,editing='',toastTimer,loadToken=0;
let localOK=true;
const size=()=>img.sample?D.rectifiedSize:[img.width,img.height];
const len=p=>p?Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]):0;
function valid(p){return Array.isArray(p)&&p.length===2&&p.every(q=>Array.isArray(q)&&q.length===2&&q.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=size()[i]))&&len(p)>=3}
function project(m,x,y){const w=m[6]*x+m[7]*y+m[8];return [(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]}
function toPhoto(p){return !img.sample?p:project(D.inverse,p[0]/1206,1-p[1]/1280)}
function fromPhoto(p){if(!img.sample)return p;const q=project(D.homography,...p);return [q[0]*1206,(1-q[1])*1280]}
function toView(p){return view==='source'?toPhoto(p):view==='model'?project(D.viewProjection,...p):p}
function back(p){return view==='source'?fromPhoto(p):p}
function distance(p){
 if(!valid(p))return null;
 const [w,h]=img.sample?[D.refMm[0]/1206,D.refMm[1]/1280]:[1,1];
 return Math.hypot(w*(p[0][0]-p[1][0]),h*(p[0][1]-p[1][1]));
}
function metrics(s){
 const ref=toMm(s.reference),actual=toMm(s.measured),base=distance(s.AB),measure=distance(s.CD);
 const estimate=base&&measure&&ref?ref*measure/base:null;
 const delta=estimate&&actual?estimate-actual:null,pct=delta===null?null:delta/actual*100;
 return {estimate,actual,delta,pct};
}
function problem(s){
 const v=metrics(s);
 if(!valid(s.AB))return '기준선 A와 B를 지정하세요.';
 if(!valid(s.CD))return '측정할 구간 C와 D를 지정하세요.';
 if(!v.estimate||!s.refSource)return '유효한 기준 길이와 출처를 입력하세요.';
 if(!s.target.trim())return '측정 대상 이름을 입력하세요.';
 if(!s.manual&&candidate(s.id)?.state!=='approved')return '보류·제외 후보입니다. 경계를 대조하고 측정선을 직접 지정하세요.';
 if(!v.actual)return '실측값을 입력해야 승인할 수 있습니다.';
 if(!s.date||s.date>today()||!/^\d{4}-\d{2}-\d{2}$/.test(s.date))return '실제 측정일을 오늘 또는 과거 날짜로 입력하세요.';
 if(s.evidence.trim().length<3)return '실측 방법과 근거를 3자 이상 기록하세요.';
 if(!s.reviewer.trim())return '검토자 이름 또는 이니셜이 필요합니다.';
 if(Math.abs(v.pct)>5&&s.memo.trim().length<3)return '차이가 5%를 넘어 판단 메모가 필요합니다. 5%는 검토 알림 기준입니다.';
 return '';
}
function signature(s){
 const {approval,...draft}=s;
 return JSON.stringify({sourceHash:img.hash,draft});
}
function isApproved(s){return !!(s.approval&&s.approval.snapshot===signature(s)&&!problem(s)&&s.approval.measuredMm===metrics(s).actual)}
function cleanDraft(s){s.measured='';s.date='';s.evidence='';s.memo='';s.reviewer='';s.approval=null}
function message(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3400)}
function storage(){return 'context-bim.review.v1.'+(img.sample?'study.':'private.')+img.hash}
function persist(){
 try{localStorage.setItem(storage(),JSON.stringify({log,redo}));localOK=true}catch(e){localOK=false}
 $('persistence').textContent=localOK?'사진 제외 · 검토값은 이 브라우저에 저장':'브라우저 저장 불가 · 닫기 전에 검토 기록을 내보내세요.';
}
function record(s,note,field=''){
 if(eq(state,s))return;
 const item={at:clock(),note,s:clone(s)};
 if(editing&&field&&editing===field&&log.length>1)log[log.length-1]=item;
 else log.push(item);
 state=s;editing=field;redo=[];if(log.length>100)log.shift();
 $('confirm').checked=false;persist();render();
}
function revised(diff,note,field=''){
 if(Object.keys(diff).every(k=>eq(state[k],diff[k])))return;
 const s={...clone(state),...diff,approval:null};
 if(isApproved(state))message('입력이 달라져 승인을 해제했습니다. 다시 검토하세요.');
 record(s,note,field);
}
function startPhoto(next){
 if(!img.sample&&img.path!==next.path)URL.revokeObjectURL(img.path);
 img=next;log=[];redo=[];editing='';
 try{const prev=JSON.parse(localStorage.getItem(storage())||'{}');
 if(prev.log?.length&&prev.log.every(it=>it.s&&fields.every(f=>typeof it.s[f]==='string')&&(!it.s.id||candidate(it.s.id))&&['AB','CD'].every(f=>it.s[f]===null||valid(it.s[f])))){log=prev.log;redo=prev.redo||[]}
 }catch(_){}
 if(!log.length)log=[{at:clock(),note:img.sample?'도해 연결':'사진 연결',s:fresh(img.sample)}];
 state=clone(log.at(-1).s);$('confirm').checked=false;$('showAll').checked=false;
 view='source';zoom=1;center=null;mode='';start=temp=drag=null;persist();render();
}
function rewind(dir){
 if(dir<0&&log.length>1)redo.push(log.pop());else if(dir>0&&redo.length)log.push(redo.pop());else return;
 state=clone(log.at(-1).s);editing='';$('confirm').checked=false;stop();persist();render();
}
function stop(){start=temp=drag=null;mode='';draw()}
function setMode(m){
 if(view==='model'){view='source';zoom=1;center=null}
 const next=mode===m?'':m;stop();mode=next;editing='';draw();
}
function setLine(m,pair){
 if(!valid(pair)){message('유효 영역 안에서 3 px 이상 떨어진 두 점을 선택하세요.');return}
 const diff={[m]:pair,measured:'',date:'',evidence:'',memo:'',reviewer:''};
 if(m==='AB'){diff.reference='';diff.refSource=''}
 else {diff.manual=true;if(!state.manual)diff.target='직접 지정한 구간 '+state.id}
 stop();revised(diff,m==='AB'?'기준선 수정':'측정선 수정');
}
function selectCandidate(id){
 if(!img.sample||!candidate(id))return;
 if(state.id===id&&!state.manual)return;
 const s=clone(state);cleanDraft(s);
 Object.assign(s,{id,target:(candidate(id).state==='approved'?'유리 구간 ':'후보 ')+id,CD:segment(id),manual:false});
 stop();record(s,'후보 '+id+' 선택');
}
const viewSize=()=>view==='model'?[1920,1080]:view==='rect'?size():[img.width,img.height];
function draw(){
 $('stage').classList.toggle('rect',view==='rect');$('stage').classList.toggle('private',!img.sample);$('viewNote').hidden=view!=='model';
 const [w,h]=viewSize(),g=$('stage').getBoundingClientRect();
 $('imageLabel').textContent=({source:'투시 도해와 측정 구간',rect:'입면 도해와 측정 구간',model:'모델에 투영한 측정 구간'})[view];
 if(!g.width||!g.height)return;
 $('attribution').textContent=!img.sample?'사용자 사진 · '+size().join(' × ')+' px':isModelLabel();
 function isModelLabel(){
  if(view==='model')return 'Context-BIM · 한국과학기술회관 2관 · 기존 모델 화면 1,920 × 1,080 px';
  return (view==='rect'?'입면 도해':'투시 도해')+' · '+D.source.recordOrigin+' · '+D.source.captureDate+' 좌표 기록';
 }
 if(!img.sample)$('imageLabel').textContent='사용자 사진과 측정 구간';
 let u=w/zoom,v=h/zoom;
 if(!center)center=[w/2,h/2];
 const x=clamp(center[0]-u/2,0,w-u),y=clamp(center[1]-v/2,0,h-v);
 center=[x+u/2,y+v/2];
 const r=Math.max(u/g.width,v/g.height),isModel=view==='model',isRaw=view==='source';
 sv.setAttribute('viewBox',[x,y,u,v].join(' '));
 sv.classList.toggle('edit',!!mode);sv.classList.toggle('pan',zoom>1);
 const path=isRaw?img.path:isModel?'assets/model.png':D.source.rectifiedUrl;
 const points=pts=>pts.map(q=>q.join(',')).join(' ');
 const label=(pt,txt,color,width,offset=0)=>{
  const ww=width*r,hh=21*r;
  return '<g transform="translate('+clamp(pt[0]-ww/2,2*r,w-ww-2*r)+' '+clamp(pt[1]+r*offset-hh/2,2*r,h-hh-2*r)+')"><rect width="'+ww+'" height="'+hh+'" rx="0" fill="'+color+'"/><text x="'+ww/2+'" text-anchor="middle" y="'+r*15+'" fill="white" font-size="'+r*13+'" font-weight="650">'+esc(txt)+'</text></g>';
 };
 let graph='<image href="'+esc(path)+'" width="'+w+'" height="'+h+'"/>';
 if(img.sample&&isRaw)graph+='<polygon points="'+points(D.quad)+'" fill="none" stroke="#fafffc" stroke-dasharray="'+6*r+' '+4*r+'" stroke-width="'+r*1.3+'"/>';
 if(img.sample){
  const cs=$('showAll').checked?[...D.candidates.filter(d=>d.id!==state.id),candidate(state.id)]:[candidate(state.id)];
  for(const d of cs){
   const pts=isModel?d.model:isRaw?d.source:d.photo,act=d.id===state.id;
   const clr=act?'#055ce6':'#fff';
   if(act)graph+='<polygon points="'+points(pts)+'" stroke="#fff" stroke-width="'+3.6*r+'" fill="none"/>';
   graph+='<polygon points="'+points(pts)+'" fill="'+clr+'" fill-opacity="'+(act?.14:.02)+'" stroke="'+clr+'" stroke-width="'+(act?1.9:1.2)*r+'"/>';
   if(act&&(!state.manual||isModel)&&g.width>560)graph+=label([(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2],d.id,'#055ce6',37,view==='rect'?14:-17);
  }
 }
 const pair=(name,ps,clr)=>{
  if(!ps)return '';
  const q=ps.map(toView);let z='';
  if(ps.length>1){
   z+='<polyline points="'+points(q)+'" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="'+4*r+'"/><polyline points="'+points(q)+'" stroke="'+clr+'" stroke-width="'+2.6*r+'"/>';
  }
  for(let i=0;i<q.length;i++){
   const [px,py]=q[i],side=ps.length>1&&q[i][0]>q[1-i][0]?1:-1;
   z+='<g class="point" data-name="'+name+'" data-i="'+i+'"><circle cx="'+px+'" cy="'+py+'" r="'+15*r+'" fill="transparent"/><circle cx="'+px+'" cy="'+py+'" r="'+(g.width<570?3.7:4.8)*r+'" fill="'+clr+'" stroke="white" stroke-width="'+r*1.8+'"/>'+label([px+side*17*r,py],name[i],clr,19,-14)+'</g>';
  }
  return z;
 };
 {
  for(const m of ['AB','CD']){
   const ps=mode===m&&start?[start]:drag?.name===m&&temp?temp:state[m];
   graph+=pair(m,ps,m==='AB'?'#172938':'#055ce6');
  }
 }
 sv.innerHTML=graph;
 document.querySelectorAll('#views button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===view);b.hidden=!img.sample&&b.dataset.v!=='source'});
 $('fit').textContent=Math.round(zoom*100)+'%';$('out').disabled=zoom<=1;$('in').disabled=zoom>=8;
 $('refPick').setAttribute('aria-pressed',mode==='AB');$('measurePick').setAttribute('aria-pressed',mode==='CD');
 $('cancel').hidden=!mode;$('hint').hidden=!mode;
 $('hint').textContent=mode?(start?mode[1]:mode[0])+'점 선택'+(img.sample&&isRaw?' · 흰 점선 안쪽':''):'';
 $('toolsHelp').textContent=isModel?'기존 모델 시점 · 도해에서 편집':mode?'':zoom>1?'빈 곳을 끌어 이동':'선을 고른 뒤 두 점을 찍으세요.';
}
function screen(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse())}
function at(e){
 const p=screen(e),q=back([p.x,p.y]);
 if(!q.every((v,i)=>v>=-.0001&&v<=size()[i]+.0001))return null;
 return q.map((z,i)=>clamp(+z.toFixed(3),0,size()[i]));
}
sv.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||!e.isPrimary)return;
 const node=view==='model'?null:e.target.closest('[data-name]'),p=at(e);
 if(mode){
  if(!p)return message(img.sample?'흰 점선의 정합 범위 안쪽을 선택하세요. 입면 도해에서 더 쉽게 지정할 수 있습니다.':'사진 안을 선택하세요.');
  if(!start){start=p;draw()}else setLine(mode,[start,p]);return;
 }
 if(node){drag={name:node.dataset.name,i:+node.dataset.i,id:e.pointerId};temp=clone(state[drag.name]);sv.setPointerCapture(e.pointerId);e.preventDefault()}
 else if(zoom>1){drag={name:'pan',x:e.clientX,y:e.clientY,c:[...center],id:e.pointerId};sv.setPointerCapture(e.pointerId)}
});
sv.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(drag.name==='pan'){const ratio=sv.getScreenCTM().a;center=[drag.c[0]-(e.clientX-drag.x)/ratio,drag.c[1]-(e.clientY-drag.y)/ratio];draw();return}
 const p=at(e);if(p){temp[drag.i]=p;draw()}
});
sv.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const m=drag.name;
 if(m!=='pan'&&temp&&!eq(temp,state[m]))setLine(m,temp);
 drag=temp=null;draw();
});
sv.addEventListener('pointercancel',()=>{drag=temp=null;draw()});
function zoomTo(z){zoom=clamp(z,1,8);if(zoom===1)center=null;draw()}
$('fit').onclick=()=>zoomTo(1);$('out').onclick=()=>zoomTo(zoom/1.6);$('in').onclick=()=>zoomTo(zoom*1.6);
$('views').onclick=e=>{if(!e.target.dataset.v)return;view=e.target.dataset.v;center=null;zoom=1;stop()};
$('refPick').onclick=()=>setMode('AB');$('measurePick').onclick=()=>setMode('CD');$('cancel').onclick=stop;
$('undo').onclick=()=>rewind(-1);$('redo').onclick=()=>rewind(1);
$('showAll').onchange=draw;
$('sample').onclick=()=>{loadToken++;startPhoto(sampleImage);message('2관 예시의 마지막 기록을 열었습니다.')};
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const token=++loadToken;e.target.value='';
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>32*1024*1024)return message('32 MB 이하의 PNG, JPG, WEBP 사진을 선택하세요.');
 const url=URL.createObjectURL(file);
 try{
  const tempImage=new Image();tempImage.src=url;await tempImage.decode();
  if(tempImage.naturalWidth<8||tempImage.naturalHeight<8||tempImage.naturalWidth*tempImage.naturalHeight>60000000)throw Error('이미지 크기는 8 × 8 px 이상, 6천만 화소 이하로 선택하세요.');
  const hash=await sha(await file.arrayBuffer());if(token!==loadToken)return URL.revokeObjectURL(url);
  startPhoto({sample:false,path:url,file:file.name,hash,width:tempImage.naturalWidth,height:tempImage.naturalHeight});
  if(!state.AB)setMode('AB');
 }catch(err){URL.revokeObjectURL(url);message('사진을 열 수 없습니다. '+err.message)}
};

function coordinates(p,digit=3){
 return p?p.map(row=>row.map(z=>+z.toFixed(digit))):null;
}
function showPoints(){
 $('px').textContent='AB '+fmt(valid(state.AB)?len(state.AB):null)+' · CD '+fmt(valid(state.CD)?len(state.CD):null)+' px';
 $('coordsHelp').textContent=(img.sample?'정면화 평면':'원본 사진')+' 좌측 상단 원점. X는 오른쪽, Y는 아래쪽으로 커집니다. '+size().join(' × ')+' px.';
 $('points').innerHTML=['AB','CD'].map(m=>[0,1].map(i=>'<div><b>'+m[i]+'</b>'+[0,1].map(j=>'<input type="number" inputmode="decimal" aria-label="'+m[i]+' '+['X','Y'][j]+'" id="p'+m[i]+j+'" step="any" placeholder="'+['X','Y'][j]+'" min="0" max="'+size()[j]+'" value="'+(state[m]?.[i][j]??'')+'">').join('')+'</div>').join('')).join('');
}
$('updatePoints').onclick=()=>{
 let diff={};
 for(const m of ['AB','CD']){
  const pair=[0,1].map(i=>[0,1].map(j=>$('p'+m[i]+j).value));
  if(!state[m]&&pair.flat().every(z=>z===''))continue;
  if(pair.flat().some(z=>z===''))return message('각 선마다 네 좌표를 빠짐없이 입력하세요.');
  const p=pair.map(q=>q.map(Number));
  if(!valid(p))return message('선이 화면 범위 안에 있고 길이가 3 px 이상인지 확인하세요.');
  if(!eq(p,state[m]))diff[m]=p;
 }
 if(!Object.keys(diff).length)return message('달라진 좌표가 없습니다.');
 if(diff.AB)Object.assign(diff,{reference:'',refSource:''});
 if(diff.CD)Object.assign(diff,{manual:true,target:state.manual?state.target:'직접 지정한 구간 '+state.id});
 stop();revised({...diff,measured:'',date:'',evidence:'',memo:'',reviewer:''},'좌표로 선 수정');message('좌표 변경으로 확인이 필요한 값을 비웠습니다.');
};
function renderingGate(){
 const approved=isApproved(state), issue=problem(state);
 $('approve').disabled=approved||!!issue||!$('confirm').checked;
 $('approve').textContent=approved?'실측값 승인 완료':'실측값 승인';
 $('confirm').disabled=approved||!!issue;
 if(approved)$('confirm').checked=true;else if(issue)$('confirm').checked=false;
 $('gate').textContent=approved?'승인한 '+fmt(+state.measured,2)+' mm만 연계용 JSON으로 내보낼 수 있습니다. 값을 바꾸면 승인이 해제됩니다.':issue||(!$('confirm').checked?'검토를 마친 뒤 확인란을 선택하세요.':'승인하면 실측값만 연계 대상이 됩니다.');
 $('flag').textContent=approved?'승인됨':metrics(state).actual?'검토 대기':'미승인';$('flag').classList.toggle('ok',approved);
}
function render(){
 const v=metrics(state),custom=!img.sample;
 $('site').textContent=custom?'사용자 사진':'Context-BIM';
 $('caption').textContent=custom?img.file:'한국과학기술회관 2관 · 도로측 유리 구간';

 $('sample').hidden=!custom;
 document.querySelector('#views [data-v=source]').textContent=custom?'사용자 사진':'투시 도해';
 $('files').hidden=custom;
 $('assumption').textContent=custom?'한 평면과 동일한 배율을 전제로 합니다.':'기존 모델의 가로 9,890 mm와 세로 10,500 mm를 기준으로 정면 도해 1,206 × 1,280 px의 두 축을 보정했습니다.';
 $('derivation').textContent=(!custom&&eq(state.AB,fresh(true).AB)&&state.refSource==='model'&&state.reference==='9890'&&valid(state.CD)&&state.CD[0][1]===state.CD[1][1])?'9,890 × '+fmt(len(state.CD),3)+' / 1,206 ≈ '+fmt(v.estimate,2)+' mm':'';
 const approved=isApproved(state);
 $('printSummary').innerHTML='<strong>'+esc(state.target||'측정 대상')+'　·　'+(approved?'승인됨':v.actual?'검토 대기':'미승인')+'</strong>　추정 길이 '+(v.estimate?fmt(v.estimate,2)+' mm':'계산 전')+'　/　실측 '+(v.actual?fmt(v.actual,2)+' mm':'미입력')+'<br>기준 길이 '+(toMm(state.reference)?fmt(+state.reference,2)+' mm':'미입력')+'　·　'+esc([...$('refSource').options].find(item=>item.value===state.refSource)?.textContent||'출처 미확인')+'　·　'+(custom?'같은 평면 · 동일 배율을 전제로 한 추정':'개인 검토용 · 모델 및 현장 치수 확인은 별도');
 $('archive').hidden=custom;$('customPanel').hidden=!custom;
 $('reviewTitle').textContent=state.target||'측정 대상';
 $('targetLabel').hidden=!state.manual;
 $('estimate').textContent=fmt(v.estimate,1);$('compact').textContent=fmt(v.estimate,1);
 $('delta').textContent=v.pct===null?(v.actual?'기준 미입력':'실측 미입력'):(v.pct>0?'+':'')+fmt(v.delta,1)+' mm  /  '+(v.pct>0?'+':'')+fmt(v.pct,1)+'%';
 $('delta').classList.toggle('error',Math.abs(v.pct)>5);
 $('memoHint').textContent=Math.abs(v.pct)>5?'필수 · 5% 초과':'선택';
 $('basis').textContent=state.refSource==='model'?'기존 모델의 가로 길이를 기준으로 추정했습니다.':custom?'한 평면·동일 배율 가정입니다. 원근과 렌즈 왜곡은 보정하지 않습니다.':'유리면 네 점을 기준으로 변환한 입면 도해에서 길이 비율을 계산합니다.';
 fields.forEach(f=>{if($(f).value!==state[f])$(f).value=state[f]});
 $('refSource').querySelector('[value="model"]').disabled=custom||!eq(state.AB,fresh(true).AB)||state.reference!=='9890';
 $('histNum').textContent=log.length-1;$('undo').disabled=log.length<2;$('redo').disabled=!redo.length;
 if(!custom){
  const d=candidate(state.id);
  buildPlots();
  $('candTitle').textContent='후보 '+d.id;$('candTag').textContent=dict[d.state];
  $('score').textContent='선택 '+d.id+'　/　'+d.score.toFixed(3)+'점';
  $('candSpan').textContent='정면 도해의 후보 폭 '+fmt(d.box[2]-d.box[0],3)+' px';
  const concise={
   approved:'기존 시연에서 원본과 보정 화면을 대조해 유리가 이어지는 경계를 골랐습니다. 출입문인지 개폐창인지는 확인되지 않았습니다.',
   excluded:'하나의 후보가 불투명 패널과 여러 유리 띠를 함께 포함해 단일 개구부에서 제외했습니다.',
   unknown:'사진 가장자리에서 잘렸거나 반사로 생긴 내부 구획일 수 있어 경계를 확정하지 않았습니다.'
  };
  $('reason').textContent=(concise[d.state]||d.reason)+(state.manual?' 현재 측정선은 직접 지정한 구간입니다.':'');
  $('reason').title=d.reason;
 }
 showPoints();renderingGate();draw();
}
$('choices').onclick=e=>{if(e.target.dataset.id)selectCandidate(e.target.dataset.id)};
$('confirm').onchange=renderingGate;
$('approve').onclick=()=>{
 if(problem(state)||!$('confirm').checked||isApproved(state))return;
 if(fields.some(k=>$(k).value!==state[k]))return message('입력값을 다시 확인하세요.');
 const s=clone(state);s.approval={snapshot:signature(s),measuredMm:metrics(s).actual,actor:s.reviewer.trim(),at:clock()};
 record(s,'실측값 승인');message('이 버전의 실측값을 승인했습니다.');
};
const fieldLabels={reference:'기준 길이',refSource:'기준 출처',target:'측정 대상',measured:'실측값',date:'실측일',evidence:'실측 근거',reviewer:'검토자',memo:'판단 메모'};
fields.forEach(k=>{
 const f=$(k);
 f.addEventListener('input',()=>{
  let diff={[k]:f.value};
  if(k==='reference'&&state.refSource==='model'&&f.value!=='9890')diff.refSource='';
  revised(diff,fieldLabels[k]+' 수정',k);
 });
 f.addEventListener('blur',()=>editing='');
});
$('date').max=today();
function modal(title,html){
 $('dialogTitle').textContent=title;$('bodyBox').innerHTML=html;
 if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;
}
$('close').onclick=()=>$('dlg').close();
function when(v){return new Date(v).toLocaleString('ko-KR',{hour12:false})}
$('history').onclick=()=>{
 const list=log.map((e,i)=>'<li>'+(i===log.length-1?'<strong class="ok" style="float:right">현재</strong>':'<button data-restore="'+i+'">복구</button>')+'<b>'+esc(e.note)+'</b> · '+esc(e.s.target||'대상 미지정')+'<div>'+when(e.at)+'</div><div class="small">추정 '+fmt(metrics(e.s).estimate)+' mm　/　실측 '+fmt(metrics(e.s).actual)+' mm　/　'+(isApproved(e.s)?'승인됨':'미승인')+'</div></li>').reverse().join('');
 modal('변경 이력','<p>현재 자료에 연결된 검토값을 최대 100개 보관합니다. 사진은 저장하지 않습니다. 복구하면 선택한 버전의 좌표와 검토 정보가 한 기록으로 추가됩니다.</p><div><button id="resetOne">처음 상태로</button><button id="clearOne">이 자료의 기록 지우기</button></div><ol>'+list+'</ol>');
 $('resetOne').onclick=()=>{stop();record(fresh(img.sample),'초기 상태로 변경');$('dlg').close()};
 $('clearOne').onclick=()=>{
  if(!confirm('이 자료의 실측과 승인 이력을 모두 지웁니다. 계속할까요?'))return;
  try{localStorage.removeItem(storage())}catch(_){}
  log=[{at:clock(),note:img.sample?'도해 연결':'사진 연결',s:fresh(img.sample)}];redo=[];state=clone(log[0].s);editing='';$('confirm').checked=false;stop();persist();render();$('dlg').close();
 };
 $('bodyBox').querySelectorAll('[data-restore]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.restore;const s=clone(log[i].s);if(!isApproved(s))s.approval=null;
  stop();record(s,'버전 복구 · '+when(log[i].at));$('dlg').close();message('선택한 기록으로 돌아왔습니다.');
 });
};
function geometry(s){
 return {coordinateSystem:img.sample?'rectified-image-px':'input-image-px',sizePx:size(),AB:s.AB,CD:s.CD,sourceAB:s.AB?coordinates(s.AB.map(toPhoto),6):null,sourceCD:s.CD?coordinates(s.CD.map(toPhoto),6):null,modelViewportSize:img.sample?[1920,1080]:null,modelViewportAB:img.sample&&s.AB?coordinates(s.AB.map(p=>project(D.viewProjection,...p)),6):null,modelViewportCD:img.sample&&s.CD?coordinates(s.CD.map(p=>project(D.viewProjection,...p)),6):null};
}
function sourceMeta(s){
 return {file:img.file,sha256:img.hash,sourcePx:[img.width,img.height],siteId:img.sample?D.siteId:null,buildingId:img.sample?D.buildingId:null,faceId:img.sample?D.faceId:null,
        candidateId:s.id&&!s.manual?candidate(s.id).uid:null,method:s.manual?'manual':'Grounding DINO Tiny · archived review',modelRevision:img.sample?D.modelRevision:null,
        priorState:s.id?candidate(s.id).state:null,source:img.sample?D.source.source:'사용자 사진',sourceType:img.sample?'schematic':'input-image',captureMonth:img.sample?D.source.captureDate:null,
        transform:img.sample?{homography:D.homography,viewProjection:D.viewProjection,quad:D.quad,rectifiedSize:D.rectifiedSize,modelAssumptionMm:D.refMm}:null};
}
function review(s){
 const m=metrics(s);return {schema:'context-bim.review/1',source:sourceMeta(s),geometry:geometry(s),name:s.target,referenceSource:s.refSource,referenceMm:toMm(s.reference),estimatedMm:m.estimate,observedMm:m.actual,
 discrepancyMm:m.delta,discrepancyPct:m.pct,measuredAt:s.date||null,evidence:s.evidence,reviewer:s.reviewer,note:s.memo,approval:isApproved(s)?{actor:s.approval.actor,at:s.approval.at}:null,approvedValueMm:isApproved(s)?m.actual:null};
}
function handoff(s){
 if(!isApproved(s))return null;
 return {schema:'context-bim.approved-dimension/1',source:sourceMeta(s),geometry:geometry(s),name:s.target,
 approvedValueMm:s.approval.measuredMm,fieldDate:s.date,evidence:s.evidence,approvedBy:s.approval.actor,approvedAt:s.approval.at,note:s.memo,scope:'Human-reviewed field value. No automatic model edit.'};
}
function save(content,filename,type='application/json'){
 const href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}));
 const a=document.createElement('a');a.href=href;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
}
function csv(items){
 const cell=x=>{const s=x==null?'':typeof x==='object'?JSON.stringify(x):String(x);return '"'+(typeof x==='string'&&/^\s*[=+\-@]/.test(s)?"'":"")+s.replace(/"/g,'""')+'"'};
 const head=Object.keys(items[0]);return '\ufeff'+[head,...items.map(i=>head.map(k=>i[k]))].map(r=>r.map(cell).join(',')).join('\r\n');
}
$('export').onclick=()=>{
 const now=review(state),valid=!!handoff(state),name='CBIM_'+img.hash.slice(0,10)+'_'+(state.manual?'manual':state.id);
 modal('검토 기록 내보내기','<h3>'+esc(now.name||'측정 대상')+'</h3><p>추정 길이 '+fmt(now.estimatedMm,2)+' mm　/　실측 '+fmt(now.observedMm,2)+' mm</p><button id="json">검토 기록 JSON</button><button id="csv">이력 CSV</button><p>검토 기록에는 근거와 검토자 입력이 포함됩니다. 이미지는 포함하지 않습니다. 미승인 치수는 승인 필드가 비어 있습니다.</p><hr><h3>승인한 값만 연계</h3><p id="pubState">'+(valid?'승인한 실측값 '+fmt(now.approvedValueMm,2)+' mm만 전달합니다.':'승인된 치수가 없습니다. 실측 근거를 입력하고 승인한 뒤 내보낼 수 있습니다.')+'</p><button class="primary" id="send" '+(valid?'':'disabled')+'>BIM 연계용 JSON</button><p>직접 적용하지 않습니다. 모델 담당자가 요소 식별자와 좌표를 대조한 뒤 반영하세요.</p>');
 $('json').onclick=()=>save(JSON.stringify(review(state),null,2),name+'_review.json');
 $('csv').onclick=()=>save(csv(log.map(e=>({at:e.at,change:e.note,...review(e.s)}))),name+'_history.csv','text/csv');
 $('send').onclick=()=>{const h=handoff(state);if(!h)return;save(JSON.stringify(h,null,2),name+'_approved.json')};
};
$('sourceButton').onclick=()=>{
 const s=sourceMeta(state),g=geometry(state);
 modal('자료와 계산 근거','<h3>'+esc(s.file)+' · '+s.sourcePx.join(' × ')+' px</h3><p>'+esc(s.source)+'　'+(s.captureMonth||'')+'</p><code>SHA-256　'+esc(s.sha256)+'</code>'+
  (img.sample?'<p>카카오 로드뷰에서 기록한 후보 좌표를 공개용 도해에 표시했습니다. 네 모서리를 대응시킨 입면 도해의 좌표로 계산합니다. 2026년 11월 13일의 탐지와 검토 기록을 재사용했습니다.</p><p>대상 면　'+esc(s.faceId)+'<br>대상 후보　'+esc(s.candidateId||'직접 지정')+'</p>':'<p>선택한 파일의 로컬 사본을 브라우저에서만 엽니다. 사진 파일은 저장하지 않으므로 같은 사진을 다시 선택해야 이력을 불러올 수 있습니다.</p>')+
  '<h3>'+(img.sample?'투시 도해':'사용자 사진')+' 좌표 · px</h3><code>AB　'+esc(JSON.stringify(g.sourceAB))+'<br>CD　'+esc(JSON.stringify(g.sourceCD))+'</code>'+
  (img.sample?'<h3>기존 모델 화면 투영 · px</h3><code>CD　'+esc(JSON.stringify(g.modelViewportCD))+'</code><p>후보 001의 모서리 네 곳으로 화면 변환을 구하고, 나머지 열 개 후보의 모서리 40곳을 대조했습니다. 최대 잔차 '+D.metrics.maxModelViewPx.toFixed(7)+' px는 기존 시연 화면 좌표의 재현 오차입니다. 세계 좌표나 BIM 객체 위치를 판정하지 않습니다.</p>':'')+
  '<h3>길이와 차이 계산</h3><p>추정 길이 = 기준 길이 × CD 길이 / AB 길이<br>실측 대비 차이 = (추정 길이 − 실측 길이) / 실측 길이 × 100</p><p>'+
  (img.sample?'기존 모델에서 폭 9,890 mm와 높이 10,500 mm를 가정해 X와 Y의 단위 비율을 맞췄습니다. 정면화 좌표는 1,206 × 1,280 px입니다. 44개 모서리를 투시 도해 좌표로 되돌릴 때 최대 좌표 차이는 '+D.metrics.maxBackProjectionPx.toFixed(7)+' px입니다. 이 수치는 기존 변환의 재현성만 나타냅니다. 실제 건물의 정확도가 아닙니다.':'한 평면에서 기준선과 측정선의 픽셀 길이를 비교합니다. 두 점만으로 사진의 왜곡과 서로 다른 깊이를 보정할 수 없습니다.')+
  '</p><p>차이 5% 초과 시 검토 메모를 요청합니다. 이는 이 도구의 검토 기준이며 공사 허용오차가 아닙니다.</p><button id="sourceJson">지표와 출처 저장</button>');
 $('sourceJson').onclick=()=>save(JSON.stringify(img.sample?D:{source:s,geometry:g},null,2),'context_evidence.json');
};
// The recorded detection scores stay separate from any manually edited geometry.
let plotKey='',barWidth=0,printing=false;
function buildPlots(){
 if(!state||!img.sample)return;
 const width=printing?850:Math.round($('scorePlot').getBoundingClientRect().width);
 if(!width)return;
 const g=F.geometry(width,D.candidates.length);
 const key=g.w+'|'+state.id+'|'+printing;
 if(key!==plotKey){
  plotKey=key;
  $('scorePlot').innerHTML=F.plot(D,state.id,g.w);
  if(!$('choices').children.length){
   for(const row of D.candidates){
    const b=document.createElement('button');
    b.type='button';b.dataset.id=row.id;b.dataset.state=row.state;
    const label='후보 '+row.id+', 탐지 점수 '+row.score.toFixed(3)+', '+dict[row.state];
    b.setAttribute('aria-label',label);b.title=label;b.setAttribute('aria-controls','graph');
    $('choices').append(b);
   }
  }
  [...$('choices').children].forEach((b,i)=>{
   const a=g.start+g.band*i;
   Object.assign(b.style,g.compact?{
    top:100*a/g.h+'%',height:100*g.band/g.h+'%',width:'100%',left:'0'
   }:{
    left:100*a/g.w+'%',width:100*g.band/g.w+'%',height:'100%',top:'0'
   });
   b.setAttribute('aria-pressed',b.dataset.id===state.id);
  });
 }
 const w2=printing?430:Math.round($('overlapPlot').getBoundingClientRect().width);
 if(w2&&w2!==barWidth){
  barWidth=w2;
  $('overlapPlot').innerHTML=F.bars(D,w2);
 }
}
$('allImage').innerHTML=F.overlap(D,false);
$('selImage').innerHTML=F.overlap(D,true);
$('plotSvg').onclick=()=>save(F.plate(D,state.id),'KOFST_candidates_'+state.id+'.svg','image/svg+xml');
$('plotCsv').onclick=()=>save(csv(D.candidates.map(d=>({
 candidate_id:d.uid, score:d.score, presentation_state:dict[d.state], review_date:D.reviewBasis.date,
 rectified_x1_px:d.box[0], rectified_y1_px:d.box[1], rectified_x2_px:d.box[2], rectified_y2_px:d.box[3],
 rectified_width_px:+(d.box[2]-d.box[0]).toFixed(3), reason:d.reason
}))),'KOFST_candidates.csv','text/csv');
$('print').onclick=()=>window.print();
window.addEventListener('beforeprint',()=>{printing=true;buildPlots();draw()});
window.addEventListener('afterprint',()=>{printing=false;buildPlots();draw()});
const plotObserver=new ResizeObserver(buildPlots);
plotObserver.observe($('scorePlot'));plotObserver.observe($('overlapPlot'));
new ResizeObserver(()=>{if(state)draw()}).observe($('stage'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode)stop()});
startPhoto(sampleImage);
// Follow a link from the research index only when no existing inspection would be replaced.
const requestedFace=(location.hash.match(/^#candidate-(00[456])$/)||[])[1];
if(requestedFace && state.id!==requestedFace){
 if(log.length===1 && redo.length===0 && !state.manual && !state.measured && !state.approval && !state.memo && state.id===D.selected) selectCandidate(requestedFace);
 else message('기존 검토 기록을 유지했습니다. 도판에서 본 '+requestedFace+'번은 후보 목록에서 선택하세요.');
}
})();
