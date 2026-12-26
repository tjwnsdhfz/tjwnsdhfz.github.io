/* 도판 원자료는 series.js, 열 순서 F, SAT20, SAT21, 접힘각, 핀 회전, 집게 간격. */
(()=>{
'use strict';
const d=window.PaperData,ink='#172938',blue='#055ce6',mid='#526578',gray='#657c92',rule='#d5dfe9',light='#e8eef4',white='#fff';
const pn=n=>Number(n.toFixed(3)),fmt=(n,p=0)=>(+n).toLocaleString('ko-KR',{maximumFractionDigits:p,minimumFractionDigits:p});
const txt=(x,y,s,anchor='start',color=ink,size=14,w=500)=>'<text x="'+pn(x)+'" y="'+pn(y)+'" fill="'+color+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+w+'">'+s+'</text>';
const ln=(x,y,u,v,c=rule,w=1,dash='')=>'<line x1="'+pn(x)+'" x2="'+pn(u)+'" y1="'+pn(y)+'" y2="'+pn(v)+'" stroke="'+c+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const dot=(x,y,r,fill=blue,stroke=white,width=1.5)=>'<circle cx="'+pn(x)+'" cy="'+pn(y)+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const box=(x,y,w,h,c)=>'<rect x="'+pn(x)+'" y="'+pn(y)+'" width="'+pn(w)+'" height="'+pn(h)+'" fill="'+c+'"/>';
const path=(p,c,w=2,dash='')=>'<polyline fill="none" points="'+p.map(([x,y])=>pn(x)+','+pn(y)).join(' ')+'" stroke="'+c+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const svg=(W,H,title,body,extra='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+title+'" font-family="Pretendard, Arial, Malgun Gothic, sans-serif" style="font-variant-numeric:tabular-nums;letter-spacing:0" '+extra+'><title>'+title+'</title>'+box(0,0,W,H,'#fff')+body+'</svg>';
function key(x,y,caption,c,dashed=false,size=14){
 return ln(x,y,x+25,y,c,2.2,dashed?'5 3':'')+dot(x+12,y,3,dashed?white:c,dashed?c:white,1.25)+txt(x+32,y+4.5,caption,'start',c,size,600)
}
function axes({x,y,top,bottom,lo,hi,xt,yt,small,dec=0}){
 let z='';
 for(let i of yt)z+=ln(x(lo),y(i),x(hi),y(i),i===yt[0]?'#98aabd':light,1)+txt(x(lo)-10,y(i)+4,fmt(i,dec),'end',mid,small?11.5:13);
 for(let i of xt)z+=ln(x(i),top,x(i),bottom,i===lo?rule:light,.95,i===lo?'':'3 3')+ln(x(i),bottom,x(i),bottom+4,'#91a4b8')+txt(x(i),bottom+20,i,'middle',mid,small?11:13);
 return z
}
function timeSeries(kind='depth',{small=false,frame=null,view=21}={}){
 const isD=kind==='depth',W=small?384:1040,H=small?224:237,l=small?35:55,r=W-(small?21:37),top=small?59:53,bottom=H-44,lo=127,hi=isD?288:314;
 const data=d.rows.slice(0,hi-lo+1),x=f=>l+(f-lo)/(hi-lo)*(r-l),y=v=>bottom-(v/(isD?50:90))*(bottom-top),sz=small?12:14;
 const yTicks=isD?[0,10,20,30,40,50]:[0,15,30,45,60,75,90];
 const xTicks=small?(isD?[127,160,192,224,256,288]:[127,160,192,224,256,288,314]):[127,144,160,176,192,208,224,240,256,272,288,...(isD?[]:[304,314])];
 const labels=isD?['원본 20','개선 21']:['접힘각','핀 회전각'],series=isD?[1,2]:[3,4];
 let s=txt(3,18,isD?'최대 겹침 깊이 (mm)':'회전각 (°)','start',ink,sz,700);
 s+=key(W-(small?185:265),13,labels[0],gray,true,sz)+key(W-(small?90:128),13,labels[1],blue,false,sz);
 s+=axes({x,y,top,bottom,lo,hi,xt:xTicks,yt:yTicks,small})+txt((l+r)/2,H-6,'프레임 (24 fps)','middle',mid,small?11:13,550);
 const events=isD?[[173,'안착'],[228,'수평'],[279,'잠금']]:[[173,'안착'],[228,'수평'],[279,'잠금'],[292,'개방']];
 for(const [f,name] of events){
   let k=x(f),a=(!isD&&f===279)?'end':(!isD&&f===292)?'start':'middle';
   s+=ln(k,top-5,k,bottom+2,'#99acbf',1,'3 3')+txt(k,top-11,small?(isD||f<270?name+' '+f:name):name+' F'+f,a,mid,small?11:12.5);
 }
 series.forEach((ix,j)=>{
  const color=j?blue:gray;
  s+=path(data.map(row=>[x(row[0]),y(row[ix])]),color,j?2.45:1.85,j?'':'6 3');
  for(const f of [lo,...events.map(e=>e[0]),hi])s+=dot(x(f),y(data[f-lo][ix]),small?2.4:3.5,j?blue:white,j?white:gray,1.3)
 });
 if(isD){
  s+=txt(x(small?208:215),bottom-9,'개선 21   0 / 162','middle',blue,small?11.5:13.2,650);
 }else{
  s+=ln(x(279),y(43),x(292),y(43),gray,1.2)+ln(x(279),y(43)-3,x(279),y(43)+3,gray)+ln(x(292),y(43)-3,x(292),y(43)+3,gray)+txt(x(285.5),y(43)-8,small?'13':'13프레임','middle',mid,small?10:12.5);
 }
 if(frame!==null){
  s+='<g class="ff-current" aria-hidden="true" style="display:none">'+ln(0,top-2,0,bottom+1,ink,1.25)+dot(0,0,4.4,ink,white,1.8)+'</g>';
 }
 const result=svg(W,H,(isD?'원본과 개선본의 프레임별 최대 겹침 깊이. 0.01 mm 초과 표본 123개와 0개.':'작업대 접힘각과 핀 회전각. F279 잠금과 F292 집게 열림의 간격은 13프레임.')+' 가로축은 프레임 번호다.',s,'data-x0="'+l+'" data-x1="'+r+'" data-lo="'+lo+'" data-hi="'+hi+'" data-y0="'+bottom+'" data-y1="'+top+'"');
 return result
}
function cursor(parent,frame,rev){
 const v=parent.querySelector('svg'),g=v.querySelector('.ff-current');if(!g)return;
 const {x0,x1,lo,hi,y0,y1}=v.dataset;
 const on=frame>=+lo&&frame<=+hi;
 g.style.display=on?'':'none';if(!on)return;
 let x=+x0+(frame-lo)/(hi-lo)*(x1-x0),depth=d.rows[frame-127][rev===20?1:2];
 g.setAttribute('transform','translate('+pn(x)+' 0)');g.lastElementChild.setAttribute('cy',pn(+y0-depth/50*(y0-y1)));
}
function fromPointer(evt){
 const v=evt.currentTarget.querySelector('svg');if(!v||!v.getScreenCTM())return null;
 const p=v.createSVGPoint();p.x=evt.clientX;p.y=evt.clientY;
 const {x0,x1,lo,hi}=v.dataset, px=p.matrixTransform(v.getScreenCTM().inverse()).x;
 if(px<+x0-9||px>+x1+9)return null;
 return Math.min(+hi,Math.max(+lo,Math.round(+lo+(px-x0)*(hi-lo)/(x1-x0))));
}
function b2({small=false}={}){
 const W=small?384:586,H=small?227:265,l=small?48:62,r=W-39,t=51,b=H-58,x=i=>l+i*(r-l)/2,y=n=>b-(b-t)*n/4,sz=small?12:14;
 let s=txt(2,16,'간섭 쌍 (개)','start',ink,sz,700)+key(W-(small?184:220),11,'단일 변경',gray,true,sz)+key(W-(small?92:108),11,'복합 변경',blue,false,sz);
 for(let i=0;i<=4;i++)s+=ln(l,y(i),r,y(i),i?light:rule)+txt(l-17,y(i)+4,i,'end',mid,sz);
 for(let i=0;i<3;i++)s+=ln(x(i),t,x(i),b,rule,1,'3 3')+txt(x(i),b+24,['변경 전','적용 후','복구 후'][i],'middle',ink,sz,650)+txt(x(i),b+44,'끝점 '+d.stages[['before','applied','undone'][i]][1]+'개','middle',mid,sz-0.8);
 for(let g=0;g<2;g++){
 const a=['before','applied','undone'].map((n,i)=>[x(i),y(d.stages[(g?'multi_':'')+n][0])]);
 const c=g?blue:gray;s+=path(a,c,2.45,g?'':'6 4');
 a.forEach(([u,v],i)=>{s+=dot(u,v,g?4:5.5,g?blue:white,g?white:gray,g?1.4:1.6);
 if(i!==1)s+=txt(u,v-10,g?'4':'2','middle',c,sz,700)})
 }
 s+=txt(x(1),b-20,'0','middle',blue,sz,700);
 return svg(W,H,'B2 간섭 쌍의 적용·복구 대조. 단일 2, 0, 2. 복합 4, 0, 4. 연결 끝점은 각 14개.',s)
}
function ai({small=false}={}){
 const W=small?384:1040,H=small?384:207,F=small?12:14;
 const tests=['rule','neural','both'].map(k=>d.test[k]),names=['좌표 규칙','신경망','둘 중 하나'],rows=[['일치한 시험 (건)','match',1536,1536],['미탐 신호 (개)','misses',20,20],['오탐 신호 (개)','fp',260,260]];
 let s='';
 rows.forEach(([label,col,max,limit],i)=>{
  const x0=small?2:[0,365,700][i],y0=small?i*129:0,l=x0+(small?80:89),r=small?W-53:x0+279;
  s+=txt(x0,y0+18,label,'start',ink,F+1,700);
  for(const p of [0,.5,1]){const z=l+p*(r-l);s+=ln(z,y0+32,z,y0+(small?100:155),rule,1,p===0?'':'3 3')+txt(z,y0+(small?119:177),fmt(max*p),'middle',mid,F-1)}
  tests.forEach((q,j)=>{
    const y=y0+(small?42+j*24:50+j*44),x=l+(r-l)*q[col]/max,c=j===1?blue:mid;
    s+=txt(x0,y+4,names[j],'start',c,F,j===1?700:500)+ln(l,y,x,y,c,j===1?2.3:1.25)+dot(x,y,4.2,j===1?blue:white,c,1.6)+txt(r+12,y+4,fmt(q[col]),'start',c,F,650);
  });
 });
 return svg(W,H,'합성 계단형 시험 1536건. 신경망은 1518건에서 네 신호가 모두 일치했고, 신호별 미탐은 17개, 오탐은 1개다.',s)
}
function rail({small=false}={}){
 const W=small?384:1040,H=small?412:221,F=small?12:14;
 let s='';
 [[857,874,'왕로'],[1067,1086,'복귀']].forEach(([lo,hi,label],i)=>{
  const x0=small?0:i*532,y0=small?i*205:0,l=x0+(small?76:100),r=x0+(small?360:481);
  const x=f=>l+(r-l)*(f-lo)/(hi-lo),step=(r-l)/(hi-lo)/16;
  s+=txt(x0+2,y0+17,label+'  /  F'+lo+'–'+hi,'start',ink,F,700);
  for(let f=lo;f<=hi;f++){
   let edge=f===lo||f===hi;
   s+=ln(x(f),y0+37,x(f),y0+174,edge?rule:light);
   if(edge||((f-lo)%4===0&&hi-f>2))s+=txt(x(f),y0+193,f,'middle',mid,F-1);
  }
  for(let j=0;j<2;j++){
   const rev=20+j,rows=d.rail[rev].filter(a=>a[0]>=lo&&a[0]<=hi),yy=y0+60+j*71,c=j?blue:gray;
   s+=txt(x0+1,yy+3,small?('V'+rev):(j?'개선':'원본')+' '+rev,'start',c,F,680);
   const doub=rows.filter(a=>a[1]&&a[2]),hole=rows.filter(a=>!a[1]&&!a[2]);
   const group=j?doub:hole;
   if(group.length){
    s+=box(x(group[0][0])-step/2,yy-17,group.length*step,62,j?'#dceaff':'#e4e9ed')
    s+=txt(r,yy-28,(j?'동시 닫힘 ':'동시 미충족 ')+group.length+'개','end',c,F-1,600);
   }
   for(let k=1;k<=2;k++){
    const y=yy+(k-1)*25;
    s+=txt(l-(small?28:35),y+4,k===1?'포크':'레일','start',c,F-1,500);
    s+=ln(l,y,r,y,rule,1);
    let groupStart=null;
    for(let u=0;u<=rows.length;u++){
     if(rows[u]?.[k]){if(groupStart===null)groupStart=u;continue}
     if(groupStart!==null){
      let a=x(rows[groupStart][0]),b=x(rows[u-1][0]);s+=ln(a,y,b,y,c,4,k===1?'':'4 2')+dot(a,y,2.8,c,c,.75)+dot(b,y,2.8,c,c,.75);groupStart=null
     }
    }
   }
  }
 });
 return svg(W,H,'1/16프레임씩 읽은 포크와 레일의 닫힘 구간. 원본에서 두 지지구 모두 닫힘 조건을 벗어난 표본 33개, 개선본 0개.',s)
}
function footprint(samples,peak,limit,{small=false}={}){
 const W=small?384:1040,H=small?224:249,top=small?49:51,bottom=H-44,l=small?46:67,r=W-25;
 const minV=Math.min(600,Math.floor(Math.min(...samples.map(x=>x[1]))/400)*400),maxV= Math.max(2200,Math.ceil(Math.max(...samples.map(x=>x[1]))/200)*200);
 const x=f=>l+(r-l)*(f-73)/251,y=v=>bottom-(v-minV)/(maxV-minV)*(bottom-top);
 let s=txt(3,17,'+X 점유 (mm)','start',ink,small?12:14,700)+key(W-(small?242:340),12,'고정식',gray,true,small?11:14)+key(W-(small?164:229),12,'분리식',blue,false,small?11:14);
 s+=ln(W-(small?87:114),12,W-(small?64:90),12,ink,1.75,'2 3')+txt(W-(small?56:80),16,'가상 통로','start',ink,small?11:14);
 s+=axes({x,y,top,bottom,lo:73,hi:324,xt:small?[73,127,173,228,279,324]:[73,96,127,144,173,196,228,254,279,300,324],yt:Array.from({length:5},(_,i)=>minV+i*(maxV-minV)/4),small});
 s+=ln(l,y(peak),r,y(peak),gray,2.4,'6 4')+path(samples.map(q=>[x(q[0]),y(q[1])]),blue,2.2)+ln(l,y(limit),r,y(limit),ink,1.7,'2 3')+txt(x(87),y(limit)-6,fmt(limit),'start',ink,small?11:13,600)+txt((l+r)/2,H-6,'프레임 (24 fps)','middle',mid,small?11:13,500);
 return svg(W,H,'고정식과 분리식 발판의 X축 끝점. 가상 통로 경계 '+limit+' mm.',s)
}
function saveSVG(source,name){
 const file=new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+source],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=name+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
window.PaperPlots={timeSeries,b2,rail,ai,footprint,cursor,fromPointer,saveSVG}
})();
