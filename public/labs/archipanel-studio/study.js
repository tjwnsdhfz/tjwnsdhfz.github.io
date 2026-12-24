// A3 sample, measured in mm. Search only translations of the renderer frame.
(() => {
  'use strict';
  const lab = globalThis.panelLab;
  const { widthMm: W, heightMm: H, safeMarginMm: margin } = lab.board;
  const gap = 5;
  const base = lab.original[lab.target];
  const fixed = lab.original.filter(e => e !== base && e.visible && e.boardId === base.boardId && e.type !== 'group');
  const neighbor = fixed.find(e => e.id === 'sample-field-2');
  const rule = fixed.find(e => e.id === 'sample-rule');
  const right = e => e.xMm + e.widthMm;
  const bottom = e => e.yMm + e.heightMm;
  // Signed separation of axis-aligned bounding boxes. Negative = overlap on both axes.
  // Lines use the centreline. A valid pair has at least one separating axis with gap >= 5.
  const separation = (a,b) => Math.max(a.xMm-right(b), b.xMm-right(a), a.yMm-bottom(b), b.yMm-bottom(a));
  const safe = frame => fixed.every(e => separation(e,frame) >= gap);
  function nearest(frame) {
    const v = {...frame};
    let best, d2 = Infinity;
    for (let y = margin; y <= H-margin-frame.heightMm; ++y) {
      v.yMm = y;
      for (let x = margin; x <= W-margin-frame.widthMm; ++x) {
        v.xMm = x;
        const d = (x-frame.xMm)**2 + (y-frame.yMm)**2;
        if (d >= d2 || !safe(v)) continue;
        d2=d;
        best={...v};
      }
    }
    if (!best) throw new Error('고정 크기로 배치할 수 있는 위치가 없습니다.');
    return best;
  }
  const inks = ['#ed7613','#0966ff'];
  const m = n => (n < 0 ? '−'+Math.abs(n) : n)+' mm';
  const dir = n => n===0 ? '0' : (n<0?'−':'+')+Math.abs(n);
  const txt = (x,y,s,fill='#213951',a='start',size=14,weight=600) =>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${a}">${s}</text>`;
  const box = (x,y,w,h,fill,stroke='none',extra='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
  function panel(frame, index, changed) {
    const v = index === 1;
    const color = inks[Number(changed)];
    const clearance = lab.clearance(frame);
    const space = Math.min(...fixed.map(e=>separation(frame,e)));
    const S = .588, X = x => 16+x*S, Y = y => 21+y*S;
    const fixedEdge = v ? bottom(rule) : right(neighbor);
    const edge = v ? frame.yMm : frame.xMm;
    const err = edge-fixedEdge;
    const section = err<0 ? '겹침 '+m(-err) : '간격 '+m(err);
    const frameTitle = v ? '제목선 ↔ 렌더' : '도식 ↔ 렌더';
    const tag = changed ? '조정 후' : '조정 전';
    const desc = `${tag} 렌더 프레임. ${frameTitle} ${section}, 종이 끝까지 ${m(clearance)}`;
    // A section along X or Y. Its magnification is identical on both sides.
    const A=386, B=A+err*2.35, T=A+gap*2.35;
    const plates = [fixed.find(e=>e.id==='sample-field-1'),neighbor,frame];
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" role="img" aria-label="${desc}" font-family="Pretendard"><title>${desc}</title>`;
    s+=`<path d="M16 16V9H95 M184 9H263V16" stroke="#94aec2" fill="none"/>`+txt(139,14,'420 mm','#536f84','middle',13);
    s+=box(16,21,W*S,H*S,'#fff','#627f95');
    s+=box(X(margin),Y(margin),(W-2*margin)*S,(H-2*margin)*S,'none','#8aa1b4','stroke-dasharray="3 2"');
    for (const item of fixed.filter(e=>e.type==='text')) {
      s+=box(X(item.xMm),Y(item.yMm),item.widthMm*S,item.heightMm*S,'#d9e5ee');
    }
    s+=`<path d="M${X(rule.xMm)} ${Y(rule.yMm)}h${rule.widthMm*S}" stroke="#233c51" stroke-width="1.5"/>`;
    plates.forEach((e,i)=>{
      const x=X(e.xMm), y=Y(e.yMm), w=e.widthMm*S, h=e.heightMm*S;
      s+=box(x,y,w,h,i===2?color:'#e9f0f7',i===2?color:'#7496b2',i===2?'fill-opacity=".17" stroke-width="1.8"':'');
      s+=txt(x+w/2,y+h/2+4,['도면','도식','렌더'][i],i===2?changed?'#004fbf':'#a74805':'#425c73','middle',14,700);
    });
    if (!changed && err<0) {
      const x0=frame.xMm;
      const w=v ? Math.min(right(frame),right(rule))-x0 : -err;
      const y0=v?edge:Math.max(neighbor.yMm,frame.yMm);
      const h=v?-err:Math.min(bottom(frame),bottom(neighbor))-y0;
      s+=box(X(x0),Y(y0),w*S,h*S,color,'none','fill-opacity=".53"');
    }
    // Dimension line points to the offending frame edge in the scaled drawing.
    const xx = X(frame.xMm), yy = v?Y(frame.yMm):Y(frame.yMm+26);
    s+=`<path d="M${xx} ${yy}H279L297 67" stroke="${color}" stroke-dasharray="3 3" fill="none"/><circle cx="${xx}" cy="${yy}" r="3" fill="${color}"/>`;
    s+=txt(301,25,frameTitle)+txt(466,25,v?'Y축':'X축','#536f84','end',13);
    s+=box(302,41,164,51,'#f5f8fa');
    s+=box(302,48,A-302,18,'#c6d6e5');
    s+=box(B,67,466-B,18,color,'none','fill-opacity=".55"');
    if(err<0)s+=box(B,48,A-B,37,color,'none','fill-opacity=".28"');
    s+=`<path d="M${A} 38V95" stroke="#45647f"/><path d="M${T} 38V95" stroke="#647f9c" stroke-dasharray="3 2"/><path d="M${B} 56V95" stroke="${color}" stroke-width="2"/>`;
    s+=txt(301,114,section,changed?'#095ed7':'#ac4a03','start',17,700);
    s+=txt(301,135,'최소 간격 5 mm','#536f84','start',13);
    s+=`<path d="M301 147H466" stroke="#d4e1ed"/>`;
    s+=txt(301,167,'가장자리 여백','#536f84','start',13)+txt(466,167,m(clearance),clearance<margin?'#ac4a03':'#213951','end',14,700);
    s+=txt(301,190,'기준 10 mm','#536f84','start',13)+txt(466,190,clearance>=margin?'충족':'미달',clearance>=margin?'#095ed7':'#ac4a03','end',14);
    return {label:changed?'최소 이동 후':'편집 직후',svg:s+'</svg>',
      metrics:[['최소 간격',m(space)],['가장자리',m(clearance)]]};
  }
  const scenarios = [[241,108],[295,42],[267,79]];
  (globalThis.LabStudies ||= {})['archipanel-studio'] = {
    title:'A3 도면 겹침과 여백 자동 조정',
    scope:'A3 예제 · 6개 요소',
    need:'제출용 패널에서 렌더 한 장을 옮길 때 옆 도면을 가리거나 재단 여백을 침범하는지 확인합니다.',
    method:'원본 A3에서 렌더 프레임만 옮긴 세 조건입니다. 기존 40×40칸 밀도 분석에 실제 mm 간격 검사를 더했습니다. 다른 다섯 요소를 고정하고 1 mm 간격으로 모든 좌표를 검사해 가장 짧은 직선 이동을 찾습니다. 두 축 중 한 방향으로 5 mm 이상 떨어지고 종이 끝에서 10 mm 이상 남아야 합니다.',
    limit:'10 mm는 예제의 안전 여백, 5 mm는 실험용 간격입니다. 회전 없는 사각형과 선의 중심선을 기준으로 하며 실제 인쇄 품질이나 미적 완성도는 평가하지 않습니다.',
    refs:[
      {name:'Adobe InDesign · Live Preflight',url:'https://helpx.adobe.com/indesign/desktop/print/preflight/live-preflighting.html',use:'편집 중 설정한 출력 조건을 위반하는 요소를 찾는 방식'},
      {name:'Adobe InDesign · Adjust Layout',url:'https://helpx.adobe.com/indesign/desktop/layout-and-grid-tools/apply-layout-adjustments/adjust-page-or-spread-layout.html',use:'배치 변경 때 다른 요소의 정렬과 간격을 보존하는 원칙'}
    ],
    choices:['도식 겹침','제목선 침범','간격 부족'],
    run(i=0) {
      const [xMm,yMm]=scenarios[i];
      const before={...base,xMm,yMm}, after=nearest(before);
      const dx=after.xMm-xMm, dy=after.yMm-yMm, distance=Math.hypot(dx,dy);
      const a=Math.min(...fixed.map(e=>separation(before,e)));
      const d=distance.toFixed(1);
      return {
        left:panel(before,i,false),right:panel(after,i,true),
        finding:`렌더 크기를 유지하고 ${d} mm 옮겨 ${a<0?'겹침을 해소하고 ':''}간격 5 mm와 가장자리 여백 10 mm 이상을 확보했습니다.`,
        delta:`최소 이동 ${d} mm`,
        trace:[['검사 항목','편집 직후','이동 후','조건'],
          ['왼쪽 위치',m(xMm),m(after.xMm),'ΔX '+dir(dx)+' mm'],
          ['위쪽 위치',m(yMm),m(after.yMm),'ΔY '+dir(dy)+' mm'],
          ['요소 간격',m(a),m(Math.min(...fixed.map(e=>separation(after,e)))),'≥ 5 mm'],
          ['가장자리',m(lab.clearance(before)),m(lab.clearance(after)),'≥ 10 mm']]
      };
    }
  };
})();
