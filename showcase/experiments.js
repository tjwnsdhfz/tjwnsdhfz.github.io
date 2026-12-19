import {brief,method,factory} from "./case-notes";
import {$,all,lead,out,fig} from "./tools";
import {works} from "./projects";
import {detections} from "./data";
import {Energy} from "./energy";
function detail(w){
 const next=works[+w.no%3];
 return `<article class="wrap case ${w.id}"><div class="path spread"><a href="#works">← 프로젝트 목록</a><span>${w.no} / 03</span></div>
 ${brief(w)}
 ${w.id==='datum'?b2Overview+method(w)+'<h2 class="older">이전 실험 <small>별도 모델과 데이터</small></h2>'+factory:''}
 <section id="lab">${[datumBody,contextBody,hilluBody][w.no-1]()}</section>
 ${w.id==='datum'?'':method(w)}
 <a href="#${next.id}" class="next spread"><div><span class="label">Next project　/　${next.no}</span><h2>${next.title} →</h2></div><img alt="" src="assets/${next.id==='datum'?'b2-revit-sm':next.id}.webp"></a></article>`
}
const b2Overview=`<section class="b2-main">
  <div><span class="label">B2 / 864㎡　·　생산 셀 3 → 5개</span>
  <h2>더 저렴한 공사, 더 늦은 가동</h2>
  <p>간섭을 만든 시험안에서 문 폭을 2,600에서 2,900 mm로 넓히고 덕트 하단을 350 mm 올린 안은 원안보다 약 437만 원 저렴합니다. 공기는 54일에서 59일로 늘어납니다.</p>
  <p>기존 생산을 중단하지 않으면 조정안이 앞섭니다. 양쪽 공기의 약 29.4%를 넘겨 생산을 중단하면 원안이 앞섭니다.</p>
  <a href="factory/b2.html#decision" class="line">원안과 조정안 6개 대조 ↗</a></div>
  <a href="factory/b2.html" aria-label="B2 시연과 검토표 보기"><img src="assets/b2-revit.webp" width="1700" height="1148" alt="조립 셀 다섯 곳과 반입문, 급기 덕트가 보이는 Revit 모델"></a></section>
  <div class="audit b2delta"><h3>원안 유지가 가능하다면</h3>
  <table><caption>5년간 제조사 세전 순현재가치 · 백만 원. 기존 생산 중단 기간을 각 안의 공기 대비 같은 비율로 가정했습니다.</caption>
  <thead><tr><th scope="col">중단 비율</th><th scope="col">원안</th><th scope="col">영상 조정안</th><th scope="col">우선 검토</th></tr></thead>
  <tbody><tr><th scope="row">100%</th><td>101.03</td><td>97.27</td><td class="winner">원안</td></tr><tr><th scope="row">50%</th><td>129.79</td><td>128.69</td><td class="winner">원안</td></tr><tr><th scope="row">0%</th><td>158.55</td><td>160.11</td><td class="winner">조정안</td></tr></tbody></table>
  <p class="note">가정 단가와 생산 조건으로 계산한 투자 비교입니다. 실제 발주·절감액은 확인하지 않았습니다. 원안을 제외하고 전면 중단을 가정하면 59일 안이 앞서지만, 기한을 57일로 줄이면 지지대를 미리 제작하는 안이 앞섭니다.</p></div>`;
