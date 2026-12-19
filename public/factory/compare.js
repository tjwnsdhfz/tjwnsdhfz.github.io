'use strict';
const el=id=>document.getElementById(id);
const S=window.DGStudy;
const num=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:4});
const money=x=>num(Math.round(x*10000)/10000);
const unit=['㎡','m','대','m'];
const p={...S.defaults};
const images=['initial.svg','preview.svg','R02.svg','R03.svg'];
let rows=S.compare(window.DG_BOXES,p), selected=3, loc=2, mode='parallel';
function buttons(parent,id,current){
 el(parent).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[id]===String(current)));
}
function table(head,data) {
 return '<table><thead><tr>'+head.map(s=>`<th scope="col">${s}</th>`).join('')+'</tr></thead><tbody>'+
 data.map(([name,...vals])=>`<tr><th scope="row">${name}</th>${vals.map((v,i)=>`<td class="${i===selected?'selected':''}">${v}</td>`).join('')}</tr>`).join('')+'</tbody></table>';
}
function cols(fn){return rows.map(fn)}
const head=()=>cols(r=>r.key);
const minText=n=>(n<0?'−':n>0?'+':'')+num(Math.abs(n));
const testText=r=>r.pass?'충족':r.gap.filter(g=>g<0).length+'건 미달';
function drawSection(r){
 const [a,b,c,d,e]=r.slots;
 const dim=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
 const box=(x,y,w,h,color='#354147')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" />`;
 const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#8f9793"/>`;
 const white=(x,y,str)=>`<g fill="white">${dim(x,y,str)}</g>`;
 const orange='#c73c16';
 const edge=270-a*.058, mid=90+d*.143, end=mid+1100*.143;
 const drawings=[
  box(12,34,edge-12,60)+box(540-edge,34,edge-12,60)+box(96,34,348,60,orange)+white(270,70,'반입 장비 3,000')+
   dim(270,21,'유효폭 '+num(a)+' mm')+dim(270,120,'좌우 각각 '+num((a-r.width)/2)+' mm'),
  box(12,7,255,23)+white(140,24,'B-02')+box(12,100,255,26)+white(140,119,'M-03')+
   box(106,30+b*70/1700,70,300*70/1700,orange)+line(179,36+b*70/1700,310,36+b*70/1700)+
   dim(418,32,'보 아래 '+num(b)+' mm')+dim(418,79,'설비 위 '+num(c)+' mm')+dim(418,113,'관 중심 '+num(r.pipeZ)+' mm'),
  box(10,38,80,60)+white(50,74,'M-03')+box(mid,38,end-mid,60,orange)+white((mid+end)/2,74,'CP-03')+
  line(548-1,24,547,106)+dim(90+d*.0715,72,num(d))+dim((end+547)/2,72,num(e))+
  dim(90+d*.0715,22,'정비 폭')+dim((end+547)/2,22,'반대쪽')+dim(275,121,'양쪽 합계 '+num(d+e)+' mm')
 ];
 const caption=[
  '반입구 중심은 유지하고 양옆의 문틀을 각각 '+num((a-rows[0].slots[0])/2)+' mm 옮겼습니다. 포장과 운반 장비는 별도 검토 대상입니다.',
  '보와 설비가 있는 두 위치의 높이를 합친 개념 단면입니다. 관을 '+num(r.drop)+' mm 내리면 보와의 여유가 늘어나는 만큼 설비 위 공간이 줄어듭니다. 보온재와 지지대는 제외했습니다.',
  '정비 쪽으로 재배분한 바닥은 '+num(r.transfer)+' ㎡입니다. 반대쪽에서 같은 면적이 줄어 총면적은 그대로입니다.'
 ][loc];
 el('cut').innerHTML=`<svg viewBox="0 0 560 132" role="img" aria-label="${r.key} ${caption}">${drawings[loc]}</svg>`;
 el('trade').textContent=caption;
}
function recommendation(){
 const ok=rows.filter(r=>r.pass);
 if(!ok.length)return '<h3>다섯 조건을 함께 만족하는 안이 없습니다.</h3><p>미달 항목을 확인하고 배치나 부재의 경로를 다시 검토해야 합니다.</p>';
 const low=Math.min(...ok.map(r=>r.total)),safe=Math.max(...ok.map(r=>r.min));
 const cheap=ok.filter(r=>r.total===low).sort((a,b)=>a[mode]-b[mode])[0];
 const room=ok.find(r=>r.min===safe);
 let a=`<h3>${cheap.key} · 조건 충족안 중 최저 비용</h3><p>${money(low)}만원 · ${cheap[mode]}일. 기준에 가장 가까운 항목은 ${S.measures[cheap.gap.indexOf(cheap.min)]}이며 남는 치수는 ${cheap.min} mm입니다.</p>`;
 if(room.min>cheap.min){
   const delta=room[mode]-cheap[mode];
   a+=`<p>${room.key}은 ${money(room.total-low)}만원 더 들고 작업일은 ${delta===0?'같습니다.':num(Math.abs(delta))+'일 '+(delta>0?'늘어납니다.':'줄어듭니다.')} 다섯 치수 중 가장 작은 잔여 폭은 ${room.min} mm입니다.</p>`
 }
 return a;
}
function render(){
 rows=S.compare(window.DG_BOXES,p);
 const r=rows[selected];
 buttons('plans','plan',selected);buttons('locations','loc',loc);buttons('modes','mode',mode);
 el('axon').src=images[selected]; el('axon').alt=r.key+' '+r.title+' · 축측도';
 el('cap').textContent=r.key+'　/　'+r.title+'　 ·　IFC 치수 기반 설명용 도해';
 drawSection(r);
 el('spaces').innerHTML=table(['모델 치수 · mm',...head()],[
  ...S.measures.map((name,j)=>[name+`<small>≥ ${num(r.target[j])}</small>`,...cols(a=>a.gap[j]<0?`<u>${num(a.slots[j])}</u>`:num(a.slots[j]))]),
  ['최소 잔여치',...cols(a=>minText(a.min))],['공간 조건',...cols(testText)],
  ['변경비 · 만원',...cols(a=>money(a.total))],['작업일 · '+(mode==='parallel'?'병행':'순차'),...cols(a=>a[mode]+'일')]
 ]);
 el('choice').innerHTML=recommendation();
 const ok=rows.filter(x=>x.pass);
 el('oneLine').textContent=ok.length?ok.map(x=>x.key+'　'+money(x.total)+'만원 · '+x[mode]+'일').join('　 /　 ')+'　조건 충족':'모든 안에 미달 항목이 있습니다.';
 el('money').innerHTML=table(['물량 / 금액',...head()],[
   ...S.tasks.map((name,j)=>[name+`<small>${num([p.gateCost,p.pipeCost,p.panelCost,p.cableCost][j])}만원/${unit[j]}</small>`,...cols(a=>`${num(a.qty[j])}${unit[j]}<small>${money(a.costs[j])}만원</small>`)]),
   ['합계 · 만원',...cols(a=>money(a.total))]
 ]);
 el('math').textContent=selected?`${r.key}　${r.costs.map(x=>money(x)).join(' + ')} = ${money(r.total)}만원. 제어반을 ${r.shift} mm 이전하고 ${p.lines}개 회선을 연장합니다.`:'R00은 비교 기준입니다. 변경 공사가 없어 추가 수량과 직접비를 0으로 둡니다.';
 el('schedule').innerHTML=table(['작업일',...head()],[
   ...['도면 검토',...S.tasks,'확인·인계'].map((s,j)=>[s,...cols(a=>S.timeline(a,mode)[j][2])]),
   ['병행 합계',...cols(a=>a.parallel+'일')],['순차 합계',...cols(a=>a.serial+'일')]
 ]);
 const total=r[mode], timeline=S.timeline(r,mode);
 el('bars').innerHTML=`<h3>${r.key}　/　${mode==='parallel'?'3팀 병행':'순차 작업'} · ${total}일</h3>`+
  (total?timeline.map(([name,start,days])=>`<div class="gantt"><span>${name}</span><div><i style="left:${start/total*100}%;width:${days/total*100}%"></i></div><span>${start+1}${days>1?'–'+(start+days):''}일차</span></div>`).join(''):'');
 const [a,b,c,d]=r.days;
 const jobs=[a,b,c+d],longest=Math.max(...jobs),busy=['개구부 확대','직선관 이설','제어반 이전과 배선'].filter((_,j)=>jobs[j]===longest);
 el('path').textContent=!selected?'기준안에는 추가 작업이 없습니다.':mode==='parallel'?`${r.pre}일 검토 + 최장 작업 ${longest}일 + ${r.post}일 인계. 병행할 때 완료일을 결정하는 작업은 ${busy.join(', ')}입니다.`:`검토와 인계를 포함해 ${timeline.map(t=>t[2]).join(' + ')} = ${total}일입니다.`;
}
function exportData(){
 const data=[['가상 조립동 설계 검토','실험용 입력에 따른 초기 대비 변경분','실제 견적 및 공기 아님'],
 ['가정', '입력값','단위'],...S.fields.map(([k,title,u])=>[title,p[k],u]),
 ['항목','단위',...head()],
 ...S.measures.map((n,i)=>[n,'mm',...cols(r=>r.slots[i])]),
 ['개구부 목표 폭','mm',...cols(r=>r.target[0])],
 ['공간 조건','건',...cols(testText)],['최소 잔여치','mm',...cols(r=>r.min)],
 ['제어반 이동','mm',...cols(r=>r.shift)],['정비 측으로 이동한 면적','㎡',...cols(r=>r.transfer)],['배관 하향 이동','mm',...cols(r=>r.drop)],
 ...S.tasks.flatMap((n,j)=>[[n,unit[j],...cols(r=>r.qty[j])],[n+' 금액','만원',...cols(r=>money(r.costs[j]).replaceAll(',',''))],[n+' 기간','일',...cols(r=>r.days[j])]]),
 ['변경 직접비','만원',...cols(r=>money(r.total).replaceAll(',',''))],['병행','작업일',...cols(r=>r.parallel)],['순차','작업일',...cols(r=>r.serial)],
 ['선택한 공정',mode==='parallel'?'병행':'순차'],['대안','작업','시작일차','종료일차'],...rows.slice(1).flatMap(r=>S.timeline(r,mode).map(([task,start,len])=>[r.key,task,start+1,start+len]))];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+data.map(line=>line.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 a.download='DatumGuard-'+mode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
el('plans').innerHTML=cols((r,i)=>`<button data-plan="${i}">${r.key}<span>${r.title}</span></button>`).join('');
el('files').innerHTML=cols(r=>`<a href="DatumGuard-${r.key}.ifc" download>${r.key}　${r.title}<span>IFC ↓</span></a>`).join('');
el('fields').innerHTML=S.fields.map(([id,name,u,value,min,max],i)=>(
 ({0:'공간 기준',5:'가상 복합단가',9:'작업 속도와 회선 수'})[i]?`<h3>${({0:'공간 기준',5:'가상 복합단가',9:'작업 속도와 회선 수'})[i]}</h3>`:'')+
 `<label>${name}<span><input id="p-${id}" type="number" min="${min}" max="${max}" step="${i<5||[11,13,14,15].includes(i)?1:.01}" value="${value}" required>${u}</span></label>`).join('');
function apply(){
 let bad;
 for(const [k,name,,v,min,max] of S.fields){
   const field=el('p-'+k);
   if(!field.validity.valid){bad=name+' 값을 '+min+'~'+max+' 범위와 입력 간격에 맞게 적어 주세요.';break}
 }
 el('status').textContent=bad?bad+' 표는 직전 유효값입니다.':'';
 el('save').disabled=el('print').disabled=el('show').disabled=!!bad;
 if(bad)return;
 for(const [k] of S.fields)p[k]=el('p-'+k).valueAsNumber;
 render();
}
function reset(){
 for(const [k] of S.fields)el('p-'+k).value=S.defaults[k];
 mode='parallel';selected=3;loc=2;apply()
}
el('reset').onclick=el('resetMore').onclick=reset;
el('tight').onclick=()=>{el('p-top').value=130;apply();if(!el('show').disabled)el('space').scrollIntoView()};
el('edit').onclick=()=>{el('inputs').open=true;el('inputs').scrollIntoView()};
el('show').onclick=()=>el('space').scrollIntoView();
el('fields').oninput=apply;
el('plans').onclick=e=>{const b=e.target.closest('button');if(b){selected=Number(b.dataset.plan);render()}};
el('locations').onclick=e=>{if(e.target.dataset.loc){loc=Number(e.target.dataset.loc);render()}};
el('modes').onclick=e=>{if(e.target.dataset.mode){mode=e.target.dataset.mode;render()}};
function openFilm(){
 if(location.hash==='#film'){
   el('film').open=true;
   requestAnimationFrame(()=>el('film').scrollIntoView());
 }
}
el('watch').onclick=()=>{el('film').open=true};
window.addEventListener('hashchange',openFilm);
el('film').ontoggle=()=>{if(!el('film').open)el('film').querySelector('video').pause()};
el('save').onclick=exportData;el('print').onclick=()=>window.print();
window.addEventListener('beforeprint',()=>{
 const stamp=document.createElement('p');stamp.id='used';
 stamp.textContent='입력 가정　'+S.fields.map(([k,n,u])=>n+' '+p[k]+u).join(' · ');
 el('data').appendChild(stamp)
});
window.addEventListener('afterprint',()=>el('used')?.remove());
render();
openFilm();
