(()=>{
  'use strict';
  const id=k=>document.getElementById(k),fmt=(n,p=0)=>n.toLocaleString('ko-KR',{minimumFractionDigits:p,maximumFractionDigits:p}),keys=Object.keys(sites),positions=[1,5,12];
  const id4=n=>String(n).padStart(4,'0'),id2=n=>String(n).padStart(2,'0');
  const get=(site,pos,type)=>(site==='courtyard'&&pos===5?'../03_SiteRanker/':'')+'assets/'+site+'-'+pos+'-'+type+'.png';
  const glyph=d=>{
   const w=Math.max(...d.shape.map(p=>p[0])),h=Math.max(...d.shape.map(p=>p[1])),M=Math.max(w,h);
   const path=points=>'M'+points.map(([x,y])=>x+','+(h-y)).join('L')+'Z';
   return '<svg viewBox="'+[-.14*M,-.13*M,w+.28*M,h+.26*M].join(' ')+'" aria-hidden="true"><path fill-rule="evenodd" d="'+[d.shape,...d.holes].map(path).join('')+'" fill="currentColor" fill-opacity=".085" stroke="currentColor" stroke-width="'+M*.036+'"/>'+d.context.map(([x,y,b,a])=>'<rect fill="currentColor" x="'+x+'" y="'+(h-y-a)+'" width="'+b+'" height="'+a+'" opacity=".35"/>').join('')+'</svg>'
  };
  function pair(k,r,plain=false){
    const site=sites[k],q=site.ranks[r], cap=site.ko+' '+r+'위안',pic=(cls,source,label)=>{
      const h='<img src="'+source+'" alt="'+cap+' '+label+'">';
      return plain?'<div class="im '+cls+'">'+h+'</div>':'<a href="'+source+'" target="_blank" title="원본 크기로 열기" class="im '+cls+'">'+h+'</a>';
    };
    return '<div class="pair-title"><b>'+site.en.toUpperCase()+'　 /　 '+fmt(site.sampled)+' LAYOUTS</b><span>RANK '+id2(r)+'　 /　 ID '+id4(q.id)+'</span></div>'+
     pic('view',get(k,r,'view'),'축측도, '+q.bldgs+'개 동')+pic('plot',get(k,r,'chart'),'병렬좌표 그래프. '+q.units+'세대, 용적률 '+fmt(q.far,2)+'%, 건폐율 '+fmt(q.bcr,2)+'%');
  }
  let choice='courtyard',r=5;
  function select(k=choice,p=r){
    choice=k;r=p;
    const site=sites[k],q=site.ranks[r];
    for(const b of document.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',String(b.dataset.key===choice));
    for(const b of document.querySelectorAll('[data-rank]'))b.setAttribute('aria-pressed',String(+b.dataset.rank===r));
    id('pair').innerHTML=pair(k,r);
    id('meta').innerHTML='<dl>'+[['대지',fmt(site.area,site.area%1?1:0)+' m²'],['규모',q.bldgs+'동 '+q.units+'세대'],['용적률',fmt(q.far,2)+'%'],['건폐율',fmt(q.bcr,2)+'%'],['통과',fmt(site.eligible)+' / '+fmt(site.sampled)]].map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')+'</dl>';
    id('orig').href=get(k,r,'view');id('graph').href=get(k,r,'chart');
  }
  const params=new URLSearchParams(location.search);
  if(params.get('book')==='1'){
   document.body.classList.add('collection');
   id('whole').innerHTML=keys.flatMap((k,i)=>positions.map((r,j)=>{
    const s=sites[k],q=s.ranks[r];
    return '<section class="page"><div class="pagehead"><b>건축 기술 연구　 /　 주거 배치 연구 원도판</b><span>Site Ranker　 /　 '+id2(i*3+j+1)+'　/　21</span></div><h2>'+s.ko+' 대지의 '+r+'위 배치안</h2>'+pair(k,r,true)+'<div class="metrics"><span>대지 '+fmt(s.area,s.area%1?1:0)+' m²</span><span>연면적 '+fmt(q.gfa,2)+' m²</span><span>'+q.bldgs+'동 '+q.units+'세대</span><span>통과 '+fmt(s.eligible)+' / '+fmt(s.sampled)+'</span></div><p>위는 Rhino 원본 축측도, 아래는 같은 대지의 상위 15개 안을 비교한 병렬좌표 그래프다. 파란 선은 '+r+'위안이며 각 축의 단위와 범위가 다르다. 순위는 같은 대지의 후보 사이에서만 비교한다.</p><div class="pageend"><span>Grasshopper Site Ranker　 /　 '+k+'-'+r+'-view · chart</span><span>원본 보관 도판</span></div></section>'
   })).join('');
   return;
  }
  id('types').innerHTML=keys.map(k=>'<button data-key="'+k+'">'+glyph(sites[k])+sites[k].ko+'</button>').join('');
  id('ranks').innerHTML=positions.map(p=>'<button data-rank="'+p+'">'+p+'위</button>').join('');
  document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>select(b.dataset.key));
  document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>select(choice,+b.dataset.rank));
  id('print').onclick=()=>window.print();
  select(keys.includes(params.get('site'))?params.get('site'):choice,positions.includes(+params.get('rank'))?+params.get('rank'):r);
})();
