// Coordinate measurements and base cost assumptions are shared with compare.html.
(() => {
 const el=id=>document.getElementById(id);
 const trials=Object.entries(window.DG_PROBES).map(([key,model])=>{
   const candidate=DGStudy.compare({...window.DG_BOXES,R03:model})[3];
   return {...candidate,key};
 });
 const rows=[...DGStudy.compare(window.DG_BOXES),...trials];
 const signed=n=>n<0?'−'+Math.abs(n):n?'+'+n:'0';
 const table=(heads,body)=>'<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>';
 function section(row,t){
   const center=42+(4500-row.pipeZ)*0.54, r=(150+t)*0.54;
   const upper=row.slots[1]-t, lower=row.slots[2]-t;
   return `<svg role="img" viewBox="0 0 292 314" aria-label="${row.key} 보 이격 ${upper} mm, 설비 상부 ${lower} mm">
     <defs><pattern id="h${row.key}" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#aab3ae" stroke-width="1"/></pattern></defs>
     <rect x="6" y="14" width="280" height="28" fill="url(#h${row.key})"/><path d="M6 42H286" stroke="#242a29" stroke-width="2"/>
     <text x="10" y="34" font-weight="700">B-02</text><text x="282" y="34" text-anchor="end">4,500</text>
     ${t<=50?`<rect x="6" y="${177+t*.54}" width="280" height="${Math.max(1,54-t*1.08)}" fill="#c9e5d9"/>`:""}
     <circle cx="125" cy="${center}" r="${r}" fill="#f7d5bc" stroke="#be4b24"/>
     <circle cx="125" cy="${center}" r="81" fill="#fff" stroke="#273735" stroke-width="2"/>
     <path d="M10 ${center}H286" stroke="#818d86" stroke-dasharray="8 4 2 4"/>
     <text x="125" y="${center-13}" text-anchor="middle" font-weight="750" font-size="22">${row.key}</text>
     <text x="125" y="${center+24}" text-anchor="middle">중심 ${row.pipeZ.toLocaleString('ko-KR')}</text>
     <path d="M125 ${center-r}H257 M248 42V${center-r}" stroke="#bd3b15" fill="none"/>
     <text x="241" y="${(center-r+42)/2+5}" text-anchor="end" fill="#a82e09" font-weight="700">${upper} mm</text>
   </svg><div class="delta"><span>보 쪽 잔여 <b>${signed(upper-100)}</b></span><span>설비 쪽 잔여 <b>${signed(lower-1200)}</b></span></div>`;
 }
 function update(){
  const t=Number(el('thick').value),days=Number(el('limit').value),cost=Number(el('capBudget').value);
  el('mm').value=t+' mm';
  const options=rows.map(r=>{
    const gap=[r.gap[0]/2,r.gap[1]-t,r.gap[2]-t,...r.gap.slice(3)];
    const min=Math.min(...gap);
    const reason=[min<0?'폭·높이':'',r.parallel>days?'기간':'',r.total>cost?'예산':''].filter(Boolean).join(' · ');
    return {...r,gap,min,reason};
  });
  const pick=options.filter(r=>!r.reason).sort((a,b)=>b.min-a.min||a.total-b.total||a.parallel-b.parallel)[0];
  const range=t>50?'보와 설비 사이에 허용되는 중심 높이가 없습니다. 경로나 단면을 바꿔야 합니다.':t===50?'허용 중심 높이는 4,200 mm 한 곳뿐입니다. 시공 공차가 남지 않습니다.':'허용 중심 높이는 '+(4150+t).toLocaleString('ko-KR')+' ~ '+(4250-t).toLocaleString('ko-KR')+' mm입니다.';
  const tie=pick && options.some(r=>r!==pick&&!r.reason&&r.min===pick.min);
  el('result').innerHTML=(pick?`<strong>${pick.key}　최소 여유 ${pick.min} mm</strong><p>변경비 ${pick.total}만원　 /　병행 ${pick.parallel}일</p>`:'<strong>조건을 만족하는 안이 없습니다</strong><p>아래 표에서 제외 사유를 확인하세요.</p>')+'<p>'+range+'</p>'+(tie?'<p>T50과 최소 여유가 같아 9.5만원 적게 드는 T25를 선택했습니다.</p>':'');
  el('diagram').innerHTML=[rows[3],rows[5]].map(r=>'<div>'+section(r,t)+'</div>').join('');
  el('matrix').innerHTML=table(['안','문 편측','보 쪽','설비 위','정비 폭','반대쪽','최소 (mm)','판단'],options.map(r=>
   '<tr class="'+(pick===r?'active':'')+'"><th scope="row">'+r.key+'</th>'+[...r.gap,r.min].map(v=>'<td class="'+(v<0?'fail':'')+'">'+signed(v)+'</td>').join('')+'<td>'+(r.reason|| (pick===r?'선택':'충족'))+'</td></tr>').join(''));
 }
 el('quant').innerHTML=table(['안','개구 증가 ㎡','관 이설 m','반 이전 대','배선 m','만원','병행 일','순차 일'],rows.map(r=>'<tr><th scope="row">'+r.key+'</th>'+[...r.qty,r.total,r.parallel,r.serial].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join(''));
 ['limit','thick','capBudget'].forEach(id=>el(id).addEventListener('input',update));
 el('again').onclick=()=>{el('thick').value=0;el('limit').value=5;el('capBudget').value=200;update()};
 update();
})();