function datumBody(){return lead('02','신암초 · R73 / R74','신암초 설계 과제에서 만난 배관 문제','단면에서 벽의 끝과 관의 바깥쪽을 비교해 보세요. 53번 환수관의 반지름은 15.875 mm로, 중심에서 벽까지 거리인 9.1797 mm보다 큽니다. 수정본에서는 관과 양쪽 부속이 함께 움직였습니다.')+
 `<div class="lab dg"><div id="sectionView"></div><div class="controls"><div class="label">Case 053　/　단면</div>
 <div class="options"><button data-shift="0" aria-pressed="true">R73 수정 전</button><button data-shift="120" aria-pressed="false">R74 수정 후</button></div>
 <div id="gap" class="measure" aria-live="polite"></div>
 <label for="move">Y 방향 이동 거리 <output id="offset"></output></label><input type="range" id="move" min="0" max="120" step="1" value="0">
 <p class="muted" id="moveNote"></p>${out('datum/Revit-3D.html#53','원본 형상 3D로 비교','line')}</div></div>
 <p class="note">53번 배관 269366과 벽 268531의 좌표를 이용한 국부 단면입니다. 이동 중에는 배관을 평행 이동한 가정을 보여줍니다. 120 mm는 R74에 기록된 이동량이며 AI가 구한 최솟값은 아닙니다.</p>
 ${lead('03','Validation','69건을 맞혔지만 옮겨야 할 4건은 모두 놓쳤습니다.','벽과 직선 배관 73쌍을 대상으로 가장 비슷한 한 사례를 찾는 분류기(1-NN)를 시험했습니다. 비교 자료에서 무엇을 제외할지 바꾸면, 같은 53번 배관에 대한 제안도 달라집니다.')}
 <div class="trial"><div class="options"><button data-test="pair" aria-pressed="false">현재 한 쌍만 제외</button><button data-test="wall" aria-pressed="true">같은 벽 전체 제외</button></div><div id="testResult" aria-live="polite"></div></div>
 <p class="note">검증 기록을 재구성했습니다. 경로 변경 4건이 모두 같은 벽에 몰려 있어 한 건씩 제외하면 유사 사례가 그대로 남습니다. 각도 규칙도 이 자료를 보고 정했으므로 새 건물에서 다시 시험해야 합니다.</p>
 <div class="audit"><h3>모두 관통으로 답해도 69건이 일치합니다.</h3>
 <p>73건 중 69건은 관통 검토였습니다. 각도 규칙과 AI가 다르게 판단한 4건을 보류하면 69건을 제안하고 4건은 사람이 재검토하게 됩니다. 별도 합성 사례에서는 두 방법 모두 개구 금지 조건을 놓쳤습니다.</p>
 <div class="links"><a class="primary" href="review/">42번·53번 모의 설계 질의서 ↗</a><a class="line" href="review/#compare">학교 73건과 합성 12건 비교 ↗</a></div></div>
 <div class="split block"><h2>원본 비교 자료</h2><div><p>Revit에서 기존 113쌍의 부재가 서로 겹친 부피를 대조했습니다. R73에서 모두 양수였고 R74에서 모두 0이었습니다. 표시용 요소 1쌍이 포함되며 새 우회 부재 16쌍은 R74에서 따로 검사했습니다.</p><p class="note">R73과 R74는 학교 설계과제의 두 버전입니다. 공장 적용, 시공 승인과 보온재 여유는 검증하지 않았습니다.</p>
 <div class="sources">${out('datum/DatumGuard-Sinam.html','AI 검토 · 113쌍')}${out('datum/Revit-3D.html#42','42번 벽 관통')}${out('datum/Revit-3D.html#87','87번 우회')}<a href="datum/Revit-solid.csv" download>검사표 CSV ↓</a></div></div></div>
 <details class="more"><summary>별도 프로젝트　 /　 공개 CAD 도구와 단위 실험</summary><p>다른 작업에서는 CAD 도면 파일을 다시 읽어 치수와 연결 상태를 확인하는 기능을 기획했습니다. 아래 합성 도면과 단위 실험은 신암초 Revit 사례와 별개입니다.</p><div class="duo">${fig('projects/datumguard-architecture.png','합성 평면 · 외곽선과 실 개수 비교')}${fig('projects/datumguard-piping.png','합성 배관 · 연결과 이격 비교')}</div><div class="sources">${out('datum/DXF.html','DXF 단위 실험')}${out('https://github.com/tjwnsdhfz/datumguard','공개 저장소')}</div></details>`}
