/* SiteRanker – orthographic study figures. Data is captured at load time; no network, fonts or external references required. */
(() => {
  'use strict';
  const D = window.RESULT, plans = D.plans, site = D.site;
  const H = D.conditions.heightPerFloor_m;
  const ink = '#172938', blue = '#055ce6', secondary = '#526578';
  const text = (x,y,str,size=13,fill=ink,weight=500,anchor='middle') =>
    '<text x="'+n(x)+'" y="'+n(y)+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'" text-anchor="'+anchor+'">'+str+'</text>';
  const start = (w,h,label,meta) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" role="img" aria-label="'+label+'" font-family="Pretendard, Arial, Malgun Gothic, sans-serif" style="font-variant-numeric:tabular-nums;max-width:100%;height:auto"><title>'+label+'</title><desc>'+meta+'</desc><rect width="100%" height="100%" fill="#fff"/>';
  const n = x => String(Math.round(x*100)/100);
  const xy = pts => pts.map(pt => pt.map(n).join(',')).join(' ');
  const seg = (x,y,X,Y,c='#cfdbe5',w=1) => '<line x1="'+n(x)+'" y1="'+n(y)+'" x2="'+n(X)+'" y2="'+n(Y)+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  const keys = ['2 미만', '2–4','4–6','6–7','7 이상'];
  const tones = ['#b34120','#aa6a11','#647f38','#18897b','#075550'];
  const band = h => h<2?0:h<4?1:h<6?2:h<7?3:4;
  const getPlan = id => {
    const p = plans.find(p => p.key===id);
    if(!p) throw RangeError('GJ2065 배치는 A, B, C 중에서 선택하세요.');
    return p;
  };

  // Camera is in the +X, -Y, +Z octant. A box behind another along the viewing ray
  // must precede it. Opposite ordering on X and Y means disjoint projections.
  function pieces(p,cos,sin){
    const eps=1e-5, pre=(a,b)=>a.x+a.w<=b.x+eps || a.y>=b.y+b.d-eps;
    const q=p.masses.map((m,i)=>({...m,piece:i+1,depth:(m.x+m.w/2)*cos-(m.y+m.d/2)*sin})).sort((a,b)=>a.depth-b.depth);
    const order=[];
    while(q.length){
      const k=q.findIndex(a=>!q.some(b=>pre(b,a) && !pre(a,b)));
      if(k===-1) throw Error('순환 투영 순서');
      order.push(q.splice(k,1)[0]);
    }
    return order;
  }

  function axon(id,{compact=false}={}){
    const p=getPlan(id), W=compact?390:1040, T=compact?205:430;
    const az=52*Math.PI/180, el=29*Math.PI/180;
    const c=Math.cos(az), s=Math.sin(az), t=Math.sin(el), v=Math.cos(el);
    const raw=([x,y,z=0])=>[s*x+c*y,(c*x-s*y)*t-z*v];
    const all = site.boundary.concat(...plans.map(a=>a.masses.flatMap(m=>[
      [m.x,m.y+m.d,m.floor*H],[m.x+m.w,m.y,m.floor*H]]))).map(raw);
    const ex=i=>[Math.min(...all.map(a=>a[i])),Math.max(...all.map(a=>a[i]))];
    const [x0,x1]=ex(0),[y0,y1]=ex(1),scale=Math.min((W-(compact?12:110))/(x1-x0),(compact?158:398)/(y1-y0));
    const proj=point=>{const [x,y]=raw(point);return [W/2+(x-(x0+x1)*.5)*scale,(compact?84:215)+(y-(y0+y1)*.5)*scale]};
    const polygon=(pts,col,edge,sw,attrs='',content='')=>
      '<polygon points="'+xy(pts.map(proj))+'" fill="'+col+'" stroke="'+edge+'" stroke-width="'+n(sw)+'" stroke-linejoin="round" '+attrs+'>'+content+'</polygon>';
    const line=(a,b,col,sw)=>seg(...proj(a),...proj(b),col,sw);
    const f=compact?.55:1;
    let src=start(W,T,'구경주역 GJ2065 '+p.key+'안, 동지 일조 축측도','6동 77세대, 4동은 2개 매스. 한 칸은 한 세대의 창에서 추정한 누적 일조 시간이다. 08시부터 16시까지 30분 간격. 일부 세대는 앞 동에 가려진다.');
    src+=polygon(site.boundary,'#fff','#516978',1.12*f);
    // Clip paths that leave the site to the local boundary of the straight edges.
    const xs=site.boundary.map(pt=>pt[0]),ys=site.boundary.map(pt=>pt[1]);
    const clamp=(a,z)=>Math.min(z,Math.max(0,a));
    for(const lane of site.keep){
      const clipped=lane.map(([x,y])=>[clamp(x,Math.max(...xs)),clamp(y,Math.max(...ys))]);
      src+=polygon(clipped,'#f3f7fa','#9eb4c3',.86*f,'stroke-dasharray="'+(compact?'2 1':'4 2')+'"');
    }
    for(const m of pieces(p,c,s)){
      const x=m.x,y=m.y,X=x+m.w,Y=y+m.d,z=m.floor*H;
      const back=[x,y,z],front=[X,y,z],end=[X,Y,z],corner=[x,Y,z];
      src+='<g data-mass="'+m.piece+'" data-building="'+m.b+'">';
      src+=polygon([[x,y],back,front,[X,y]],'#dae3e7','#afc1cb',.85*f);
      for(let floor=1;floor<m.floor;floor++)src+=line([x,y,H*floor],[X,y,H*floor],'#7d98a8',.94*f);
      src+=polygon([back,front,end,corner],'#e9f2f6','#ccdbe2',.92*f);
      const units=p.windows.filter(a=>a.piece===m.piece),dw=m.d/(m.units/m.floor);
      for(const a of units){
        const low=a.y-dw/2, high=a.y+dw/2, base=(a.floor-1)*H;
        const legend=[m.b+'동',a.floor+'층',a.bay+'열',a.sun.toFixed(1)+' h'].join(' · ');
        const corners=[[X,low,base],[X,high,base],[X,high,base+H],[X,low,base+H]];
        src+=polygon(corners,tones[band(a.sun)],'#e2f3ef',1.13*f,
          'data-sun="'+a.sun+'" data-unit="'+[m.piece,a.floor,a.bay].join('-')+'"','<title>'+legend+'</title>');
      }
      if(m.b!==4||m.piece===4){
        const [u,l]=proj([x+m.w/2,y+m.d/2,z]);
        src+=text(u,l+(compact?2.6:4.1),String(m.b),compact?7.5:12,'#526c7a',650);
      }
      src+='</g>';
    }
    // Grid north is -X. This is a direction projected in the ground plane.
    const nx=compact?347:958,ny=compact?29:74;
    const angle=Math.atan2(-c*t,-s), L=compact?23:38, arrow=compact?5:8;
    const pt=(len,off=0)=>[nx+Math.cos(angle)*len-Math.sin(angle)*off,ny+Math.sin(angle)*len+Math.cos(angle)*off];
    src+=seg(nx,ny,...pt(L),ink,compact?.9:1.25);
    src+='<polygon points="'+xy([pt(L),pt(L-arrow,arrow*.45),pt(L-arrow,-arrow*.45)])+'" fill="'+ink+'"/>';
    const [ax,ay]=pt(L+(compact?9:14));
    src+=text(ax,ay+(compact?3:4.5),'N',compact?9:14,ink,700);
    if(compact){
      src+=text(5,191,'일조 (h)',10,ink,650,'start');
      keys.forEach((k,i)=>{
        const x=58+i*66;
        src+='<rect x="'+x+'" y="182" width="10" height="10" fill="'+tones[i]+'"/>'+text(x+14,191,k,10,secondary,550,'start');
      });
    }else{
      src+=text(22,264,'동지 일조 (h)',14,ink,650,'start');
      keys.forEach((k,i)=>{
        const y=281+i*24;
        src+='<rect x="22" y="'+y+'" width="13" height="13" fill="'+tones[i]+'"/>'+text(44,y+11.4,k,13,secondary,500,'start');
      });
    }
    return src+'</svg>';
  }

  // Independent linear scales. A, B, C are nominal labels in the first column.
  const measures=[
    ['key','배치안','배치안','',0,2,0],
    ['gap','최소 동간격','동간격','m',8,10,2],
    ['sun','동지 평균 일조','평균 일조','h',6,7,2],
    ['below','2 h 미만','2 h 미만','세대',0,4,0],
    ['shade','하지 통로 그늘','통로 그늘','%',5,9,2],
    ['direct','평균 직선거리','직선거리','m',36,42,2],
    ['walk','평균 보행거리','보행거리','m',40,46,2]
  ];
  function parallel(id,{compact=false}={}){
    const p=getPlan(id),W=compact?390:1040,H=compact?214:270;
    const x0=compact?28:61, x1=compact?363:973, top=compact?74:79, bot=compact?187:241;
    const X=i=>x0+(x1-x0)*i/(measures.length-1);
    const Y=(a,j)=>{
      const [key,,,,lo,hi]=measures[j];
      return j===0 ? top+(bot-top)*plans.indexOf(a)/(plans.length-1) : bot-(a[key]-lo)*(bot-top)/(hi-lo);
    };
    let src=start(W,H,'구경주역 세 배치안 병렬좌표, '+id+'안 선택','수치축은 위로 갈수록 값이 증가하며 축마다 범위가 다르다. A, B, C는 순위가 아닌 배치 구분이다. 굵은 파란색은 선택안, 가는 회색은 나머지 두 대안이다.');
    measures.forEach(([key,label,short,unit,lo,hi,dp],i)=>{
      let x=X(i);
      const value=i?p[key].toFixed(dp):id;
      if(compact){
        src+=text(x,14,short,10.5,ink,650)+text(x,28,i?'('+unit+')':' ',9.5,secondary,500)+text(x,45,value,12,blue,700);
      }else{
        src+=text(x,18,label,15,ink,650)+text(x,40,value+(unit?' '+unit:''),16,blue,700);
      }
      src+=seg(x,top,x,bot,'#bccbd9',compact?.75:1);
      const steps=i===0?2:(hi-lo===6?3:4);
      for(let j=0;j<=steps;j++){
        const y=top+(bot-top)*j/steps;
        src+=seg(x-(compact?2:4),y,x+(compact?2:4),y,'#b7c7d8',compact?.7:1);
        if(i===0){
          const k=plans[j].key,highlight=k===id;
          if(highlight)src+='<rect x="'+(compact?1:5)+'" y="'+n(y-(compact?8:10))+'" width="'+(compact?17:31)+'" height="'+(compact?16:20)+'" fill="'+blue+'"/>';
          src+=text(compact?9.5:20.5,y+(compact?3.6:4.4),k,compact?10.5:13,highlight?'white':secondary,highlight?700:500);
        }
      }
      if(i!==0)src+=text(x,top-8,hi,compact?10:12,secondary)+text(x,bot+(compact?17:18),lo,compact?10:12,secondary);
    });
    for(const a of plans.filter(a=>a!==p).concat([p])){
      const selected=a===p,c=selected?blue:'#a2b5c7';
      const points=measures.map((_,i)=>[X(i),Y(a,i)]);
      const label=a.key+'안 · '+measures.slice(1).map(([k,l,,u,,,dp])=>l+' '+a[k].toFixed(dp)+' '+u).join(' / ');
      src+='<g data-plan="'+a.key+'"><title>'+label+'</title><polyline points="'+xy(points)+'" fill="none" stroke="'+c+'" stroke-width="'+(selected?(compact?2:2.9):(compact?1:1.4))+'" stroke-linejoin="round"/>';
      points.forEach(([x,y],i)=>{
        src+='<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+(selected?(compact?3.2:4.6):(compact?1.8:2.7))+'" fill="'+(selected?blue:'#fff')+'" stroke="'+(selected?'#fff':c)+'" stroke-width="'+(compact?1:1.2)+'" data-field="'+measures[i][0]+'" data-value="'+a[measures[i][0]]+'"/>';
      });
      src+='</g>';
    }
    return src+'</svg>';
  }
  window.GJFigure=Object.freeze({axon,parallel,band,tones:Object.freeze(tones)});
})();
