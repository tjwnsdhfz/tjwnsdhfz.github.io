(() => {
  'use strict';
  const accent = '#0966ff', warn = '#ed7613', ink = '#203b52';
  // Exact topology, before any snap tolerance. Node all endpoint-on-segment T joints.
  // Assumes the six axis-aligned wall axes of the sample, without crossing X joints.
  function graph(lines) {
    const walls = Object.entries(lines).filter(([name])=>name.startsWith('wall-')).map(([,s])=>s);
    const points = [...new Map(walls.flatMap(s=>[s.a,s.b]).map(p=>[p.join(','),p])).values()];
    const links = points.map(()=>new Set());
    for (const {a,b} of walls) {
      const on = points.map((p,i)=>({p,i})).filter(({p})=>
        (p[0]-a[0])*(b[1]-a[1])===(p[1]-a[1])*(b[0]-a[0]) &&
        p.every((v,k)=>v>=Math.min(a[k],b[k]) && v<=Math.max(a[k],b[k]))
      ).sort((x,y)=>x.p[0]-y.p[0]||x.p[1]-y.p[1]);
      for(let k=1;k<on.length;k++){
        const u=on[k-1].i,v=on[k].i;
        links[u].add(v); links[v].add(u);
      }
    }
    const marked = new Set();
    function visit(i){ if(marked.has(i)) return; marked.add(i); links[i].forEach(visit); }
    let components=0;
    links.forEach((_,i)=>{if(!marked.has(i)){components++; visit(i);}});
    const edges=links.reduce((n,row)=>n+row.size,0)/2;
    return {loose:links.filter(row=>row.size===1).length, faces:edges-points.length+components};
  }
  function read(gap) {
    const dg=globalThis.DatumGuard;
    const row=dg.inspectDxf(dg.makeDxf(gap,dg.defaults.offset));
    const sum=row.rooms.reduce((n,r)=>n+(r.area??0),0);
    return {...row,...graph(row.lines),sum};
  }
  function drawing(row) {
    const c=row.gap ? warn:accent;
    const xy=(x,y,z=0)=>[128+15*x-11*y,36+5*x+7.4*y-z];
    const at=([x,y])=>[x/1000,8-y/1000];
    const path=(pts,stroke,w=1,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-dasharray="${dash||'none'}"/>`;
    const poly=(pts,fill,stroke='#aac1d0')=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width=".9"/>`;
    const txt=(x,y,text,color=ink,size=13)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="600" text-anchor="middle">${text}</text>`;
    const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.7" fill="${c}" stroke="#fff" stroke-width="1.3"/>`;
    let s=poly([xy(0,0),xy(12,0),xy(12,8),xy(0,8)],'#f0f6fb');
    s+=poly([xy(0,0),xy(4,0),xy(4,8),xy(0,8)],row.gap?'#ffedd8':'#d7e8ff',c);
    for(let x=1;x<12;x++)s+=path([xy(x,0),xy(x,8)],'#ccdae3',.55);
    for(let y=1;y<8;y++)s+=path([xy(0,y),xy(12,y)],'#ccdae3',.55);
    // Openings in axis coordinates, with low cut walls to retain the floor plan.
    for(const key of ['north','west','studio','core','east','south']){
      const id='wall-'+key, wall=row.lines[id];
      const to=at(wall.b),from=at(wall.a);
      const opening=globalThis.DatumGuard.openings.find(o=>o[1]===id);
      const spans=[[from,to]];
      if(opening){
        const cut=row.lines[opening[0]];
        spans.splice(0,1,[from,at(cut.a)],[at(cut.b),to]);
        s+=path([xy(...at(cut.a)),xy(...at(cut.b))],'#549fd1',2.5);
      }
      for(const [a,b] of spans){
        const h=['west','north'].includes(key)?17:9;
        s+=poly([xy(...a),xy(...b),xy(...b,h),xy(...a,h)],a[0]===b[0]?'#a9c5d5':'#d0e1ea','#7496aa');
        s+=path([xy(...a,h),xy(...b,h)],'#567d92',1.5);
      }
    }
    s+=txt(110,80,row.closed?'32 ㎡':'미산정',row.closed?accent:'#a95100')+txt(226,87,'32 ㎡')+txt(181,119,'32 ㎡');
    s+=path([xy(0,8),xy(0,10),xy(12,10),xy(12,8)],'#89a3b4',.9);
    s+=txt(100,159,'12 m')+path([xy(12,0),xy(13,0),xy(13,8),xy(12,8)],'#89a3b4',.9);
    s+=txt(300,143,'8 m');
    s+=`<circle cx="129" cy="19" r="10" fill="none" stroke="${c}" stroke-width="2"/>`;
    s+=path([[139,19],[293,19],[343,55]],c,1.1,'4 3');
    s+=`<rect x="342" y="40" width="122" height="117" fill="#f6f9fc" stroke="#d4e1ea"/>`;
    const end=row.gap?416:368;
    s+=path([[368,135],[368,72]],'#7f9db0',6)+path([[end,72],[447,72]],'#7f9db0',6);
    if(row.gap) s+=path([[368,72],[end,72]],warn,1.7,'4 3')+dot(416,72);
    s+=dot(368,72)+txt(417,113,row.gap?'분리':'일치',row.gap?'#a95100':accent,14);
    s+=txt(403,178,`${row.gap} mm`,c,16)+txt(403,198,'북서 모서리 · 모식도','#597285');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" role="img" aria-label="12 m × 8 m 평면의 북서 모서리 틈 ${row.gap} mm, 닫힌 영역 ${row.faces}개" font-family="Pretendard">${s}</svg>`;
  }
  (globalThis.LabStudies ||= {})['datumguard']={
    title:'외벽 틈과 실별 면적 검증',scope:'12 × 8 m 예제 DXF',
    need:'설계자가 CAD 평면에서 면적표를 뽑을 때 외벽이 열린 실을 먼저 찾아야 인접한 실의 면적까지 버리지 않습니다.',
    method:'벽 중심선 6개를 T자 접점에서 나눕니다. 연결선 수에서 꼭짓점 수를 빼고 연결망 수를 더해 보정 전 닫힌 영역을 셉니다. 면적표는 별도로 1 mm 이하의 틈을 이어 계산하고, 모서리를 맞춘 대안과 비교합니다.',
    limit:'이 예제의 직교 직선과 북서 모서리 한 곳만 검사합니다. 1 mm는 실험 설정입니다. ezdxf로 도면을 다시 읽고 Shapely에서 7개 간격의 실 면적을 대조했습니다. 의도한 개방부인지는 설계자가 확인해야 합니다.',
    refs:[
      {name:'ezdxf · EdgeMiner',url:'https://ezdxf.readthedocs.io/en/stable/edgeminer.html',use:'연결점과 열린 끝점 구분'},
      {name:'Shapely · polygonize_full',url:'https://shapely.readthedocs.io/en/stable/reference/shapely.polygonize_full.html',use:'닫힌 면과 끊긴 선을 분리해 보고하는 방식'}
    ],
    choices:['300 mm 틈','1 mm 경계','1.0001 mm 틈'],
    run(i=0){
      const a=read([300,1,1.0001][i]), b=read(0);
      function panel(r,label){
        return {label,svg:drawing(r),metrics:[['열린 끝점',r.loose+'개'],['산정 합계',r.sum+' ㎡']]};
      }
      return {
        left:panel(a,'원본 DXF'),right:panel(b,'끝점을 맞춘 대안'),
        finding:a.closed?'1 mm 틈은 허용 범위여서 면적은 같지만 원본 선에는 열린 끝점이 2개 남습니다.':`${a.gap} mm 틈을 닫으면 빠졌던 출입·서비스실 32 ㎡를 면적표에 포함할 수 있습니다.`,
        delta:a.closed?'열린 끝점 −2개':'산정 합계 +32 ㎡',
        trace:[['검사','원본','조정안'],['끝점 간격',a.gap+' mm','0 mm'],['보정 전 닫힌 영역',a.faces+'개',b.faces+'개'],['허용 오차 적용',a.bridge?'가상 연결':'연결 보류','연결 불필요'],...a.rooms.map((r,k)=>[r.name,r.area===null?'미산정':r.area+' ㎡',b.rooms[k].area+' ㎡'])]
      };
    }
  };
})();
