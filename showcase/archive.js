import { $ } from "./tools";
import {assumptions} from "./data";
'use strict';
const career=[
 ['2025.09 시작','대구경제교육연구소','연구보조원','고령층 금융교육 운영을 돕고, 만족도 설문 응답을 정리해 프로그램별로 분석했습니다.'],
 ['2025.07 – 08','그린하버투자','대체투자팀 프로젝트 인턴','부유형 해상풍력 산업을 조사하고 시장 동향과 투자 검토 사항을 산업분석 보고서에 정리했습니다.'],
 ['2024.12','현대 C&R','임차관리팀 사무보조','사택과 임대차계약 관련 서류를 정리하고 계약 관리 업무를 지원했습니다.'],
 ['2024.09 – 12','IAM BOX','부동산운영팀 매니저','셀프스토리지 현장을 실측하고 고객이 원하는 보관 크기와 동선을 평면에 반영했습니다. 입지와 수익성도 검토했습니다.'],
 ['2023.01 – 2024.07','대한민국 육군','공병 · 공사감독 · 분대장','작업 순서와 인원을 조율하고 현장의 작업 진행 상황을 확인했습니다.']
];
const activities=[
 ['활동','CNP 아카데미',''],
 ['활동','네이버 커넥트 AI Agent 챌린지',''],
 ['2026','모두의 창업 2기','창업 프로그램 1라운드 합격'],
 ['2026.01','CES 대구시 청년체험단','미국 CES 2026 참관과 실리콘밸리 기업·기관 방문'],
 ['2026.01','Google AI 노코드 해커톤','대학가 상점의 재고 관리와 마감 할인 판매를 돕는 앱 기획에 참여'],
 ['2025 – 2026','KREIA 대체투자학회','건축·경제 전공 학생들과 오피스 시장을 조사하고 모의 투자제안서 작성과 스터디 운영'],
 ['2025 – 2026','DART 퀀트 투자 동아리','Python과 R을 활용한 금융 데이터 분석 교육 및 리포트 작성'],
 ['2025.02','P&P 멘토링클래스 23기','부동산금융 전문가네트워크 교육 수료 · 구성역 플랫폼시티 개발계획 실습'],
 ['2024.08','해피무브 더 그린','독일 환경 봉사와 친환경 건축물 탐방, 기업의 사회공헌 활동 제안'],
 ['2022','비산동 주거환경 개선 봉사','노후 주택의 누수·문·도배 보수 활동 참여']
];
const studies=[
 ['시니어 주거 시장','부동산 리서치','고령 가구의 주거 수요를 조사하면서 시설 공급과 지역별 접근성을 나눠 살폈습니다. 수요가 늘어나는 지역과 시설이 집중된 지역을 비교하는 데 초점을 맞췄습니다.','kreia-market-analysis.webp','시니어 주거 시장 분석 작업 발췌 · 당시 자료 기준'],
 ['GreenMiles','유통 데이터','생산지와 인증 정보를 판매 기록에 연결할 때, 누락된 항목을 어떻게 남길지 정의했습니다. 원본 보존과 검토 이력을 우선했고, AI의 도움을 받아 가상 거래 데이터로 시제품을 만들었습니다.','greenmiles-flow.svg','구매 증빙과 포인트를 연결한 초기 서비스 구상','greenmiles-mvp'],
 ['Modu Brain','AI 협업 도구','회의 기록을 요약하는 과정에서 결정의 근거가 사라지지 않도록 원문을 확인하는 방식을 기획했습니다. 지식 지도의 색을 줄이고 각주로 출처를 여는 방향을 제안했습니다.','modu-brain-desktop.png','팀 프로젝트 · AI를 활용해 구현한 시연 화면','modu-brain'],
 ['BARAM 2026','풍력 발전량 예측','예측 시점 이후에야 알 수 있는 값이 학습에 섞이지 않도록 데이터를 나누고 제출본별 설정을 기록한 프로젝트입니다. 모델 실험과 검증에는 AI를 활용했습니다.','baram-validation.svg','데이터 분리와 검토 과정을 정리한 개발 단계 도식']
];

const originalAwards=`<div class="awardlist">
    <a href="#hillu" class="honor"><span>2026</span><div><h2>2026 SVC Seoul AI 해커톤 with 현대건설</h2><p>우리 집 AI 비서, 힐루 · 집구를 지켜라 <em>작품 보기 ↗</em></p></div><strong>대상</strong></a>
    <a href="#context" class="honor"><span>2026.11.27</span><div><h2>KIBIM Student Competition</h2><p>한국BIM학회 · Context-BIM · 삼김일허 4인 공동 <em>작품 보기 ↗</em></p></div><strong>우수상</strong></a>
    <a href="#water" class="honor"><span>연도 미상</span><div><h2>AI 건축문화경진대회</h2><p>100 Days Without Rain <em>작품 보기 ↗</em></p></div><strong>장려상</strong></a>
    <div class="honor"><span>2026.02.20</span><div><h2>경북대학교 우수 취업동아리</h2><p>KREIA 대체투자학회 · 교내 활동</p></div><strong>장려상</strong></div>
    <div class="honor"><span>2026.01.15</span><div><h2>Google AI 노코드 해커톤</h2><p>경북대학교 지역전략산업혁신연구소 · 11팀 · 골목상권 재고 관리와 할인 판매 앱</p></div><strong>우수상</strong></div>
  </div>
  <details class="proof"><summary>기록 기준</summary><p>한국BIM학회와 Google AI 노코드 해커톤은 상장에 적힌 등급과 날짜를 따랐습니다. 현대건설 해커톤과 AI 건축문화경진대회는 본인 기록, 우수 취업동아리는 지원서 수상란의 표기를 기준으로 했습니다. 팀 작품은 팀이 함께 받은 상입니다.</p></details>
  `;
