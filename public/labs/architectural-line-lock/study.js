(() => {
  'use strict';
  const blue='#0966ff',orange='#ed7613';
  // Derive the whole-line audit from actual RGB values, independent of selected bits.
  function audit(result) {
    const {width:w,height:h}=result.source;
    const lost=new Uint8Array(w*h);
    let count=0;
    for (let k=0;k<w*h;k++){
      const j=k*3,a=result.source.data,b=result.output.data;
      if(result.lines[k] && (a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2])){
        lost[k]=1;count++;
      }
    }
    const seen=new Uint8Array(w*h);
    let regions=0,biggest=0;
    for(let k=0;k<lost.length;k++){
      if(!lost[k]||seen[k])continue;
      regions++;
      const todo=[k];seen[k]=1;
      for(let n=0;n<todo.length;n++){
        const at=todo[n],x=at%w,y=Math.floor(at/w);
        for(let v=Math.max(0,y-1);v<=Math.min(h-1,y+1);v++)
          for(let u=Math.max(0,x-1);u<=Math.min(w-1,x+1);u++){
            const j=v*w+u;
            if(lost[j]&&!seen[j]){seen[j]=1;todo.push(j);}
          }
      }
      biggest=Math.max(biggest,todo.length);
    }
    return {...result,lost,count,regions,biggest};
  }
  // Use a summed-area table. Both panels zoom to the same highest-loss crop.
  function target(r){
    const {width:w,height:h}=r.source;
    const a=new Uint32Array((w+1)*(h+1)),row=w+1;
    for(let y=1;y<=h;y++) for(let x=1;x<=w;x++){
      const k=y*row+x;
      a[k]=r.lost[(y-1)*w+x-1]+a[k-1]+a[k-row]-a[k-row-1];
    }
    const box={x:0,y:0,w:24,h:16,n:-1};
    for(let y=0;y<=h-box.h;y++)for(let x=0;x<=w-box.w;x++){
      const k=y*row+x,d=box.h*row,b=box.w;
      const n=a[k+d+b]-a[k+d]-a[k+b]+a[k];
      if(n>box.n)Object.assign(box,{x,y,n});
    }
    return box;
  }
  function draw(row,layer,crop,left){
    const {width,height}=row.source;
    const tone=left?orange:blue;
    function raster(x0,y0,w,h){
      const paths=new Map();
      function color(i){
        if(row.lines[i] & (1<<layer))return row.lost[i]?orange:blue;
        if(row.lines[i])return '#456477';
        if(row.classes[i]===3)return '#b3bfc7';
        const r=row.output.data[i*3];
        return ({214:'#e7f0ed',219:'#e2e9f0',248:'#fcf1d4',237:'#ceddeb',255:'#fff',140:'#98bdaa'})[r]||'#ebf3f9';
      }
      for(let y=y0;y<y0+h;y++){
        let x=x0;
        while(x<x0+w){
          const from=x,c=color(y*width+x);
          do {x++;} while(x<x0+w&&color(y*width+x)===c);
          if(c!=='#fff') paths.set(c,(paths.get(c)||'')+`M${from-x0} ${y-y0}h${x-from}v1H${from-x0}Z`);
        }
      }
      return [...paths].map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('');
    }
    const x=8+crop.x*1.16,y=5+crop.y*1.16;
    let grid='';
    for(let k=1;k<24;k++) grid+=`M${k*8} 0v128`;
    for(let k=1;k<16;k++) grid+=`M0 ${k*8}h192`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" role="img" aria-label="${globalThis.LineLock.groups[layer].name} 손실 ${row.count}픽셀 및 같은 좌표의 확대도" font-family="Pretendard">
      <g transform="translate(8 5) scale(1.16)" shape-rendering="crispEdges">${raster(0,0,width,height)}</g>
      <rect x="${x}" y="${y}" width="27.84" height="18.56" fill="none" stroke="${tone}" stroke-width="1.6"/>
      <path d="M${x+27.84} ${y+9.28}H244L270 88" fill="none" stroke="${tone}" stroke-width="1.15" stroke-dasharray="3 3"/>
      <g transform="translate(270 24)">
        <g transform="scale(8)" shape-rendering="crispEdges">${raster(crop.x,crop.y,crop.w,crop.h)}</g>
        <path d="${grid}" stroke="#819eb0" stroke-opacity=".40" stroke-width=".6"/>
        <rect width="192" height="128" fill="none" stroke="#a0b9cd"/>
      </g>
      <g fill="#203b52" font-size="13" font-weight="600" text-anchor="middle">
       <text x="118" y="198">합성 배치도 · 192 × 152 px</text>
       <text x="366" y="176" fill="${left?'#b45304':blue}">확대 영역 손실 ${left?crop.n:0} px</text>
       <text x="366" y="198">24 × 16 px · 같은 위치</text>
      </g>
    </svg>`;
  }
  (globalThis.LabStudies ||= {})['architectural-line-lock']={
    title:'채색 후 사라진 도면 선 찾기',scope:'합성 배치도 · 2 px 이동',
    need:'도면을 채색한 뒤 검수할 때 보호 목록에서 빠진 치수선이나 글자는 선택 영역 검사만으로 찾기 어렵습니다.',
    method:'한 종류를 뺀 결과와 여섯 종류를 모두 보호한 결과를 대조합니다. 원본 선 전체에서 색이 바뀐 픽셀을 찾아 대각선을 포함한 여덟 방향으로 묶고 손실이 가장 큰 구역을 확대합니다. OpenCV로 전체 픽셀 차이와 연결 구역 수도 대조했습니다.',
    limit:'위치가 일치하는 합성 도면의 원본 선만 검사합니다. 2 px 이동은 일부 구역에 적용했고, 선 바깥에 남은 번짐은 별도로 셌습니다.',
    refs:[
      {name:'Mapbox · pixelmatch',url:'https://github.com/mapbox/pixelmatch',use:'픽셀 차이 지도와 손실이 밀집한 구역 비교'},
      {name:'OpenCV · connectedComponentsWithStats',url:'https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html',use:'서로 붙은 손실 픽셀의 개수와 크기 집계'}
    ],
    choices:['치수선','글자','수목'],
    run(i=0){
      const api=globalThis.LineLock,layer=[api.dimension,4,5][i],name=api.groups[layer].name;
      const a=audit(api.experiment(2,api.all & ~(1<<layer))),b=audit(api.experiment(2,api.all));
      const crop=target(a);
      const panel=(row,label,left)=>({label,svg:draw(row,layer,crop,left),
        metrics:[['원본 선 손실',row.count+' px'],['손실 구역',row.regions+'곳']]});
      return {left:panel(a,name+' 보호 누락',true),right:panel(b,'6종 모두 보호',false),
        finding:`선택 영역 검사는 통과했지만 원본 전체를 대조하자 ${name}에서 ${a.count} px 손실을 찾았습니다.`,
        delta:`손실 −${a.count-b.count} px`,
        trace:[['전체 도면 기준','일부 보호','전체 보호'],['보호 영역 변화',a.stats.difference+' px',b.stats.difference+' px'],['원본 선 손실',a.count+' px',b.count+' px'],['최대 연결 손실',a.biggest+' px',b.biggest+' px'],['선 밖 번짐',a.stats.spill+' px',b.stats.spill+' px']]};
    }
  };
})();