function shift(value){
 const gap=value-6.6953,x=252+value*3.14,r=15.875*3.14,wall=252-9.1797*3.14,edge=x-r;
 const simulated=value!==0&&value!==120;
 $('offset').textContent=value+' mm';$('move').value=value;
 const label=gap<0?'겹침':'간격',c=gap<0?'#d23516':'#116755';
 $('gap').innerHTML=`<small>${label}</small> ${Math.abs(gap).toFixed(2)} <small>mm</small>`;$('gap').style.color=c;
 $('moveNote').textContent=simulated?'중간 위치를 가정한 계산입니다.':value?'수정 기록과 같은 위치입니다. 배관과 부속 2개가 함께 이동했습니다.':'배관 중심은 벽 바깥에 있지만 외곽은 벽 안에 들어갑니다.';
 all('[data-shift]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shift===value));
 $('sectionView').innerHTML=`<svg viewBox="0 0 720 395" role="img" aria-label="53번 단면. ${value}mm 이동 시 ${label} ${Math.abs(gap).toFixed(2)}mm"><defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M1 0V8" stroke="#b5b7b6"/></pattern></defs><rect width="${wall}" height="395" fill="url(#hatch)"/><path d="M${wall} 0V395" stroke="#232323" stroke-width="2"/>
 <g font-size="17" fill="#393938"><rect x="27" y="31" width="153" height="32" fill="#f3f3f0"/><text x="36" y="53">벽　268531</text><text x="683" y="53" text-anchor="end">환수관　269366</text></g>
 <path d="M60 190H684" stroke="#737874" stroke-dasharray="15 5 2 5"/>
 ${value>0?`<circle cx="252" cy="190" r="${r}" fill="#cdcece60" stroke="#676767" stroke-dasharray="5 4"/>`:''}
 <circle cx="${x}" cy="190" r="${r-5}" stroke="${c}" stroke-width="10" fill="#fff9"/><path d="M${x-9} 190h18m-9 -9v18" stroke="#111" stroke-width="2"/>
 <path d="M${edge} 190V303M${wall} 252V303M${edge} 294H${wall}" stroke="${c}" fill="none" stroke-width="1.8"/>
 <g fill="${c}"><circle r="4" cx="${edge}" cy="294"/><circle r="4" cx="${wall}" cy="294"/><text x="${Math.max(243,(edge+wall)/2)}" y="336" text-anchor="${value<60?'start':'middle'}" font-size="22" font-weight="600">${label}　${Math.abs(gap).toFixed(2)} mm</text></g></svg>`
}
function testScope(wall){
 const metrics=[['기록 일치',wall?69:73,73],['경로 변경 발견',wall?0:4,4],['53번 제안',wall?'관통 상세':'경로 조정']];
 $('testResult').innerHTML=`<div class="triple">${metrics.map(([t,n,m])=>`<div><span>${t}</span><b>${n}${m?`<small> / ${m}</small>`:''}</b></div>`).join('')}</div><p>${wall?'다른 벽에서 가장 가까운 89번은 거의 직각입니다. 평행 배관의 각도 규칙과 충돌하므로 최종 판단을 보류합니다.':'같은 벽의 57번이 남아 있습니다. 분류기와 각도 규칙이 모두 경로 조정을 제안합니다.'}</p>`;
 all('[data-test]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.test==='wall')===wall))
}
function contextBody(){return lead('02','Photo review','같은 위치에 다른 경계가 잡혔습니다.','한국과학기술회관 2관의 보정 사진에서 찾은 후보를 입면 도해에 표시했습니다. 후보를 바꿔 가며 외장 패널과 유리 띠가 만나는 경계를 확인해 보세요.')+
 `<div class="lab ctx"><div class="photo"><img src="context/facade.svg" alt="탐지 영역을 같은 비례로 옮긴 한국과학기술회관 2관 입면 도해"><svg viewBox="0 0 1206 1280" preserveAspectRatio="none" id="box"></svg></div>
 <div class="controls"><div class="label">Hall 2　/　서울</div><div class="options"><button data-cand="003">003</button><button data-cand="004">004</button><button data-cand="008">008</button></div>
 <div id="reason" aria-live="polite"></div>${out('context/index.html','11개 후보 직접 검토','primary')}</div></div>
 <p class="note">003번 상자의 가로 폭은 보정 사진에서 약 374픽셀, 004번은 약 95픽셀입니다. 약 3.9배의 차이는 패널을 포함할 때 생기는 경계 차이입니다. 탐지 원자료는 한국과학기술회관 2관 카카오 로드뷰입니다. 유리 반사와 외장재를 도해로 재구성했습니다. 채택과 제외 사유는 Codex가 작성한 발표용 기록입니다.</p>
 ${lead('03','Model review','확인한 정보만 모델로 옮깁니다.','시연에서는 유리 구간의 경계만 반영했습니다. 유리의 종류나 개폐 방식은 추가 사진 또는 현장 확인이 필요합니다.')}
 <div class="duo ctxZoom" id="models">${fig('context/model-before.png','004 반영 전 · 주황색 윤곽이 검토 위치입니다.')}${fig('context/model.png','004 반영 후 · 같은 위치에 유리 구간을 표시했습니다.')}</div>
 <div class="block split"><h2>검토 기록</h2><div><p>${works[1].outcome}</p><p class="note">${works[1].limit} 모델 반영 화면은 웹 시연용입니다.</p>${out('context/index.html#approved','채택한 세 구간 함께 보기','line')}</div></div>
 `}
function choose(id){
 const d=detections.find(x=>x.id===id),[x,y,r,b]=d.box;
 const [state,txt]=({'003':['제외','한 상자에 유리 띠 두 줄과 그 사이의 불투명한 패널까지 들어옵니다. 이 범위를 하나의 문으로 보지 않습니다.'],'004':['채택','수직으로 이어진 유리 띠 한 줄입니다. 문이라는 분류는 확정하지 않고 유리 구간의 위치를 남깁니다.'],'008':['미확인','006번 위쪽과 겹칩니다. 별도 창인지 맞은편 창이 유리에 비친 것인지 구분하기 어렵습니다.']})[id];
 const color=({'003':'#fe4926','004':'#00dbb7','008':'#f8cf33'})[id];
 $('box').innerHTML=`<rect x="${x}" y="${y}" width="${r-x}" height="${b-y}" fill="${color}" fill-opacity=".23" stroke="${color}" stroke-width="9"/>`;
 $('reason').innerHTML=`<small>발표용 검토 기록 · ${id}</small><h3>${state}</h3><p>${txt}</p>`;all('[data-cand]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cand===id));
}
function hilluBody(){return lead('02','Forecast','기준일까지의 사용량으로 월말을 예측합니다.','처음 표시되는 자료는 학습에서 제외한 국내 한 가구의 2017년 4월 전력 기록입니다. 날짜를 움직이면 그날까지 관측한 사용량만 모델에 넣어 다시 계산합니다. 검은 선은 해당 월의 누적 실측량입니다.')+
 `<div class="lab energy"><div><div class="options"><label for="month">실측 자료</label><select id="month">${Energy.cases.map((c,i)=>`<option data-source="${c.source}" value="${i}">${({HOUSE:'국내 한 세대',KR:'국내 단지 평균',FR:'프랑스 한 가구'})[c.source]} · ${c.month}</option>`).join('')}</select></div>
 <div id="plot"></div><div class="key"><span>실측</span><span>AI 예측</span><span>일평균 연장</span></div>
 <label for="day">예측 기준일 <output id="dayOut"></output></label><input type="range" id="day" min="7" max="29" value="15"></div>
 <div class="results"><div id="bill" aria-live="polite"></div><button data-reset class="line">국내 한 세대 15일로 초기화 ↺</button></div></div>
 <div class="decisionBox" id="alertDemo"></div>
 <p class="note">각 사용량을 실험용 주택용 고압 요율로 환산했습니다. 프랑스 자료에도 같은 식을 적용했습니다. 단지 평균 사용량을 환산한 금액과 실제 가구별 청구액의 평균은 다릅니다.</p>
 ${lead('03','Benchmark','어느 자료에서 AI가 더 정확했을까?','매달 15일에 예측한 금액과 월말 사용량을 환산한 금액의 차이를 절댓값으로 평균했습니다. 막대가 짧을수록 오차가 작습니다.')}
 <div id="benchmark"></div><p class="note">${works[2].limit} 단지와 가구의 기간·규모가 달라 결과를 다른 가구에 그대로 적용하기 어렵습니다.</p>
 <section class="audit" id="monthly"><h3>15일 기준 월별 검증표</h3><p>달을 선택하면 해당 월의 실측 곡선과 예측을 다시 볼 수 있습니다. 오차는 작을수록 좋습니다.</p>
 <div class="options"><button data-monthset="KR">국내 단지</button><button data-monthset="FR">프랑스 가구</button><button data-monthset="HOUSE">국내 세대</button></div>
 <div id="replay"></div>
 <button class="line" id="saveMonths">14개월 검증표 CSV ↓</button></section>

 <section class="audit" id="firstAlert"><h3>같은 구간에 한 번만 알린다면?</h3>
 <p>국내 단지의 2021년 8월 기록에 요금식을 적용하면 29일에 다음 구간에 진입합니다. 일평균 방식은 25일에, AI는 26일에 첫 알림을 냅니다. ‘앞으로 3일 안에 진입’이라는 안내는 26일부터 맞습니다.</p>
 <div class="block split"><h3>19건 중 AI 17건 · 일평균 16건</h3><div>
 <p>14개월의 전력 기록에서 매월 7일부터 말일 3일 전까지 확인했습니다. 같은 자료·월·구간에서는 첫 알림만 남겼습니다. 관측한 32개 구간 중 19건에서 월내 다음 구간 진입이 있었고, 이 중 진입 1~3일 전에 알린 횟수를 셌습니다.</p>
 <p>AI도 두 번은 나흘 일찍 알렸습니다. 국내 단지 2021년 9월과 프랑스 가구 2010년 2월입니다. ‘3일 안에 진입할 수 있습니다’처럼 불확실성을 남기고, 예상일이 밀릴 때 화면을 갱신하는 방안을 제안합니다.</p></div></div>
 <details><summary>매일 반복해 평가하면 왜 숫자가 달라질까?</summary>
 <p>총 300개 기준일 중 50개에서 사흘 안에 다음 구간으로 넘어갔습니다. AI는 적중 49회·오경보 2회·누락 1회, 일평균은 적중 47회·오경보 3회·누락 3회였습니다. 같은 구간 진입을 여러 날에 걸쳐 세므로 가구 수나 별개의 사건 수로 해석할 수 없습니다.</p>
 <p>공개 기록에 고정한 요금식을 적용한 후속 모의 실험입니다. 실제 전기요금 고지서와 발송 이력, 사용자 반응은 확인하지 않았습니다. 이 표본의 한 건 차이로 다른 가구에서의 성능을 판단하기 어렵습니다.</p></details>
 <div class="sources"><a href="hillu/alert-events.csv" download>구간별 첫 알림 CSV ↓</a><a href="hillu/alert-days.csv" download>기준일 300개 CSV ↓</a><a href="hillu/README.md" download>자료 출처와 가정 ↓</a></div></section>
 <div class="block split"><h2>실험과 시연</h2><div><p>3D 단지는 가상의 공간입니다. ‘AI 요금 예측’을 열면 위와 같은 별도 모델로 공개 전력 기록이나 직접 입력한 일별 자료를 시험할 수 있습니다. 화면의 단지 전력은 예측 입력과 분리했습니다.</p><div class="sources">${out('hillu/HILLU.html','힐루 3D 실행')}<a href="hillu/daily-example.csv" download>일별 CSV 예제 ↓</a><a href="hillu/README.md" download>모델 설명과 출처 ↓</a></div></div></div>
 <details class="more"><summary>데이터 출처와 계산 조건</summary><p>해커톤에서 발표한 접근을 참고해 19개 입력 특성, 결정 트리 160개로 후속 모델을 구성했습니다. 30일씩 자른 학습 구간 9,264개는 일부가 겹칩니다. 일별 자료를 합산한 뒤 남은 기간의 하루 평균 사용량을 추정합니다.</p><p>국내 단지는 시간별 전력을 kWh로 가정하고 1,080세대로 나눴습니다. 2021년 6월까지 학습했습니다. 프랑스 가구는 분 단위 전력의 일평균에 24를 곱했고 2009년 12월까지 학습했습니다. ENERTALK의 House 20은 총 유효전력을 적분했습니다. 실제 검침일, 할인, 세금 처리에 따라 청구액이 달라집니다.</p>
 <div class="sources">${out('https://doi.org/10.6084/m9.figshare.8123615.v1','ENERTALK · CC0')}${out('https://doi.org/10.17632/vmgjjy3z69.3','Kwon (2025) · CC BY 4.0')}${out('https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption','Hébrail & Bérard · UCI')}${out('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}</div></details>
 `}
function estimate(record,day){
 const a=Energy.forecast(record,day),len=record.daily.length,actual=Energy.forecast(record,len).pred.total,baseEnd=a.used/day*len,base=Energy.bill(baseEnd,a.m).total;
 return {a,base,actual,baseEnd,aiDiff:Math.abs(actual-a.pred.total),baseDiff:Math.abs(actual-base)};
}
function predict(){
 const rec=Energy.cases[+$('month').value],n=rec.daily.length;
 $('day').max=n-1;const d=+$('day').value;
 $('dayOut').textContent=rec.month.replace('-','년 ')+'월 '+d+'일';
 const {a,base,actual,baseEnd,aiDiff,baseDiff}=estimate(rec,d);
 const avgTier=Energy.bill(baseEnd,a.m).tier;
 const avgDaily=a.used/d;
 const baselineDate=avgTier>a.cur.tier ? d+Math.min(n-d,Math.max(1,Math.ceil((a.cur.cap+.5-a.used)/avgDaily))) : null;
 const modelDate=a.crossing?d+a.crossing:null;
 const hit=rec.daily.findIndex((_,i)=>i>=d&&Energy.bill(rec.daily.slice(0,i+1).reduce((u,v)=>u+v,0),a.m).tier>a.cur.tier);
 const dayLabel=x=>x?x+'일':'진입 없음';
 const advice=avgTier!==a.pred.tier?'두 방식의 월말 구간이 다릅니다. 다음 구간 진입을 단정하지 않고 두 금액을 함께 표시합니다.':baselineDate!==modelDate?'진입일 예측이 다릅니다. 두 날짜를 범위로 안내합니다.':modelDate?'두 방식 모두 '+dayLabel(modelDate)+'에 다음 구간에 진입할 것으로 봅니다.':'두 방식 모두 남은 기간의 추가 구간 진입을 예측하지 않습니다.';
 $('alertDemo').innerHTML=`<h3>월패드 알림 예시　/　${d}일 기준</h3><p>${advice}</p><div><b>다음 구간</b><span>AI　${dayLabel(modelDate)}</span><span>일평균　${dayLabel(baselineDate)}</span><span>사후 대조　${dayLabel(hit>=0?hit+1:null)}</span></div><p class="note">사후 대조는 해당 월의 실제 사용량으로 계산합니다. 알림 결정에는 기준일까지의 기록만 사용합니다. 실사용자에게 보낸 알림은 없습니다.</p>`;
 const q=[0];rec.daily.forEach(t=>q.push(t+q[q.length-1]));
 const max=Math.ceil(Math.max(q[n],a.end,baseEnd)/50)*50,Y=t=>287-246*t/max,X=i=>58+484*i/n;
 $('plot').innerHTML=`<svg viewBox="0 0 600 338" role="img" aria-label="${d}일까지 누적 실측 ${a.used.toFixed(1)} kWh, 월말 모델 예측 ${a.end.toFixed(1)} kWh"><g font-size="17" fill="#575954">${[0,.25,.5,.75,1].map(k=>`<path d="M58 ${Y(k*max)}h495" stroke="#c6c8c4"/><text x="46" y="${Y(k*max)+6}" text-anchor="end">${Math.round(k*max)}</text>`).join('')}<text x="7" y="18">kWh</text><text x="58" y="320">1일</text><text x="${X(d)}" y="30" text-anchor="middle">${d}일 기준</text><text x="540" y="320" text-anchor="end">${n}일</text></g>
 <path d="M${X(d)} 41V287" stroke="#777" stroke-dasharray="4 5"/>
 <polyline points="${q.map((v,i)=>X(i)+','+Y(v)).join(' ')}" stroke="#161714" stroke-width="3" fill="none"/>
 ${[[baseEnd,'#2572a3','6 5'],[a.end,'#e24321','none']].map(([t,c,l])=>`<path d="M${X(d)} ${Y(a.used)} L${X(n)} ${Y(t)}" stroke="${c}" stroke-width="4" stroke-dasharray="${l}"/><circle cx="${X(n)}" cy="${Y(t)}" r="5" fill="${c}"/>`).join('')}<circle cx="${X(d)}" cy="${Y(a.used)}" r="6" fill="#151513"/></svg>`;
 const won=t=>t.toLocaleString('ko-KR')+'원';
 $('bill').innerHTML=`<span>AI 예상액　/　${a.end.toFixed(1)} kWh</span><strong>${won(a.pred.total)}</strong><div class="spread">실측량 환산액<b>${won(actual)}</b></div><div class="spread">단순 일평균 예상액<b>${won(base)}</b></div><div class="spread">AI 오차<b>${won(aiDiff)}</b></div><div class="spread">일평균 오차<b>${won(baseDiff)}</b></div><p>${aiDiff===baseDiff?'두 방법의 오차가 같습니다.':(aiDiff>baseDiff?'단순 평균':'AI')+'의 오차가 '+won(Math.abs(aiDiff-baseDiff))+' 더 작습니다.'} ${a.crossing?`다음 구간 진입 예상일은 ${d+a.crossing}일입니다.`:'남은 기간에 추가 누진 구간 진입이 예상되지 않습니다.'}</p>`
}
function benchmark(){
 $('benchmark').innerHTML=[['KR','국내 단지 평균'],['FR','프랑스 한 가구'],['HOUSE','국내 한 세대']].map(([key,t])=>{
 const rows=Energy.cases.filter(c=>c.source===key).map(c=>estimate(c,15));
 const mean=k=>Math.round(rows.reduce((s,r)=>s+r[k],0)/rows.length);
 return `<div class="bench"><h3>${t}<small>　${rows.length}개월</small></h3><div>${[['aiDiff','AI'],['baseDiff','일평균']].map(([k,txt])=>`<div><span>${txt}</span><i><b style="width:${mean(k)/180}%"></b></i><strong>${mean(k).toLocaleString('ko-KR')}원</strong></div>`).join('')}</div></div>`}).join('')
}
const auditRows=()=>Energy.cases.map((rec,index)=>{
 const {a,actual,base,aiDiff,baseDiff}=estimate(rec,15);
 let used=a.used,observed=null;
 for(let d=15;d<rec.daily.length;d++){
   used+=rec.daily[d];
   if(Energy.bill(used,a.m).tier>a.cur.tier){observed=d+1;break}
 }
 return {index,source:rec.source,month:rec.month,actual,model:a.pred.total,base,aiDiff,baseDiff,cross:a.crossing?15+a.crossing:null,observed};
});
export function monthGrid(key='KR'){
 const rows=auditRows().filter(r=>r.source===key),fmt=n=>n.toLocaleString('ko-KR');
 const d=n=>n?n+'일':'없음',wins=rows.filter(r=>r.aiDiff<r.baseDiff).length;
 const rest=rows.filter(r=>!['2021-07','2021-08'].includes(r.month));
 const avg=k=>Math.round(rest.reduce((s,r)=>s+r[k],0)/rest.length);
 all('[data-monthset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.monthset===key));
 $('replay').innerHTML=`<table><caption>단위 원 · 월말 환산액과 절대오차</caption><thead><tr><th>검증월</th><th>실측 환산</th><th>AI 오차</th><th>일평균 오차</th><th class="optional">누진 진입일<br>AI / 실측</th></tr></thead>
 <tbody>${rows.map(r=>`<tr class="${r.index===+($('month').value)?'sel':''}"><td><button data-replay="${r.index}">${r.month}</button></td><td>${fmt(r.actual)}</td><td class="${r.aiDiff<r.baseDiff?'winner':''}">${fmt(r.aiDiff)}</td><td class="${r.baseDiff<r.aiDiff?'winner':''}">${fmt(r.baseDiff)}</td><td class="optional">${d(r.cross)} / ${d(r.observed)}</td></tr>`).join('')}</tbody></table>
 <h3 class="summaryNum">${rows.length}개월 중 AI의 오차가 더 작은 달은 ${wins}개월</h3>
 <p>${key==='KR'?`7·8월을 빼고 남은 5개월은 AI 오차 ${fmt(avg('aiDiff'))}원, 단순 일평균 오차 ${fmt(avg('baseDiff'))}원입니다. 이는 결과를 본 뒤 비교 기간을 바꾼 예시입니다. 계절 효과를 판단하려면 다른 해의 자료도 필요합니다.`:key==='HOUSE'?'한 가구의 한 달 기록입니다. 이 결과만으로 다른 가구에 적합한 방법을 정하기 어렵습니다.':'이 가구의 사용량에도 동일한 실험 요율을 적용했습니다. 프랑스의 실제 전기요금과는 차이가 있습니다.'}</p>
 <p class="note">일평균 오차 열은 15일까지의 일평균을 월말까지 연장한 방식의 절대오차입니다. 누진 진입일은 15일에 속한 요금 구간을 처음 넘어선 날짜입니다. 전체 값은 CSV에서 확인할 수 있습니다.</p>`;
 $('saveMonths').onclick=()=>{
 const csv=['자료,월,기준일,실측량환산원,AI예상원,단순일평균예상원,AI절대오차원,일평균절대오차원,AI다음구간일,실제다음구간일',...auditRows().map(r=>[r.source,r.month,15,r.actual,r.model,r.base,r.aiDiff,r.baseDiff,r.cross??'없음',r.observed??'없음'].join(','))];
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='HILLU-day15.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
}
export {detail,shift,testScope,choose,predict,benchmark};
