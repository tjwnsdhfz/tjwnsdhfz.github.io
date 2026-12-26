const demos = [
  {slug:'water-battery',name:'Water Battery',title:'100일 물 수지'},
  {slug:'archipanel-studio',name:'ArchiPanel Studio',title:'패널 밀도와 여백'},
  {slug:'architectural-line-lock',name:'Architectural Line Lock',title:'보호 픽셀 변화'},
  {slug:'greenmiles-mvp',name:'GreenMiles',title:'영수증 탄소 추정'},
  {slug:'modu-brain',name:'Modu Brain',title:'대화 근거 찾기'},
];

export function homeLabs(icon) {
  const list=demos;
  const stories={
    'water-battery':'가뭄이 100일간 지속될 때 캠퍼스에 필요한 물의 양을 계산했습니다. 이용자가 2,000명에서 2,500명으로 늘면 84일째 물이 부족해집니다.',
    'archipanel-studio':'같은 도면도 여백에 따라 읽히는 순서가 달라집니다. A3 판을 1,600칸으로 나눠 여백과 도면의 분포를 비교했습니다.',
    'architectural-line-lock':'도면을 채색한 뒤 치수선이 그대로 남았는지 확인했습니다. 합성 도면에서 보호 범위를 벗어난 189픽셀의 누락을 찾았습니다.',
    'greenmiles-mvp':'모의 영수증에 생산지와 인증 정보를 연결했습니다. 적립 포인트가 늘어도 탄소 추정치가 줄어드는 이유를 계산식으로 살펴봅니다.',
    'modu-brain':'회의 요약에서 결정의 근거가 된 발언으로 돌아갈 수 있게 기획했습니다. 합성 회의록에서 문장 하나를 바꿔 판단이 어떻게 달라지는지 확인합니다.',
  };
  return `<div class="cv-work-grid">${list.map(({slug,name,title},i)=>{
    const water=slug==='water-battery';
    const link=water?'#water':'#labs/'+slug;
    return `<article class="cv-work ${water?'cv-water':''}">
      <a class="cv-plate" href="${link}" aria-label="${name} ${water?'사례 읽기':'시각화 열기'}">
       <img src="${water?'assets/court.webp':'labs/'+slug+'/preview.svg'}" alt="${water?'집수 지붕과 중정의 AI 시각화':title}" loading="lazy">
      </a>
      <div>
        <span class="case-topic">0${i+4}　/　${water?'100 Days Without Rain':title}</span>
        <h3>${name}</h3><p>${stories[slug]}</p>
        <div class="cv-work-links">
         ${water?`<a href="#water">사례 읽기 ${icon('right')}</a>`:''}
         ${['greenmiles-mvp','modu-brain'].includes(slug)?`<a href="#${slug.replace('-mvp','')}">기획 자료 ${icon('right')}</a>`:''}
         <a href="#labs/${slug}">비교 도판 ${icon('right')}</a>
         <a href="labs/${slug}/index.html" data-demo="case-${slug}">${water?'100일 물 수지 실험':'직접 조작'} ${icon('up')}</a>
         <a href="https://github.com/tjwnsdhfz/${slug}" target="_blank" rel="noopener">GitHub ${icon('up')}</a>
        </div>
      </div>
    </article>`;
  }).join('')}</div>`;
}
