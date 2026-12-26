(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)), mq=matchMedia('(max-width:680px)');
function plot(){const small=mq.matches&&!matchMedia('print').matches;$('#depth').innerHTML=PaperPlots.timeSeries('depth',{small});$('#b2').innerHTML=PaperPlots.b2({small})}
function show(i){all('article').forEach((a,k)=>a.classList.toggle('show',i===k));all('.tabs button').forEach((b,k)=>{b.classList.toggle('active',i===k);b.setAttribute('aria-pressed',String(i===k))});window.scrollTo(0,0)}
all('.tabs button').forEach((b,i)=>b.onclick=()=>show(i));all('[data-go]').forEach(b=>b.onclick=()=>show(+b.dataset.go));mq.addEventListener('change',plot);addEventListener('beforeprint',plot);addEventListener('afterprint',plot);plot();show(0);
})();
