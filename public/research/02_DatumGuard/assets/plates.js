/* Standalone vector plates. The model marks come from the DXF records in result.json. */
(() => {
  'use strict';
  const ink='#162b40', muted='#50667b', rule='#afc0d0', light='#d9e3ed', blue='#055ce6', rust='#a33c24';
  const esc=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const q=x=>Math.round(x*1000)/1000;
  const n=x=>Number(x).toLocaleString('en-US').replace('-','−');
  const tx=(x,y,s,f=muted,z=13,w=500,a='middle',extra='')=>
    '<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+a+'" fill="'+f+'" font-size="'+z+'" font-weight="'+w+'" '+extra+'>'+esc(s)+'</text>';
  const path=(d,c=rule,w=1,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const ln=(x,y,X,Y,c,w,dash)=>path('M'+q(x)+' '+q(y)+'L'+q(X)+' '+q(Y),c,w,dash);
  const rect=(x,y,w,h,f,c='none',s=1)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'"/>';
  const circ=(x,y,r,f,c='none',s=1)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'"/>';
  const tr=(x,y,body,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
  const svg=(w,h,description,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+esc(description)+'" font-family="Pretendard, Arial, Malgun Gothic, sans-serif" style="font-variant-numeric:tabular-nums"><title>'+esc(description)+'</title>'+rect(0,0,w,h,'white')+body+'</svg>';

  // A ticked, dimensioned extent is an annotation. It is not an extra model line.
  function dim(a,b,y,label,c=muted) {
    const mid=(a+b)/2, gap=Math.min((b-a)/2-5,Math.max(14,label.length*3.96));
    return ln(a,y,mid-gap,y,rule)+ln(mid+gap,y,b,y,rule)+
      [a,b].map(x=>ln(x-3,y+3,x+3,y-3,c,1.15)).join('')+tx(mid,y+4.6,label,c,13.4,600);
  }
  function trace(k,project,c,w,tag='') {
    return '<polyline '+tag+' points="'+k.points.map(p=>project(p).map(q).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="square"/>';
  }
  function merit(r,i) {
    return [r.area+' m² 산정',r.units===4?'밀리미터 단위':'미터 단위','('+r.origin.map(n).join(', ')+')',
      r.blocks[1].size.join(' × ')+' mm',r.refs[0]?.ok?'참조 연결':'참조 누락','출력 길이 '+r.pdf.southLengthMm+' mm'][i];
  }
  const details=['북벽 개구부','단위 코드','원점 대조','두 번째 기둥','참조 격자','남측 벽 출력'];
  function inset(r,i,c) {
    let s='',lines=[];
    const pass=r.status==='PASS';
    if (i===0) {
      const [l,h]=r.ends, pix=90/r.gap;
      const p=([x,y])=>[38+(x-l[0])*pix,45+(l[1]-y)*pix];
      const door=r.geometry.filter(m=>m.kind==='door');
      s+=dim(38,128,19,n(r.gap),c)+ln(38,13,38,39,rule)+ln(128,13,128,39,rule);
      s+=ln(1,45,38,45,ink,3.3)+ln(128,45,165,45,ink,3.3);
      if (!r.door) s+=ln(38,45,128,45,c,1.5,'4 4');
      s+=door.map(m=>trace(m,p,c,m.points.length===2?2.6:1.8)).join('');
      s+=circ(38,45,3.1,'white',c,1.8)+circ(128,45,3.1,'white',c,1.8);
      lines=r.door?['문짝과 회전호','선 1개 · 호 1개']:['문 기호 없음','선 0개 · 호 0개'];
    }
    if (i===1) {
      s+=tx(83,35,'$INSUNITS',muted,14,600)+tx(83,82,String(r.units),c,39,700)+ln(22,98,144,98,light)+tx(83,123,r.units===4?'mm':'m',ink,19,600);
      lines=['가로 좌표 해석',n((r.upper[0]-r.origin[0])*(r.units===4 ? 0.001 : 1))+' m'];
    }
    if (i===2) {
      const p=([x,y])=>[20+x*.00138,27-y*.00138], [x,y]=p(r.origin),[X,Y]=p(r.upper);
      s+=path('M141 27H20V117',rule,1)+path('M137 24L141 27L137 30M17 113L20 117L23 113',muted);
      s+=tx(151,31,'X',muted,12,600)+tx(20,133,'−Y',muted,12,600);
      s+=ln(20,27,x,y,c,1.3,'3 3')+circ(20,27,3.4,'white',ink,1.6);
      s+=rect(x,Y,X-x,y-Y,'#f0f5fb',c,1.5)+circ(x,y,2.8,c);
      lines=['X  '+n(r.origin[0])+' mm','Y  '+n(r.origin[1])+' mm'];
    }
    if (i===3) {
      const a=r.blocks[1], [w,h]=a.size.map(x=>x*.187);
      s+=rect(83-w/2,85-h/2,w,h,'#f4f7fb',c,1.8);
      s+=dim(83-w/2,83+w/2,26,n(a.size[0]),c);
      s+=[-1,1].map(k=>ln(83+k*w/2,20,83+k*w/2,42,rule)).join('');
      s+=ln(83,40,83,139,rule,1,'5 3')+ln(12,85,154,85,rule,1,'5 3')+circ(83,85,2.3,c);
      lines=['C400  ·  삽입 배율','X '+a.scale[0].toFixed(1)+'   /   Y '+a.scale[1].toFixed(1)];
    }
    if (i===4) {
      const marks=r.geometry.filter(k=>k.kind==='grid'), ref=r.refs[0];
      if (marks.length) {
        const xx=marks.flatMap(m=>m.points.map(p=>p[0])), yy=marks.flatMap(m=>m.points.map(p=>p[1]));
        const x0=Math.min(...xx), y0=Math.max(...yy), sc=136/(Math.max(...xx)-x0);
        s+=marks.map(m=>trace(m,([x,y])=>[15+(x-x0)*sc,28+(y0-y)*sc],c,1.7)).join('');
      } else s+=tx(83,84,'연결 끊김',c,17,700);
      lines=[ref.path,'참조선 '+marks.length+'개'];
    }
    if (i===5) {
      // This locator shows only the observed plotted model, never model-only lines.
      const pp=([x,y])=>[22+(x-r.origin[0])*.0102,117-(y-r.origin[1])*.0102];
      s+=r.geometry.filter(m=>m.plot).map(m=>trace(m,pp,m.kind==='wall'?ink:muted,1.25)).join('');
      s+=ln(22,125,144.4,125,c,2,pass?'':'4 4')+tx(83,23,'A3    1 : 50',muted,13,600);
      lines=[r.printWalls?'A-WALL 출력':'A-WALL 제외','PDF  '+n(r.pdf.southLengthMm)+' mm'];
    }
    return {detail:rect(0,0,166,150,'#fbfcfe',light)+s, lines};
  }
  function panel(r,i,plot=false,guide=true,narrow=false,side=null) {
    const pass=r.status==='PASS', c=pass?blue:rust, w=narrow?404:590;
    const label=side??(pass?'a':'b');
    const [ox,oy]=r.origin, [ux,uy]=r.upper;
    const xy=([x,y])=>[48+(x-ox)*.027,294-(y-oy)*.027];
    let body=tx(10,25,'('+label+')',ink,16,700,'start')+tx(42,25,r.file,ink,16,650,'start')+
      tx(126,25,pass?'정상':'결함',c,14,700,'start')+tx(w-10,25,merit(r,i),ink,15,650,'end')+ln(10,39,w-10,39,light);
    if (guide && i===0) {
      body+=rect(48,78,108,216,pass?'#ecf4ff':'#fdf1ec');
      body+=tx(102,192,pass?'32 m²':'산정 제외',c,15,650)+tx(264,138,'32 m²',muted,14,500)+tx(264,243,'32 m²',muted,14,500);
    }
    const style={wall:[ink,2.6],door:[blue,2.1],grid:[blue,1.25],column:[ink,1.7],extra:[muted,1]};
    body+='<g class="dxf-entities"'+((!guide&&!narrow)?' transform="translate(93 0)"':'')+'>'+r.geometry.filter(m=>!plot||m.plot).map(m=>{
      const [color,stroke]=style[m.kind]||style.extra;
      return trace(m,xy,(guide&&i===3&&r.blocks[1].handle===m.handle)?c:color,stroke,'data-handle="'+esc(m.handle)+'" data-kind="'+esc(m.kind)+'"');
    }).join('')+'</g>';
    if (guide) {
      body+=ln(48,302,48,330)+ln(372,302,372,330)+dim(48,372,321,n(ux-ox));
      body+=ln(12,78,40,78)+ln(12,294,40,294)+'<g transform="translate(22 294) rotate(-90)">'+dim(0,216,0,n(uy-oy))+'</g>';
      if (i===0) {
        const [[x,y],[X]]=r.ends.map(xy);
        if(!r.door)body+=ln(x,y,X,y,c,1.8,'3 3');
        body+=circ((x+X)/2,y+8,23,'none',c,1.5);
        if(!narrow)body+=path('M118 69L133 54H478L489 66',c,1.1,'4 3');
      }
      if (i===1) body+=tx(262,138,'좌표값 12,000',c,14,600);
      if (i===2) body+=circ(48,294,5.5,'white',c,2.5)+path('M53 289L74 264H118',c,1.3)+tx(96,257,'좌하단',c,14,600);
      if (i===3) {
        const [x,y]=xy(r.blocks[1].xy);
        body+=circ(x,y,20,'none',c,1.5);
        if(!narrow) body+=path('M290 173L323 141H405',c,1.1,'4 3');
      }
      if(i===4) {
        body+=path('M217 96H284V147H217Z',c,1.5,'4 3');
        if(!narrow)body+=ln(284,121,405,121,c,1.1,'4 3');
      }
      if(i===5)body+=ln(48,301,372,301,c,2,pass?'':'5 4');
      const insetData=inset(r,i,c), l=insetData.lines;
      if(narrow) {
        body+=ln(10,343,394,343,light)+tr(13,353,insetData.detail,.85)+tx(178,389,details[i],muted,15,600,'start')+tx(178,422,l[0],c,17,700,'start')+tx(178,451,l[1],ink,16,550,'start');
      } else {
        body+=tx(489,82,details[i],muted,14,600)+tr(406,96,insetData.detail)+tx(489,276,l[0],c,15.1,700)+tx(489,299,l[1],muted,14,550);
      }
    }
    if(guide&&!narrow) body+=tx(48,348,i===1?'원시 좌표값':'치수 단위  mm',muted,12,500,'start')+
      tx(572,348,plot?'출력 레이어':'모델 선',muted,12,500,'end');
    return body;
  }
  function plan(r,i=0,plot=false,guide=true,narrow=false){
    return svg(narrow?404:590,narrow&&guide?493:354,r.file+' '+r.reason+' · '+(plot?'출력 레이어':'모델 선')+' · '+merit(r,i),panel(r,i,plot,guide,narrow));
  }
  function pair(d,i=0,plot=false,guide=true){
    const a=d.cases[2*i], b=d.cases[2*i+1];
    return svg(1200,354,a.reason+' / '+b.reason,panel(a,i,plot,guide)+ln(600,0,600,340,light)+tr(610,0,panel(b,i,plot,guide)));
  }

  const topics=['출입구','단위','공유 좌표','블록','외부 참조','출력'];
  function distribution(d,choice=0,narrow=false) {
    const M=d.metrics;
    let body='';
    if (!narrow) {
      // Equal horizontal offsets put all five successive observations on view.
      const W=1200, H=242, left=70, right=1186, step=(right-left)/12;
      const x=i=>left+(i+.5)*step, y=t=>194-(t-5)*8.35;
      body+=rect(left+choice*2*step,36,2*step,202,'#f3f7ff');
      body+=tx(3,19,'검사 시간 (ms)',ink,14,650,'start');
      body+=circ(713,14,3.7,blue)+tx(724,19,'개별 측정',muted,13.5,550,'start');
      body+=ln(823,14,856,14,ink,2.7)+tx(865,19,'파일별 중앙값',muted,13.5,550,'start');
      body+=ln(991,14,1023,14,muted,1.35,'4 3')+tx(1031,19,'전체 중앙값 '+M.medianMs.toFixed(3)+' ms',muted,13.5,550,'start');
      body+=ln(0,31,W,31,light);
      for(let i=0;i<=6;i++) body+=ln(left+i*step*2,36,left+i*step*2,238,light,1);
      for (let t of [5,10,15,20]) body+=tx(left-14,y(t)+4,t,muted,13,550,'end')+ln(left,y(t),right,y(t),light,1);
      body+=ln(left,y(M.medianMs),right,y(M.medianMs),muted,1.2,'4 4');
      body+=tx(56,53,'중앙값',muted,12.5,550,'end')+tx(56,220,'파일',muted,12.5,550,'end');
      d.cases.forEach((r,i)=>{
        const active=Math.floor(i/2)===choice,c=active?blue:'#73879e',mid=active?blue:'#304863',X=x(i);
        body+='<g class="dg-file" data-file="'+r.file+'"><title>'+esc(r.file+' · 측정값 '+r.timesMs.join(', ')+' ms')+'</title>';
        body+=tx(X,53,r.medianMs.toFixed(3),active?blue:muted,14,active?750:550);
        body+=ln(X-26,y(r.medianMs),X+26,y(r.medianMs),mid,active?3:2.3);
        body+=r.timesMs.map((v,k)=>circ(X+(k-2)*9.5,y(v),active?3.9:3.25,c,'white',.8)).join('');
        body+=tx(X,220,r.file.slice(0,3),active?blue:ink,14,active?750:550)+'</g>';
      });
      return svg(W,H,'DXF 12개 검사 시간. 각 5회 측정. 총 60회 중앙값 '+M.medianMs+' ms. 선택 주제 '+topics[choice],body);
    }
    const x=t=>53+(t-5)*17.2, y=i=>91+i*31, W=402, H=458;
    body+=rect(2,y(choice*2)-15,396,62,'#f3f7ff');
    body+=circ(10,14,3.5,blue)+tx(21,19,'측정값',muted,14,550,'start');
    body+=ln(82,14,98,14,ink,2.5)+tx(104,19,'파일 중앙값',muted,14,550,'start');
    body+=ln(196,14,213,14,muted,1.2,'4 3')+tx(220,19,'전체 중앙값 '+M.medianMs.toFixed(3)+' ms',muted,14,550,'start');
    body+=ln(0,33,W,33,light);
    body+=tx(6,60,'파일',muted,13.8,550,'start')+tx(178,52,'검사 시간 (ms)',ink,14.5,600)+tx(396,59,'중앙값',muted,14,600,'end');
    for (let t of [5,10,15,20]) body+=tx(x(t),70,t,muted,13,500)+ln(x(t),78,x(t),448,light,1);
    for(let i=0;i<=6;i++) body+=ln(1,y(i*2)-15,399,y(i*2)-15,light,1);
    body+=ln(x(M.medianMs),78,x(M.medianMs),448,muted,1.2,'4 4');
    d.cases.forEach((r,i)=>{
      const active=Math.floor(i/2)===choice,c=active?blue:'#73879e',mid=active?blue:'#304863',Y=y(i);
      body+='<g class="dg-file" data-file="'+r.file+'"><title>'+esc(r.file+' · '+r.timesMs.join(', ')+' ms')+'</title>';
      body+=tx(7,Y+5,r.file.slice(0,3),mid,15,650,'start');
      body+=ln(x(r.medianMs),Y-11,x(r.medianMs),Y+11,mid,2.1);
      body+=r.timesMs.map((v,k)=>circ(x(v),Y+(k-2)*4.35,active?3:2.7,c,'white',.65)).join('');
      body+=tx(396,Y+5,r.medianMs.toFixed(3),mid,15.3,active?700:550,'end')+'</g>';
    });
    return svg(W,H,'DXF 파일별 검사 시간 분포, 단위 ms, 선택 주제 '+topics[choice],body);
  }
  // Export the same marks as the review page. All font families have local fallbacks.
  globalThis.DGPlate={plan,pair,distribution,merit};
})();
