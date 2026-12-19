import { out } from './tools';

const notes = {
 datum: {
  role:'공장 설계를 바꾸면 간섭부터 물량·공사비·공기·투자 가치까지 다시 계산하는 흐름을 요청했습니다. 선택한 안을 실제 Revit 파일에 적용하고 변경 직전으로 복구하는 기능도 요구했습니다.',
  ai:'Codex가 가상 모델과 연동 코드, 산식과 시험을 구현하고 시연을 녹화했습니다. 프로그램의 결정트리는 후보 순서를 제안합니다. 형상 검사와 투자 가치 계산은 정해진 규칙과 산식이 맡습니다.',
  result:'문과 덕트를 조정하면 자동 검사 오류 2건이 사라집니다. 그러나 공사 내내 생산을 멈추면 원안의 제조사 순현재가치가 약 376만 원 높습니다. 배관 관통부 1건은 여전히 검토가 필요합니다.',
  actions:`<a class="primary" href="factory/b2.html">Revit 적용과 복구 · 86초 ↗</a><a class="line" href="factory/b2.html#decision">생산 중단 조건별 비교 ↗</a><a class="line" href="factory/b2-evidence.html">AI를 뺀 대조 실험 ↗</a><a class="line" href="factory/b2.html#penetration">관통부 검토서 ↗</a>${out('Seojun-Kim.pdf','PDF','line')}`,
  question:'조정안을 채택하기 전에 확인할 세 가지',
  process:[
   ['설계 변경 근거','문을 줄이고 덕트를 내린 이유는 시스템 시험입니다. 실제 변경 지시가 없다면 먼저 간섭이 없던 원안을 검토합니다. 장비 반입도와 천장 내부 단면이 필요합니다.'],
   ['생산 중단 범위','생산팀과 기존 3개 셀을 언제 멈춰야 하는지 확인합니다. 설비 연결과 시운전만 멈추는 일정과 전면 중단 일정을 구분합니다.'],
   ['미결 사항','P-02 배관이 W-01 벽을 지납니다. 설비·건축·구조 담당자의 관통 상세, 보강 및 밀봉 검토가 끝날 때까지 승인 여부는 보류합니다.']
  ],
  end:`<div class="links"><a class="line" href="factory/b2.html#checks">물량·단가·공기 산식 ↗</a><a class="line" href="factory/b2.html#penetration">미결 사항과 검토 기준 ↗</a></div>`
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
export const factory=`<section class="factorySpot split"><div><div class="label">이전 연구 01　/　R03 · T25</div><h2>장비가 들어온 뒤에도<br>정비할 수 있을까?</h2>
 <p>정비 폭을 1,200 mm로 넓힌 R01은 반대편이 900 mm로 줄어듭니다. R03은 양쪽에 1,050 mm를 남깁니다. 최소 변경안 R02에서 균형안 R03으로 바꾸는 데 드는 추가 직접비는 가정 단가 기준 19만원, 3팀 병행 시 추가 작업은 하루입니다.</p>
 <p class="note">Codex로 만든 별도의 모의 설계입니다. 수치와 목표 간격은 연습용 가정이며, 실제 공장 시공이나 안전 검증은 포함하지 않습니다.</p>
 <a href="factory/compare.html" class="primary">공간·물량·공사비·공정 비교 ↗</a><div class="links"><a class="line" href="factory/cost.html">공개 단가 ↗</a><a class="line" href="factory/operations.html">운영 비교 ↗</a><a class="line" href="factory/field.html">보온 여유 ↗</a></div></div><a href="factory/compare.html"><img loading="lazy" src="factory/R03.svg" width="1600" height="1140" alt="설비 반입구와 배관, 제어반을 표시한 가상 조립동 균형안"></a></section>`;
