'use strict';
// The values come from IFC tessellations read back with IfcOpenShell, rounded to mm.
const sheets = window.assemblyHall.map(({version, bounds_mm: g}) => {
  const width = g['D-01R'][0][0] - g['D-01L'][1][0];
  const unit = g['M-01'][1][0] - g['M-01'][0][0];
  const beam = g['B-02'][0][2];
  const crown = g['P-02'][1][2];
  const panel = g['CP-03'][0][0];
  const edge = g['M-03'][1][0];
  return {version, diameter:crown-g["P-02"][0][2], unit, beam, crown, panel, edge, actual: [width,beam-crown,panel-edge]};
});
const key = id => document.getElementById(id);
const f = n => Math.abs(n).toLocaleString('ko-KR');
const defaults = [200,100,1000];
const levels = defaults.slice();
const names = ['A　/　D-01 × M-01','B　/　P-02 × B-02','C　/　CP-03 × M-03'];
const prompts = ['장비 양쪽 여유 · 한쪽 기준','배관 상단의 목표 이격','필요한 정비 폭'];
const units = ['평면 유효폭','수직 이격','평면 정비 폭'];
let version = 1, selected = 1;
function describe(n, i) {
  if (i !== 1) return f(n)+' mm';
  return (n<0 ? '겹침 ' : '이격 ')+f(n)+' mm';
}
function crossSection(g,i,n,t) {
  const accent = '#d34216',ink = '#34434b';
  const rect = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const note = (x,y,txt,c=ink) => `<text x="${x}" y="${y}" fill="${c}" text-anchor="middle">${txt}</text>`;
  const dash = (x1,y1,x2,y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${accent}" stroke-width="1.4" stroke-dasharray="5 3"/>`;
  let art;
  if (i===1) {
    const cy=27+(n+g.diameter/2)*.14;
    art = rect(14,6,332,21,ink)+note(63,21,'B-02','white')+
      rect(34,27,180,t*.14,'#fadece')+dash(34,27+t*.14,214,27+t*.14)+
      `<circle cx="127" cy="${cy}" r="${g.diameter*.07}" stroke="${accent}" stroke-width="2" fill="#faab80" fill-opacity=".66"/>`+
      note(127,cy+4,'P-02')+note(283,54,'보 하단 기준')+note(283,72,'목표 이격 '+f(t),accent);
  } else if (i===0) {
    const edge=122+(n-g.unit)*.15;
    art=rect(10,13,112,70,ink)+rect(edge,7,49,82,ink)+
      rect(122,13,t*.3,70,'#faceaf88')+dash(122+t*.3,7,122+t*.3,89)+
      note(66,52,'장비 우측','white')+note(edge+24,52,'문틀','white')+
      note(304,41,'한쪽 여유')+note(304,61,f((n-g.unit)/2)+' mm',accent);
  } else {
    const edge=85+n*.1;
    art=rect(10,13,75,70,ink)+rect(edge,13,60,70,ink)+
      rect(85,13,t*.1,70,'#faceaf88')+dash(85+t*.1,7,85+t*.1,89)+
      note(47,52,'M-03','white')+note(edge+30,52,'CP-03','white')+
      note(313,41,'목표 폭')+note(313,61,f(t),accent);
  }
  key('section').innerHTML=art;
}
function recalculate() {
  const g = sheets[version];
  const i = selected, n = g.actual[i], t = levels[i], target = i===0 ? g.unit+2*t : t;
  crossSection(g,i,n,t);
  key('tag').textContent = names[i]+'　/　'+units[i];
  key('measure').textContent = describe(n,i);
  key('formula').textContent = [
    '장비 폭 '+f(g.unit)+' + 여유 '+f(t)+' × 2 = 필요 폭 '+f(target),
    '보 하단 '+f(g.beam)+' − 배관 상단 '+f(g.crown)+' = '+(n<0?'−':'')+f(n),
    '제어반 시작점 '+f(g.panel)+' − 설비 끝점 '+f(g.edge)+' = '+f(n)
  ][i]+' mm';
  key('decision').textContent = '가정 기준 '+f(target)+' mm'+(n===target?'와 일치':'보다 '+f(n-target)+' mm '+(n<target?'부족':'여유'));
  key('decision').classList.toggle('fail',n<target);
  key('amount').textContent = f(t)+' mm';
  key('threshold').setAttribute('aria-valuetext',f(t)+' mm');
}
function update() {
  const g = sheets[version];
  const status = version ? '수정안' : '초기안';
  key('sheet').textContent = g.version+'　'+status;
  key('image').src = version ? 'preview.svg':'initial.svg';
  key('image').alt = status+' 축측도. A 반입구, B 배관, C 제어반 옆 정비 공간.';
  document.querySelectorAll('[data-ver]').forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.ver)===version));
  document.querySelectorAll('[data-item]').forEach((button,i)=>{
    button.setAttribute('aria-pressed',i===selected);
    button.querySelector('b').textContent=describe(g.actual[i],i);
  });
  key('prompt').textContent=prompts[selected];
  key('threshold').max=[500,350,1800][selected];
  key('threshold').value=levels[selected];
  recalculate();
}
document.querySelectorAll('[data-ver]').forEach(button=>button.addEventListener('click',()=>{
  version=Number(button.dataset.ver);
  update();
}));
document.querySelectorAll('[data-item]').forEach(button=>button.addEventListener('click',()=>{
  selected=Number(button.dataset.item);
  update();
}));
key('threshold').addEventListener('input',event=>{
  levels[selected]=Number(event.target.value);
  recalculate();
});
key('reset').addEventListener('click',()=>{
  defaults.forEach((n,i)=>levels[i]=n);
  update();
});
key('print').addEventListener('click',()=>window.print());
update();
