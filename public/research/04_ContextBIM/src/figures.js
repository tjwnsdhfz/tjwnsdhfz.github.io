/* Facade figures. All dimensions refer to stored image coordinates.
   Pure SVG constructors, shared by the viewer and the printed sheets. */
(() => {
  'use strict';
  const blue = '#055ce6', ink = '#172938', grey = '#526578', rule = '#d9e2eb';
  const status = { approved: '채택', unknown: '보류', excluded: '제외' };
  const xml = str => String(str).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
  const pts = vertices => vertices.map(p=>p.map(z=>+z.toFixed(4)).join(',')).join(' ');
  const number = n => +n.toFixed(3);
  function svg(w,h,title,content){
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${xml(title)}" font-family="Pretendard, Arial, Malgun Gothic, sans-serif" style="font-variant-numeric:tabular-nums"><title>${xml(title)}</title><rect width="${w}" height="${h}" fill="#ffffff"/>${content}</svg>`;
  }
  const line = (x1,y1,x2,y2,color=rule,weight=1)=>`<line x1="${number(x1)}" y1="${number(y1)}" x2="${number(x2)}" y2="${number(y2)}" stroke="${color}" stroke-width="${weight}"/>`;
  const text = (x,y,s,color=ink,anchor='middle',weight=500,size=12)=>`<text x="${number(x)}" y="${number(y)}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}">${xml(s)}</text>`;
  const dot = (x,y,selected)=>`<circle cx="${number(x)}" cy="${number(y)}" r="${selected?5:3.5}" stroke="#fff" stroke-width="1.25" fill="${selected?blue:'#627b91'}"/>`;
  function geometry(width=850,count=11){
    const w = Math.max(264, Math.round(width)), compact = w<515;
    const start = compact?32:44, end = compact?0:4;
    const band = compact?31:(w-start-end)/count;
    const h = compact ? start+count*band+1 : 210;
    return {w,h,compact,start,end,band};
  }
  function plot(data,id='004',width=850){
    const {candidates: rows} = data, {w,h,compact,start,band} = geometry(width,rows.length);
    const limit = Math.max(4,Math.ceil(10*Math.max(...rows.map(d=>d.score))));
    const selected = rows.find(d=>d.id===id) || rows[0];
    const caption = 'Grounding DINO Tiny 탐지 점수와 시연 검토 결과. '+rows.length+'개 중 '+selected.id+'번 선택, '+ selected.score.toFixed(3)+'점, '+status[selected.state]+'.';
    const pos = i => start + band*(i+.5);
    const active = rows.indexOf(selected);
    const fs = w<625?11:12.3;
    let s='';
    if (compact) {
      const x0 = 73, x1 = w-50, x = a=>x0+(x1-x0)*10*a/limit;
      s+=`<rect x="0" y="${start+band*active}" width="${w}" height="${band}" fill="#eef5ff"/>`;
      s+=text(0,21,'번호',grey,'start',600,11)+text(46,21,'시연',grey,'middle',600,11)+text(w-2,21,'점수',grey,'end',600,11);
      for(let t=0;t<=limit;t++){
        const a=x(t/10);
        s+=line(a,start,a,h-1,t===0?'#a3b4c7':rule)+text(a,21,(t/10).toFixed(1),grey,'middle',500,11);
      }
      s+=line(0,start,w,start)+line(0,h-1,w,h-1);
      rows.forEach((item,i)=>{
        const y=pos(i), u=x(item.score), on=i===active;
        s+=text(0,y+4,item.id,on?blue:ink,'start',on?750:550,12);
        s+=text(46,y+4,status[item.state],on?blue:grey,'middle',on?750:500,11);
        s+=line(x0,y,u,y,on?blue:'#adc0cf',on?2.35:1.4)+dot(u,y,on);
        s+=text(w-2,y+4,item.score.toFixed(3),on?blue:ink,'end',on?750:550,12.5);
      });
    } else {
      const y0=151,y1=23,y=a=>y0-(y0-y1)*10*a/limit;
      s+=`<rect x="${number(start+active*band)}" y="3" width="${number(band)}" height="${h-6}" fill="#eef5ff"/>`;
      for(let t=0;t<=limit;t++){
        const v=y(t/10);
        s+=line(start,v,w-4,v,t===0?'#95aabc':rule)+text(32,v+4,(t/10).toFixed(1),grey,'end',500,11.8);
      }
      s+=line(start,y1,start,y0,'#95aabc');
      s+=text(32,174,'번호',grey,'end',600,11.5)+text(32,196,'시연',grey,'end',600,11.5);
      rows.forEach((item,i)=>{
        const x=pos(i), v=y(item.score), on=i===active;
        s+=line(x,y0,x,v,on?blue:'#adbfd0',on?2.25:1.45)+dot(x,v,on);
        s+=`<rect x="${number(x-19)}" y="${number(v-21)}" width="38" height="14" fill="${on?'#eef5ff':'#fff'}"/>`;
        s+=text(x,v-10,item.score.toFixed(3),on?blue:grey,'middle',on?750:500,fs);
        s+=text(x,174,item.id,on?blue:ink,'middle',on?750:600,fs+.7);
        s+=text(x,196,status[item.state],on?blue:grey,'middle',on?750:500,fs-.5);
      });
    }
    return svg(w,h,caption,s);
  }
  // A downloadable figure needs to carry its own title and provenance.
  function plate(data,id='004'){
    const c=data.candidates.find(item=>item.id===id)||data.candidates[0];
    const title='입면 후보별 탐지 점수와 시연 검토 결과';
    const source=data.source.source+' · '+data.source.captureDate+' 좌표 기록'+'　/　Grounding DINO Tiny · '+data.reviewBasis.date;
    const inner=plot(data,c.id,860).replace(/^<svg[^>]*>.*?<\/title>/,'').replace(/<\/svg>$/,'');
    const elements=[
      text(20,28,title,ink,'start',700,17),
      text(880,28,'선택 '+c.id+'　/　'+c.score.toFixed(3)+'점',blue,'end',700,15),
      line(20,40,880,40), text(20,62,source,grey,'start',500,13),
      '<g transform="translate(20 72)">'+inner+'</g>',
      line(20,292,880,292),
      text(20,315,'점수는 원자료의 소수점 셋째 자리까지 표시했습니다. 시연 채택 여부와 현장 실측 승인은 별도로 기록합니다.',grey,'start',500,13)
    ];
    return svg(900,331,title,elements.join(''));
  }
  function photo(data,id='004',sourcePath=data.source.url){
    const c = data.candidates.find(v=>v.id===id) || data.candidates[0], m=data.inverse;
    const [W,H]=data.rectifiedSize, w=data.source.width, h=data.source.height;
    function project(u,v){
      const x=u/W,y=1-v/H,den=m[6]*x+m[7]*y+m[8];
      return [(m[0]*x+m[1]*y+m[2])/den,(m[3]*x+m[4]*y+m[5])/den];
    }
    const [a,b,e,f]=c.box;
    let s=`<image href="${xml(sourcePath)}" width="${w}" height="${h}"/><polygon points="${pts(data.quad)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 7"/><polygon points="${pts(c.source)}" fill="${blue}" fill-opacity=".17" stroke="#fff" stroke-width="5"/><polygon points="${pts(c.source)}" fill="none" stroke="${blue}" stroke-width="2.75"/>`;
    const segment=(from,to,names,c0)=>{
      let g=line(...from,...to,'#fff',7)+line(...from,...to,c0,3.8);
      [from,to].forEach(([x,y],i)=>{
        const l=x+(i?26:-26), q=y-23;
        g+=`<circle cx="${number(x)}" cy="${number(y)}" r="7" stroke="white" stroke-width="3" fill="${c0}"/><rect x="${number(l-15)}" y="${number(q-16)}" width="30" height="32" fill="${c0}"/>`+text(l,q+7,names[i],'#fff','middle',700,21);
      });
      return g;
    };
    s+=segment(project(0,1034),project(W,1034),'AB',ink);
    s+=segment(project(a,(b+f)/2),project(e,(b+f)/2),'CD',blue);
    const labelX=(c.source[0][0]+c.source[1][0])/2,labelY=(c.source[0][1]+c.source[1][1])/2-29;
    s+=`<rect x="${number(labelX-33)}" y="${number(labelY-16)}" width="66" height="32" fill="${blue}"/>`+text(labelX,labelY+7,c.id,'#fff','middle',700,21);
    return svg(w,h,`${data.source.source} · ${data.source.captureDate} 좌표 기록 · 후보 ${c.id} · A–B 기준선과 C–D 측정선`,s);
  }
  /* Intersection extents are real diagram coordinates. SVG fills are grouped
     to avoid double tint at overlaps among nested detection boxes. */
  function overlap(data,onlyChosen=false,sourcePath=data.source.rectifiedUrl){
    const rows=data.candidates.filter(c=>!onlyChosen||c.state==='approved'),[w,h]=data.rectifiedSize;
    const title=(onlyChosen?'시연 채택 ':'전체 ')+rows.length+'건의 불투명 패널 교집합';
    let panels='',intersection='';
    for(const [left,right] of data.panels){
      panels+=`<rect x="${left}" width="${right-left}" height="${h}"/>`;
      for(const c of rows){
        const [a,b,e,f]=c.box,x=Math.max(a,left),u=Math.min(e,right);
        if(u>x) intersection+=`<rect x="${x}" y="${b}" width="${number(u-x)}" height="${number(f-b)}"/>`;
      }
    }
    const s=`<image href="${xml(sourcePath)}" width="${w}" height="${h}"/><g fill="${blue}" opacity=".52">${intersection}</g><g stroke="#fff" stroke-width="5" stroke-dasharray="18 13" fill="none">${panels}</g>`;
    return svg(w,h,title,s);
  }
  function bars(data,width=385){
    const w=Math.max(246,Math.round(width)),h=94;
    const l=67,r=w-63,sz=w<350?11.5:12.5, pos=p=>l+(r-l)*p/100;
    let s='';
    for(const p of [0,25,50,75,100]){
      s+=line(pos(p),6,pos(p),64,p===0?'#92a8bf':rule);
      s+=text(pos(p),82,p===100?'100%':p,grey,'middle',450,11.5);
    }
    for(const [i,name,value] of [[0,'전체 '+data.metrics.candidates+'건',data.metrics.overlapAllPct],[1,'채택 '+data.metrics.priorSelection+'건',data.metrics.overlapSelectedPct]]){
      const y=20+i*30;
      s+=text(0,y+4,name,ink,'start',550,sz);
      s+=line(l,y,pos(value),y,blue,9);
      s+=text(w-1,y+4,value.toFixed(2)+'%',ink,'end',650,sz+.4);
    }
    return svg(w,h,'기존 입면 도해에서 창 후보와 불투명 패널이 겹치는 면적의 비율',s);
  }
  window.FacadeFigures=Object.freeze({plot,geometry,photo,overlap,bars,plate});
})();
