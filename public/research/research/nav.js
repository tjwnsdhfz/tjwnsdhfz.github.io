(()=>{
 const study=document.currentScript.dataset.study||'00',base=study==='00'?'./':'../';
 const menu=[['01','01_SHIFT04','조립 동작'],['02','02_DatumGuard','CAD 검증'],['03','03_SiteRanker','주거 배치'],['04','04_ContextBIM','입면 치수'],['05','experience','경험 기록']];
 const div=document.createElement('div');
 div.className='folio-nav';
 let main=document.querySelector('main');
 if(main && !main.id)main.id='main-content';
 const state=id=>id===study?' aria-current="page"':'';
 div.innerHTML=(main?'<a class="skip-article" href="#'+main.id+'">본문으로</a>':'')+'<div class="folio-inner"><div class="rs-home"><a class="rs-back" href="'+base+'../#research" aria-label="김서준 포트폴리오의 연구 목록으로">‹ 포트폴리오</a><a class="folio-logo" href="'+base+'index.html'+(['01','02','03','04'].includes(study)?'?study='+study:'')+'"'+state('00')+'>건축 기술 연구</a></div><div class="folio-index" role="navigation" aria-label="연구 목록">'+menu.map(([id,path,label])=>'<a href="'+base+path+'/index.html"'+state(id)+'>'+(id==='05'?'':'<span>'+id+'</span>')+label+'</a>').join('')+'</div><a class="folio-print" href="'+base+'연구도판.pdf" target="_blank" rel="noopener" aria-label="전체 연구 도판 PDF 열기">도판 PDF<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 3.5h8.5V12M12.5 3.5l-10 10"/></svg></a></div>';
 document.body.prepend(div);
})();
