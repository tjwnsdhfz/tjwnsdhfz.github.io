(() => {
 const $=id=>document.getElementById(id);
 const all={...window.DG_BOXES,...window.DG_PROBES},fmt=n=>n.toLocaleString('ko-KR');
 const params=()=>['ins','wire','weld'].map(k=>Number($(k).value));
 const table=(names,rows)=>'<table><thead><tr>'+names.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>';
 let selected='T25',data;
 function update(){
  const [t,wire,weld]=params();
  data=Object.keys(all).map(k=>DGCost.takeoff(all,k,t,wire,weld));
  const r=data.find(a=>a.key===selected),a=data[4],b=data[5];
  $('pick').value=selected;
  $('rendering').src=selected+'-revit.png';
  $('rendering').alt=selected+' 조립동 Revit 전경. 주황색 배관과 노란색 제어반';
  $('renderKey').textContent=selected+'　/　Revit';
  $('headline').innerHTML='<strong>'+fmt(r.amount)+'원</strong><span>'+r.key+'　/　'+r.lines.length+'개 항목</span>';
  const labels=['문 한쪽','보 아래','설비 위','정비 폭','제어반 반대편'];
  const critical=r.clearance.map((n,i)=>n===r.min?labels[i]:'').filter(Boolean).join(' · ');
  const check=critical+(r.min<0?' 기준에 '+(-r.min)+' mm 부족합니다.':r.min===0?'에서 공차가 남지 않습니다.':'에서 여유가 가장 작습니다.');
  $('decision').innerHTML='<b>'+selected+'　최소 잔여 '+r.min+' mm　·　병행 '+r.days+'일</b><p>'+check+'</p><p><strong>T25 / T50 비교　</strong>'+
   (t===0?'보온이 없으면 T50은 T25보다 최소 여유가 25 mm 더 큽니다.':t===25?'T25와 T50 모두 최소 25 mm가 남습니다. T25는 개구부 확대 면적이 0.18㎡ 작고 병행 작업이 하루 짧습니다.':'T25와 T50 모두 보와 설비 쪽에 추가 여유가 없습니다. 시공 공차를 확보하려면 경로부터 재검토합니다.')+
   '</p><p>두 안의 소계 차이 '+fmt(b.amount-a.amount)+'원은 문틀 충전과 배선 길이에서 발생합니다. 철거와 보강 견적을 받기 전에는 총액 순위를 정할 수 없습니다.</p>';
  $('options').innerHTML=table(['안 선택','문폭 mm','개구 증가 ㎡','제어반 이동 mm','최소 잔여 mm','병행 일','부분 소계 원'],data.map(v=>`<tr class="${v.key===selected?'chosen':''}"><th scope="row">${v.key==='R00'?'R00 기준':'<button aria-pressed="'+(v.key===selected)+'" data-key="'+v.key+'">'+v.key+'</button>'}</th><td>${fmt(v.gate)}</td><td>${v.area.toFixed(2)}</td><td>${v.move}</td><td class="${v.min<0?'bad':''}">${v.min}</td><td>${v.days||'—'}</td><td>${v.amount?fmt(v.amount):'—'}</td></tr>`).join(''));
  $('which').textContent=selected+'　/　변경 물량 산출서';
  $('derive').textContent='개구부 증가 ('+fmt(r.gate)+' − 3,200) × 3,600 ÷ 1,000,000 = '+r.area.toFixed(2)+'㎡　·　제어반 CP-03 이동 '+r.move+' mm　·　보온 '+t+' mm　·　4C '+wire+' ㎟　·　용접 '+weld+'개소';
  $('lines').innerHTML=table(['세부 공종 / 출처','산식 · 길이 입력 mm','물량','단가 원','금액 원'],r.lines.map(l=>`<tr><th scope="row">${l.name}<small><a href="${l.source}">${l.code} ↗</a></small></th><td>${l.rule}</td><td>${l.qty} ${l.unit}</td><td>${fmt(l.rate)}</td><td>${fmt(l.amount)}</td></tr>`).join('')+'<tr class="chosen"><th>부분 소계</th><td colspan="4">'+fmt(r.amount)+'원</td></tr>');
  $('ifc').href='DatumGuard-'+selected+'.ifc';
 }
 $('pick').onchange=()=>{selected=$('pick').value;update()};
 $('options').onclick=e=>{const k=e.target.dataset.key;if(k){selected=k;update();$('options').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
 ['ins','wire','weld'].forEach(id=>$(id).onchange=update);
 $('defaults').onclick=()=>{selected='T25';$('ins').value=25;$('wire').value=16;$('weld').value=2;update()};
 $('paper').onclick=()=>window.print();
 $('csv').onclick=()=>{
  const rows=[['설계안','보온mm','케이블㎟','용접수','개구증가㎡','제어반이동mm','최소잔여mm','병행일가정','항목','출처코드','산식','물량','단위','단가원','금액원','원문','비고']];
  data.forEach(r=>{
   const first=[r.key,...params(),r.area,r.move,r.min,r.days];
   r.lines.forEach(l=>rows.push([...first,l.name,l.code,l.rule,l.qty,l.unit,l.rate,l.amount,l.source,'가상 모델 / 규격 및 작업조건 가정']));
   rows.push([...first,r.key==='R00'?'변경 전 기준':'부분 소계','','','','','',r.amount,'','개구부 절단·보강 / 제어반 이전 / 철거 / 별도 자재 / 간접비 / 부가세 등 제외']);
  });
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  link.download='DatumGuard-'+params().join('-')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
 };
 update();
})();