function slider(id,label,min,max,step,value,unit){
 return `<label for="${id}">${label}<output id="${id}Out" for="${id}"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">`;
}
function waterCase(){
 return `<section class="description"><h2>비가 오지 않는 날에도<br>중정이 쓰이려면?</h2>
 <div><p>영남대학교 천마아트센터 일대에 100일 동안 비가 오지 않는 상황을 가정했습니다. 집수 지붕에서 모은 물이 저장조와 중정을 거쳐 어떻게 쓰일지 세 가지 배치안으로 검토했습니다.</p>
 <p>긴 수로형, 세 중정형, 분산 집수형 중 네 동씩 묶은 세 중정형을 골랐습니다. 저장량이 줄어드는 시기에도 서로 다른 활동을 담을 수 있기 때문입니다. AI로 만든 장면과 계산에서 확인한 물의 양을 따로 보여줍니다.</p></div></section>
 <section class="experiment"><div class="tag">물 수지 시뮬레이션 · 03</div><h2>한 번의 비로 100일을 버틸까?</h2>
 <p>빗물을 모은 뒤 100일 동안 다시 비가 오지 않는 조건입니다. 강수량과 이용 인원이 마지막 날의 저장량을 어떻게 바꾸는지 살펴보세요.</p>
 <div class="lab"><div>${slider('rain','첫날 강수량',40,160,5,100,'mm')}${slider('people','이용 인원',1000,3000,100,2000,'명')}<button class="reset">초기 조건으로 ↺</button></div>
 <div aria-live="polite"><small>100일 후 남은 물</small><div class="reading" id="waterLeft"></div><svg class="chart" viewBox="0 0 500 110" aria-label="100일간 저장량 변화"></svg><div class="axis"><small>0일</small><small>100일</small></div><p id="reserve"></p></div></div>
 <details><summary>계산 조건 보기</summary><p>지붕 45,000㎡의 90%와 포장면 35,000㎡의 65%에서 빗물을 모으고 처리 후 90%를 저장한다고 가정했습니다. 저장 상한은 6,000㎥, 목표 잔여량은 500㎥입니다.</p><p>기간별 1인당 하루 비음용수 사용량은 1~20일 32.5L, 21~45일 27.5L, 46~70일 22.5L, 71~95일 15L, 96~100일 10L입니다. 추가로 하루 5㎥를 차감했습니다.</p></details>
 <p class="note">기존 연구용 계산식을 웹에서 다시 구현했습니다. 음용·조리·소방 용수와 캠퍼스 전체 수요는 제외한 가상 시나리오입니다.</p></section>`;
}

const fmt=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2});
function calculate(){
 const inputs=[...document.querySelectorAll('input[type=range]')];
 inputs.forEach(x=>$(x.id+'Out').textContent=fmt(+x.value)+' '+x.dataset.unit);
 {
 const a=assumptions, people=+$('people').value, rain=+$('rain').value;
 let stored=Math.min(a.capacity_m3,rain/1000*(a.roof_area_m2*a.roof_coefficient+a.pedestrian_paving_m2*a.paving_coefficient)*a.treatment_yield);
 let day=0,missing=0,path=[[0,stored]];
 for(const [duration,litres] of a.stages_days_litres_per_person){
 for(let j=0;j<duration;j++){
 const demand=people*litres/1000+a.daily_other_m3;
 missing+=Math.max(0,demand-stored); stored=Math.max(0,stored-demand);
 path.push([++day,stored]);
 }}
 $('waterLeft').textContent=fmt(stored)+' ㎥';
 $('reserve').textContent=missing>0.0001?`100일 동안 물이 ${fmt(missing)}㎥ 부족합니다.`:stored>=a.reserve_m3?`목표 잔여량 500㎥보다 ${fmt(stored-a.reserve_m3)}㎥ 더 남습니다.`:`수요를 채우지만 목표 잔여량까지 ${fmt(a.reserve_m3-stored)}㎥ 부족합니다.`;
 document.querySelector('.chart').innerHTML=`<path d="M0 96.67H500" stroke="#708480" stroke-dasharray="5 5"/><polyline points="${path.map(([day,q])=>day*5+','+(105-q/60)).join(' ')}" stroke="currentColor" stroke-width="3.4" fill="none"/>`;
 }}

export {career,activities,studies,originalAwards,waterCase,calculate};
