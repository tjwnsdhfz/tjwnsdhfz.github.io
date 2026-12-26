'use strict';
function previewDXF(raw,refNames=[]){
 if(raw.includes('\0')||!raw.includes('ENTITIES'))throw new Error('텍스트 DXF만 미리 볼 수 있습니다.');
 const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/),parts=[],ent=[],res=[];
 let row,unit=NaN,inside=false;
 for(let i=0;i+1<lines.length;i+=2){
  const k=Number(lines[i]),v=lines[i+1].trim();
  if(k===9&&v==='$INSUNITS')unit=Number(lines[i+3]);
  if(k===0){row={type:v};parts.push(row)}else if(row&&row[k]===undefined)row[k]=v;
 }
 if(parts.at(-1)?.type!=='EOF')throw new Error('완전한 DXF가 아닙니다.');
 for(const e of parts){
  if(e.type==='SECTION'){inside=e[2]==='ENTITIES';continue}
  if(e.type==='ENDSEC'){inside=false;continue}
  if(inside&&Number(e[67]||0)===0)ent.push(e)
 }
 const wall=ent.filter(e=>e.type==='LINE'&&e[8]==='A-WALL');
 const start=e=>[+e[10],+e[20]],end=e=>[+e[11],+e[21]],near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<=1;
 const P=wall.flatMap(e=>[start(e),end(e)]);
 if(!P.length||P.length>300||P.some(p=>p.some(x=>!Number.isFinite(x))))throw new Error('A-WALL 선분을 확인할 수 없습니다.');
 const o=[0,1].map(i=>Math.min(...P.map(p=>p[i])));
 if(!near(o,[0,0]))res.push('ORIGIN · 원점 '+o.join(', '));
 if(unit!==4)res.push('UNITS · mm 선언 불일치');
 const layer=parts.find(e=>e.type==='LAYER'&&e[2]==='A-WALL');
 if(!layer||layer[290]==='0'||+layer[62]<0||(+layer[70]&1))res.push('PRINT · 벽 레이어 표시와 출력 확인');
 const C=ent.filter(e=>e.type==='INSERT'&&e[2]==='C400');
 if(C.length!==2||C.some(e=>[41,42].some(k=>Math.abs(+(e[k]||1)-1)>.000001)))res.push('BLOCK · C400 수량 또는 배율 확인');
 const refs=parts.filter(e=>e.type==='BLOCK'&&e[1]&&(+e[70]&12));
 for(const b of refs){const name=b[1].split(/[\\/]/).pop();if(!refNames.includes(name))res.push('XREF · '+name+' 동시 선택 필요');else res.push('XREF · 같은 이름의 파일을 선택했습니다. 내용은 정밀 검사 필요')}
 const north=wall.filter(w=>Math.abs(+w[20]-o[1]-8000)<1&&Math.abs(+w[21]-o[1]-8000)<1);
 if(north.length===2){
  const xs=north.flatMap(e=>[+e[10],+e[11]]).sort((a,b)=>a-b);
  const a=[xs[1],o[1]+8000],b=[xs[2],a[1]],gap=b[0]-a[0];
  const match=ent.some(e=>{
    if(e.type!=='ARC'||e[8]!=='A-DOOR'||Math.abs(+e[40]-gap)>1)return false;
    const u=start(e),at=k=>[u[0]+e[40]*Math.cos(+e[k]*Math.PI/180),u[1]+e[40]*Math.sin(+e[k]*Math.PI/180)];
    return [[a,b],[b,a]].some(([A,B])=>near(A,u)&&[[at(50),at(51)],[at(51),at(50)]].some(([tip,t])=>near(t,B)&&ent.some(l=>l.type==='LINE'&&l[8]==='A-DOOR'&&[[start(l),end(l)],[end(l),start(l)]].some(([x,y])=>near(x,A)&&near(y,tip)))))
  });
  if(gap>1&&!match)res.push('GAP · 북벽 '+gap+' mm 개구 근거 미확인')
 }else if(north.length!==1||Math.abs(+north[0][10]- +north[0][11])<11999)res.push('GAP · 북벽 수동 검토');
 if(ent.some(e=>!['LINE','INSERT','ARC'].includes(e.type))||![6,7].includes(wall.length))res.push('범위 밖 도형 포함');
 return '객체 '+ent.length+'개 · 단위 코드 '+(Number.isFinite(unit)?unit:'없음')+'\n'+(res.length?res.join('\n'):'간이 검사에서 이상 신호 없음')+'\n북벽·헤더·기준점·삽입 배율·플롯 속성의 간이 확인입니다. 저장·재개방과 PDF 출력은 간이 검사 범위에 포함되지 않습니다.';
}
$('file').multiple=true;
$('file').onchange=async e=>{
 const files=[...e.target.files];if(!files.length)return;
 const f=files[0],box=$('local');box.style.whiteSpace='pre-line';box.className='sub';
 try{
  if(f.size>8*1024**2)throw new Error('8 MiB 이하만 지원합니다.');
  const raw=await f.text();
  if(f.name.toLowerCase().endsWith('.json')){
   const r=JSON.parse(raw);if(!Array.isArray(r.findings)||!r.reopen||!r.sha256)throw new Error('check.json 형식이 아닙니다.');
   box.textContent='기존 검사 기록 · '+r.file+' · '+r.status+'\n'+r.findings.map(x=>x.note).join('\n')+'\n재개방 일치 '+(r.reopen.equal?'예':'아니요')+' · PDF '+(r.pdf?.verified?'재확인됨':'미검증')+'\n기록만 열었습니다. 현재 DXF는 새로 검사하지 않았습니다.';
  }else box.textContent=f.name+'\n'+previewDXF(raw,files.slice(1).map(x=>x.name))
 }catch(err){box.textContent='검토 보류 · '+err.message}
}
