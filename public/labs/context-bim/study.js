(() => {
  'use strict';
  const blue='#0966ff',orange='#ed7613',navy='#203b52';
  const pct=n=>n.toFixed(2)+'%';
  function measure(records) {
    const {panels,intersect,unionArea,width,height}=globalThis.FacadeReview;
    const total=width*height,boxes=records.map(d=>d.box);
    const area=unionArea(boxes);
    const gross=boxes.reduce((sum,box)=>sum+unionArea([box]),0);
    const intrusions=boxes.flatMap(box=>panels.map(panel=>intersect(box,panel)).filter(Boolean));
    return {records,intrusions,coverage:100*area/total,overlap:100*unionArea(intrusions)/total,
      duplicate:Math.round(gross-area),gross:100*gross/total};
  }
  function draw(r,left) {
    const {width,height,panels}=globalThis.FacadeReview;
    const tone=left?orange:blue;
    const box=([a,b,c,d],f,stroke,opacity=1)=>`<rect x="${a}" y="${b}" width="${c-a}" height="${d-b}" fill="${f}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="6"/>`;
    const poly=(pts,f,stroke,opacity=1)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${f}" stroke="${stroke}" fill-opacity="${opacity}" stroke-width="5"/>`;
    const path=(a,b,s='#88a6ba',w=4)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${s}" stroke-width="${w}"/>`;
    const caption=(x,t)=>`<text x="${x}" y="199" fill="${navy}" font-size="13" text-anchor="middle" font-weight="600">${t}</text>`;
    let flat=box([0,0,width,height],'#a4c0d2','#859fb5');
    for(const p of panels) flat+=box(p,'#f3f7fb','#8ca9bf');
    for(let y=1;y<8;y++)flat+=path([0,y*160],[width,y*160]);
    for(const p of panels) flat+=path([p[0]+14,0],[p[0]+14,height],'#d5e2ee',13);
    // Composite by group so nested candidates cannot mimic a panel overlap.
    flat+='<g opacity=".43">'+r.records.map(d=>box(d.box,tone,'none')).join('')+'</g>';
    flat+='<g opacity=".66">'+r.intrusions.map(b=>box(b,'#a24c1a','none')).join('')+'</g>';
    for(const d of r.records)flat+=box(d.box,'none',tone);
    // Use the recorded viewport coordinates for every candidate projection.
    // The outermost box serves only as a guide to sketch the supporting facade.
    const [a,b,c,d]=hall.find(f=>f.id==='001').model;
    const blend=(p,q,t)=>p.map((v,j)=>v+(q[j]-v)*t);
    const cap=[a,b,c,d],side=[[475,250],a,d,[489,811]];
    let model=poly(side,'#d8e5f0','#668599')+poly(cap,'#afc7dc','#658ba4');
    for (const [x,,end] of panels){
      const t=x/width,u=end/width;
      model+=poly([blend(a,b,t),blend(a,b,u),blend(d,c,u),blend(d,c,t)],'#edf4fa','#9bb7c9');
    }
    for(let k=1;k<8;k++){
      model+=path(blend(a,d,k/8),blend(b,c,k/8));
      model+=path(blend(side[0],side[3],k/8),blend(a,d,k/8),'#96b2c7',6);
    }
    for(let k=1;k<4;k++)model+=path(blend(side[0],a,k/4),blend(side[3],d,k/4),'#9bb3c1',7);
    model+='<g opacity=".47">'+r.records.map(d=>poly(d.model,tone,'none')).join('')+'</g>';
    for(const entry of r.records)model+=poly(entry.model,'none',tone);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" role="img" aria-label="후보 ${r.records.length}개를 입면과 투시도에 대조한 모식도" font-family="Pretendard">
      <g transform="translate(22 11) scale(.132)">${flat}</g>
      <path d="M196 97h29m-7-6 7 6-7 6" stroke="#7b98ac" stroke-width="1.5" fill="none"/>
      <g transform="translate(140 -20) scale(.211)">${model}</g>
      ${caption(102,'입면 · 진한 색은 패널과 겹침')}${caption(340,'모델 좌표에 투영한 모식도')}
    </svg>`;
  }
  (globalThis.LabStudies ||= {})['context-bim']={
    title:'창 후보의 중복과 패널 겹침 검토',scope:'회관 2관 · 탐지 기록 11건',
    need:'사진으로 외피 모델을 만드는 설계자는 탐지 상자가 불투명 패널까지 덮거나 같은 창을 여러 번 세는지 살펴야 합니다.',
    method:'기록된 채택 3건과 다른 선택을 비교합니다. 후보 사각형의 합집합으로 중복을 빼고 패널과 겹친 영역도 같은 방식으로 계산합니다. 분모는 입면 도해 전체이며, 차이는 반올림 전에 구했습니다. Shapely로 세 조건의 면적과 중첩률을 대조했습니다.',
    limit:'한 입면의 도해와 검토 기록입니다. 경계가 일부 겹쳐도 오탐으로 단정할 수 없습니다. 실제 창면적비나 모델 정확도를 측정하지 않았습니다.',
    refs:[
      {name:'IDEA Research · Grounding DINO',url:'https://github.com/IDEA-Research/GroundingDINO',use:'텍스트로 물체 후보를 탐지한 기존 기록 활용'},
      {name:'Shapely · unary_union',url:'https://shapely.readthedocs.io/en/stable/reference/shapely.unary_union.html',use:'영역의 합집합으로 중복 집계를 방지'}
    ],
    choices:['전체 11건','003번 추가','보류 6건 추가'],
    run(i=0){
      const approved=hall.filter(d=>d.state==='approved');
      const initial=[hall,hall.filter(d=>d.state==='approved'||d.id==='003'),hall.filter(d=>d.state!=='excluded')][i];
      const a=measure(initial),b=measure(approved);
      function panel(row,label,left){
        return {label,svg:draw(row,left),metrics:[['후보',row.records.length+'건'],['입면 점유율',pct(row.coverage)]]};
      }
      const diff=a.coverage-b.coverage;
      return {left:panel(a,'가정 · '+initial.length+'건 반영',true),right:panel(b,'검토 기록 · 3건 채택',false),
        finding:`${initial.length}건을 모두 반영하면 불투명 패널과 겹치는 면적이 입면의 ${pct(a.overlap)}로, 검토안의 ${pct(b.overlap)}보다 큽니다.`,
        delta:`점유율 −${diff.toFixed(2)}%p`,
        trace:[['입면 도해 기준','비교안','검토안'],['단순 합계',pct(a.gross),pct(b.gross)],['중복 차감',a.duplicate.toLocaleString('ko-KR')+' px²',b.duplicate+' px²'],['합집합',pct(a.coverage),pct(b.coverage)],['패널과 겹침',pct(a.overlap),pct(b.overlap)]]};
    }
  };
})();
