import { out } from './tools';

const notes = {
 datum: {
  role:'신암초 설계과제를 비교 대상으로 골랐습니다. 간섭 목록에서 부재 번호를 눌러 Revit 수정 전후 형상을 확인하도록 검토 범위를 정했습니다.',
  ai:'Codex가 부재 추출과 3D 화면을 구현했습니다. Revit은 겹친 부피를 계산하고, 분류 모델은 각도가 가장 비슷한 과거 사례의 조치를 제안합니다.',
  result:'같은 벽의 사례를 모두 빼면 경로 변경 4건을 전부 놓칩니다. 모델과 각도 규칙이 충돌하는 배관은 단면과 연결 부속을 확인할 대상으로 남깁니다.',
  actions:`<a class="primary" href="factory/b2.html">조립공장 B2 · Revit 적용·복구 영상 ↗</a><a class="line" href="factory/operations.html">공사비와 생산 중단 비교 ↗</a><a class="line" href="factory/operations.html#revit">Revit 변경 전후 ↗</a><a class="line" href="factory/cost.html">6안 물량·단가 ↗</a><a class="line" href="factory/field.html">보온 여유 검토 ↗</a><button class="line" data-scroll="lab">배관 단면 비교 ↓</button><a class="line" href="review/">설계 검토서와 분류 실험 ↗</a>${out('datum/Revit-3D.html#53','Revit 3D','line')}`,
  question:'배관을 옮길지, 벽 관통부를 검토할지',
  process:[
   ['자료와 조건','같은 벽을 지나는 42번 공급관과 벽을 따라가는 53번 환수관을 골랐습니다. 겹침 표시만 보면 두 경우를 구분하기 어렵습니다.'],
   ['처음 제안의 오류','배관 한 쌍만 빼면 같은 벽의 배관이 비교 대상에 남습니다. 이 상태에서 얻은 73건 일치 결과는 다른 벽의 판단 성능을 보여 주지 못합니다.'],
   ['추가 시험','같은 벽을 제외하고, 각도 기준과 모델의 제안이 다르면 검토를 요청하는 조건을 비교합니다. 보류한 건은 맞힌 건수로 세지 않습니다.']
  ],
  end:`<div class="links"><a class="primary" href="review/#compare">분류 결과 대조 ↗</a><a class="line" href="review/#challenge">모의 배관 직접 판정 ↗</a></div>`
 },
 context:{
  role:'주변 건물 사진을 모델과 나란히 보고, 설계자가 어떤 경계를 채택하거나 보류했는지 이유를 남기는 검토 절차를 기획했습니다.',
  ai:'Grounding DINO Tiny가 보정 사진에서 창과 문 후보를 찾았습니다. Codex가 비교 화면을 구현하고 발표용 시연의 채택·제외 사유를 작성했습니다.',
  result:'팀 시연에서는 11개 중 유리 구간 3개를 반영하고 2개를 제외했습니다. 6개는 판단을 보류했습니다. 실제로 열리는 창인지는 알 수 없습니다.',
  award:'KIBIM Student Competition 우수상 · 4인 공동',
  actions:`<button class="primary" data-scroll="lab">003과 004 비교 ↓</button>${out('context/index.html','11개 후보 검토','line')}<button class="line" data-scroll="models">입면 변경 전후 ↓</button>`,
  question:'유리와 외장 패널의 경계를 구분하는 방법',
  process:[
   ['팀의 과제','맞은편 건물의 창 위치를 알아야 설계 대안을 비교할 수 있습니다. 팀은 사진에서 개구부 후보를 찾아 주변 건물 모델에 연결하는 과정을 시연했습니다.'],
   ['후보가 잘못 묶인 지점','003번 상자는 유리 띠 두 줄 사이의 불투명한 패널까지 포함합니다. 이 상자를 출입문 하나로 옮기면 실제 입면과 다른 큰 구멍이 생깁니다.'],
   ['반영 범위','시연에서는 004번의 좁은 띠만 유리로 표시합니다. 실제 개폐 여부와 치수는 다른 각도의 사진이나 현장 실측으로 확인해야 합니다.']
  ],
  end:`<p class="note">시연에 사용한 후보와 발표 기록을 재구성했습니다. 독립적인 사람의 판정이나 정답 데이터와 비교한 탐지율은 포함하지 않습니다.</p>`
 },
 hillu:{
  role:'팀장으로 가정에서 월 예산을 정하고 누진 알림을 받는 순서와 요금 계산 기준을 설계했습니다. 대회 후 실측 자료를 쓰는 예측 실험을 요청했습니다.',
  ai:'후속 실험에서 Codex가 공개 자료로 별도 모델을 학습했습니다. LightGBM이 남은 전력 사용량을 예측하고, 고정한 요금식이 금액을 계산합니다.',
  result:'국내 단지 7개월 중 4개월은 AI 예측 오차가 더 작았습니다. 국내 한 세대의 한 달 기록에서는 단순 일평균의 오차가 220원 더 작았습니다.',
  award:'2026 SVC Seoul AI 해커톤 with 현대건설 대상 · 팀 기획',
  actions:`<button class="primary" data-scroll="lab">15일 예측 비교 ↓</button><button class="line" data-scroll="monthly">월별 검증표 ↓</button><button class="line" data-scroll="firstAlert">첫 알림 비교 ↓</button>${out('hillu/HILLU.html','3D 단지 체험','line')}`,
  question:'가구에 어떤 요금 알림을 보낼 것인가',
  process:[
   ['팀의 서비스 기획','월패드에서 예산을 정하면 다음 요금 구간에 들어가기 전에 사용 계획을 바꿀 수 있도록 안내하는 서비스입니다. 수상은 이 팀 작품에 해당합니다.'],
   ['대회 이후의 실험','한 단지의 세대당 평균은 특정 가구의 생활 패턴을 가립니다. 국내 개별 세대와 프랑스 가구를 분리하고, 같은 기간과 요금식에서 단순 일평균과 비교했습니다.'],
   ['알림 개선안','두 방식의 예상 누진 구간이 다르면 한 날짜를 확정해 보여주기보다 두 예상액과 기준일을 함께 안내하는 방안을 제안합니다. 같은 구간의 첫 알림만 남겨 비교한 결과, 19건 중 1~3일 전에 알린 경우는 AI 17건, 일평균 16건이었습니다.']
  ],
  end:`<p class="note">새 실험에는 대회 때 사용한 모델 가중치가 포함되지 않습니다. 실제 가구에 알림을 발송하거나 전기요금 절감 효과를 측정한 기록은 없습니다.</p>`
 }
};
export function brief(w){
 const n=notes[w.id];
 return `<div class="head"><div><div class="label">${w.topic}　/　2026</div><h1>${w.title}</h1><h2>${w.short}</h2></div>
 <div class="meta"><span>${w.type}</span><strong>${w.role}</strong><span>${w.stack}</span>${n.award?`<a class="rolelink" href="#awards">${n.award} ↗</a>`:''}</div></div>
 <section aria-label="개인 기여와 결과" class="summary" id="role">${[["내가 맡은 일",n.role],["AI가 수행한 일",n.ai],["검토 결과",n.result]].map(([title,desc])=>`<div><h3>${title}</h3><p>${desc}</p></div>`).join('')}</section>
 <div class="entryLinks">${n.actions}</div>`;
}
export function method(w){
 const n=notes[w.id];
 return `<section class="process"><div class="label">검토 과정　/　${w.title}</div><h2>${n.question}</h2>
 <ol>${n.process.map(([t,p],i)=>`<li><h3>0${i+1}　${t}</h3><p>${p}</p></li>`).join('')}</ol>${n.end}</section>`;
}
export const factory=`<section class="factorySpot split"><div><div class="label">DatumGuard　/　가상 산업시설</div><h2>장비가 들어온 뒤에도<br>정비할 수 있을까?</h2>
 <p>정비 폭을 1,200 mm로 넓힌 R01은 반대편이 900 mm로 줄어듭니다. R03은 양쪽에 1,050 mm를 남깁니다. 최소 변경안 R02에서 균형안 R03으로 바꾸는 데 드는 추가 직접비는 가정 단가 기준 19만원, 3팀 병행 시 추가 작업은 하루입니다.</p>
 <p class="note">Codex로 만든 별도의 모의 설계입니다. 수치와 목표 간격은 연습용 가정이며, 실제 공장 시공이나 안전 검증은 포함하지 않습니다.</p>
 <a href="factory/compare.html" class="primary">공간·물량·공사비·공정 비교 ↗</a></div><a href="factory/compare.html"><img loading="lazy" src="factory/R03.svg" width="1600" height="1140" alt="설비 반입구와 배관, 제어반을 표시한 가상 조립동 균형안"></a></section>
 <section class="factorySpot split filmSpot"><div><div class="label">DatumGuard　/　가상 조립공장 B2</div><h2>추천안을 Revit에 적용하면<br>무엇이 달라질까?</h2>
 <p>반입문을 넓히고 급기 덕트를 올리자 두 간섭이 해소됐습니다. 공사비와 공기, 투자 가치의 변화를 확인하고 적용 직전 상태로 되돌리는 과정까지 담았습니다.</p>
 <a class="primary" href="factory/b2.html">시연 영상과 비교표 ↗</a></div>
 <a href="factory/b2.html"><img loading="lazy" src="factory/b2-poster.jpg" width="1920" height="1080" alt="가상 조립공장 B2에서 Revit 추천안 적용과 원상복구 시연 보기"></a></section>`;
