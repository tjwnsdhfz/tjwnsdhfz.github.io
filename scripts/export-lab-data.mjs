// Node >=22.13, no external packages. Run node scripts/export-lab-data.mjs [--check] from the repository root.
// Reads the trusted local portfolio's existing engines without modifying their files.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
const hash=s=>createHash('sha256').update(s).digest('hex');
const studies=vm.runInNewContext(read('showcase/study.js').replace(/^export function /gm,'function ')+'\n;studies',{location:{search:''},URLSearchParams});
const taps={
 'datumguard':['const a=read([300,1,1.0001][i]), b=read(0);','a,b,dg:globalThis.DatumGuard'],
 'context-bim':['const a=measure(initial),b=measure(approved);','a,b,api:globalThis.FacadeReview'],
 'hillu':['const flips = checks.filter(t=>gap(t)*diff<0);','rows,full,checks,flips,diff,day,source'],
 'water-battery':['extra = calculate(rain,plan.people+1);','base,plan,extra,params:globalThis.WaterBattery.assumptions'],
 'archipanel-studio':['const d=distance.toFixed(1);','before,after,fixed,dx,dy,distance,lab,gap,margin,W,H,separation'],
 'architectural-line-lock':['const crop=target(a);','a,b,crop,name,layer,api'],
 'greenmiles-mvp':['const percent = (b.total/a.total-1)*100;','a,b,mode,modes,sku,sampleAmount,points,freightKg,percent'],
 'modu-brain':['const rows=inspect(i);','rows']
};
function readLab({slug,sources},instrument=false){
 const ctx=vm.createContext({});
 for(const name of sources){
  assert(!name.startsWith('/')&&!name.includes('..')&&name.endsWith('.js'));
  let src=read('public/'+name);
  if(instrument && name.endsWith('/study.js')){
    const [marker,fields]=taps[slug];assert.equal(src.split(marker).length,2,slug+' study.js output hook needs review');
    src=src.replace(marker,()=>marker+'\n globalThis.__data={'+fields+'};');
  }
  vm.runInContext(src,ctx,{filename:name});
 }
 const spec=ctx.LabStudies[slug];
 return {spec,ctx};
}
assert.deepEqual([...studies].map(s=>s.slug),Object.keys(taps));

const round=x=>Number(x.toFixed(9));

const smaller=(a,b)=>a<b?'일평균':a>b?'AI':'동률';
const yes=x=>x?'예':'아니요';
const qty=(arr,key)=>arr.reduce((n,o)=>n+o[key],0);

function values(slug,q,report){
 const {a,b}=q;
 const labels=[report.left.label,report.right.label];
 switch(slug){
 case 'datumguard':
  return [a,b].map((r,j)=>{
   assert.equal(r.sum, r.rooms.reduce((s,x)=>s+(x.area??0),0));
   assert.equal(report.trace[1][j+1],r.gap+' mm');
   return {'구분':labels[j],'끝점 간격 (mm)':r.gap,'허용 간격 (mm)':q.dg.tolerance,
     '열린 끝점 (개)':r.loose,'보정 전 닫힌 영역 (개)':r.faces,'연결 처리':report.trace[3][j+1],
     '산정 가능 실 (개)':r.rooms.filter(x=>x.area!==null).length,
     ...Object.fromEntries(r.rooms.map(x=>[x.name+' (m²)',x.area??''])),
     '산정 합계 (m²)':r.sum,'수정 전 대비 산정 면적 변화 (m²)':r.sum-a.sum,
     '수치 해석':'빈 면적은 미산정이다. 면적 변화는 집계 범위의 변화이며 바닥 크기는 같다.'};
  });
 case 'context-bim':
  return [a,b].map((r,j)=>{
   const {width,height,unionArea}=q.api;
   const total=width*height, gross=r.records.reduce((s,d)=>s+unionArea([d.box]),0),net=unionArea(r.records.map(d=>d.box)),intrusion=unionArea(r.intrusions);
   assert(Math.abs(net/total*100-r.coverage)<1e-8 && Math.abs(intrusion/total*100-r.overlap)<1e-8);
   assert.equal(report.trace[4][j+1],r.overlap.toFixed(2)+'%');
   return {'구분':labels[j],'후보 수 (건)':r.records.length,'후보 식별자':r.records.map(u=>'ID '+u.id).join(' · '),'전체 입면 (px²)':total,
    '단순 합계 (px²)':round(gross),'단순 합계 비율 (%)':round(r.gross),'중복 차감 (px²)':round(gross-net),
    '합집합 (px²)':round(net),'입면 점유율 (%)':round(r.coverage),'패널과 겹친 면적 (px²)':round(intrusion),
    '패널 중첩률 (%)':round(r.overlap),'비교안 대비 점유율 변화 (%p)':round(r.coverage-a.coverage),
    '비교안 대비 중첩률 변화 (%p)':round(r.overlap-a.overlap),
    '수치 해석':'모든 비율의 분모는 입면 전체다. 단순 합계에는 중복 영역이 포함된다. 중첩률은 검출 정확도를 뜻하지 않는다.'};
  });
 case 'hillu':{
  const pool=q.rows,win=(k,other)=>pool.filter(r=>r[k].error<r[other].error).length;
  const wins=win('ai','base'),loss=win('base','ai');
  for(const k of ['base','ai'])assert.equal(q.full[k],pool.reduce((s,r)=>s+r[k].error,0)/pool.length);
  return pool.map((r,i)=>{
    const leave=q.checks[i];assert.equal(leave.month,r.record.month);
    for(const k of ['base','ai'])assert.equal(leave[k],pool.filter((_,z)=>z!==i).reduce((s,t)=>s+t[k].error,0)/(pool.length-1));
    return {'표본':q.source==='KR'?'국내 단지 세대당 평균':'프랑스 한 가구','기준일 (일)':q.day,
      '연도 (년)':Number(r.record.month.slice(0,4)),'월 (월)':Number(r.record.month.slice(5)),
      '월말 실측 사용량 (kWh)':round(r.actual),'실측량 환산 모의 요금 (원)':r.total,
      '일평균 예측량 (kWh)':round(r.base.end),'AI 예측량 (kWh)':round(r.ai.end),
      '일평균 모의 요금 (원)':r.base.cost,'AI 모의 요금 (원)':r.ai.cost,
      '일평균 예측 오차 (원)':r.base.cost-r.total,'AI 예측 오차 (원)':r.ai.cost-r.total,
      '일평균 절대오차 (원)':r.base.error,'AI 절대오차 (원)':r.ai.error,'이달 우세':smaller(r.base.error,r.ai.error),
      '전체 기간 (개월)':pool.length,'일평균 우세 (개월)':loss,'AI 우세 (개월)':wins,'동률 (개월)':pool.length-wins-loss,
      '일평균 최대 절대오차 (원)':Math.max(...pool.map(e=>e.base.error)),'AI 최대 절대오차 (원)':Math.max(...pool.map(e=>e.ai.error)),
      '일평균 평균 절대오차 (원)':round(q.full.base),'AI 평균 절대오차 (원)':round(q.full.ai),
      '평균 절대오차 차이 AI−일평균 (원)':round(q.diff),'전체 기간 우세':smaller(q.full.base,q.full.ai),
      '이달 제외 일평균 평균 절대오차 (원)':round(leave.base),'이달 제외 AI 평균 절대오차 (원)':round(leave.ai),
      '이달 제외 우세':smaller(leave.base,leave.ai),'이달 제외 시 역전':yes(q.flips.some(t=>t.month===r.record.month)),
      '수치 해석':'오차는 예측 요금에서 실측량을 환산한 요금을 뺀 값이다. 같은 조건의 전체 기간 통계는 행마다 반복한다. 국내 두 기준일은 같은 일곱 달을 사용한다.'};
  })
 }
 case 'water-battery':{
  const {params,base,plan,extra}=q;
  assert(plan.kept===100 && extra.people===plan.people+1 && extra.kept<100);
  return [base,plan,extra].map((r,j)=>{
   assert.equal(r.days.length,101);
   assert.equal(r.days.at(-1).stored,r.end);
   for (const [i,item] of r.days.entries()) if(i>0) assert(Math.abs(item.stored+item.supplied-r.days[i-1].stored)<1e-7);
   return {'구분':['계획 인원','예비량 유지 한도','한도에서 한 명 추가'][j],
    '일회 강우량 (mm)':r.rain,'이용 인원 (명)':r.people,'저장 한도 (m³)':params.capacity_m3,'최소 예비량 (m³)':params.reserve_m3,
    '지붕 집수 (m³)':round(r.roof),'포장면 집수 (m³)':round(r.paving),'처리 손실 (m³)':round(r.loss),
    '처리 후 유입량 (m³)':r.collected,'용량 초과분 (m³)':r.overflow,'100일 수요량 (m³)':round(qty(r.days,'demand')),
    '100일 공급량 (m³)':round(qty(r.days,'supplied')),'100일 공급 부족량 (m³)':r.missing,
    '예비량 유지 기간 (일)':r.kept,'예비량 최초 미달 (일차)':r.firstBelow??'','공급 최초 부족 (일차)':r.firstShortage??'',
    '최종 예비량 부족분 (m³)':round(Math.max(0,params.reserve_m3-r.end)),
    ...Object.fromEntries(r.days.map(d=>[d.day+'일차 잔량 (m³)',d.stored])),
    '수치 해석':'0일차는 강우 후 최초 잔량이다. 최초 미달 또는 부족 일차가 비어 있으면 100일 동안 발생하지 않았다. 예비량 미달과 공급 부족을 구분한다.'};
  });
 }
 case 'archipanel-studio':{
  const {before,after,W,H,gap,margin,fixed,lab,separation}=q;
  return [before,after].map((e,j)=>{
   const spaces=fixed.map(f=>separation(e,f));
   const space=Math.min(...spaces), edge=lab.clearance(e);
   assert(!j||(space>=gap&&edge>=margin));
   return {'구분':['이동 전','이동 후'][j],'용지 폭 (mm)':W,'용지 높이 (mm)':H,'고정 요소 (개)':fixed.length,
      '렌더 폭 (mm)':e.widthMm,'렌더 높이 (mm)':e.heightMm,
      '왼쪽 X (mm)':e.xMm,'위쪽 Y (mm)':e.yMm,'이동 전 대비 ΔX (mm)':e.xMm-before.xMm,'이동 전 대비 ΔY (mm)':e.yMm-before.yMm,'이동 전 대비 이동 거리 (mm)':round(Math.hypot(e.xMm-before.xMm,e.yMm-before.yMm)),
      '최소 요소 간격 (mm)':space,'간격 기준 (mm)':gap,'가장자리 여백 (mm)':edge,'여백 기준 (mm)':margin,'두 기준 충족':yes(space>=gap&&edge>=margin),
      '수치 해석':'왼쪽 위가 원점이며 오른쪽이 +X, 아래가 +Y다. 간격이 음수이면 겹치며, 여백이 음수이면 용지 밖으로 벗어난다.'};
  });
 }
 case 'architectural-line-lock':
  return [a,b].map((r,j)=>{
   const stats=r.stats;assert.equal(r.count,stats.damaged);
   let total=0,lost=0;
   for(let i=0;i<r.lines.length;i++)if(r.lines[i]){total++;if(r.lost[i])lost++}
   assert.equal(lost,r.count);
   let cropLoss=0;for(let y=q.crop.y;y<q.crop.y+q.crop.h;y++)for(let x=q.crop.x;x<q.crop.x+q.crop.w;x++)cropLoss+=Number(r.lost[y*q.api.width+x]);
   return {'구분':labels[j],'도면 폭 (px)':q.api.width,'도면 높이 (px)':q.api.height,'부분 이동 X (px)':2,'부분 이동 Y (px)':2,
    '보호 종류 (개)':q.api.groups.length-(j===0?1:0),'전체 원본 선 (px)':total,'보호한 원본 선 (px)':stats.protectedCount,
    '보호 영역 변화 (px)':stats.difference,'선택 영역 검사 통과':yes(stats.pass),'복원 (px)':stats.restored,
    '원본 선 손실 (px)':r.count,'손실 구역 (개)':r.regions,'최대 연결 손실 (px)':r.biggest,'선 밖 번짐 (px)':stats.spill,
    '확대 영역 X (px)':q.crop.x,'확대 영역 Y (px)':q.crop.y,'확대 폭 (px)':q.crop.w,'확대 높이 (px)':q.crop.h,'확대 영역 손실 (px)':cropLoss,
    '수치 해석':'보호 영역 밖 손실은 전체 원본 선과 비교한다. 연결 구역은 대각선을 포함한 8방향으로 묶었다. 두 그림에서 같은 범위를 확대한다.'};
  });
 case 'greenmiles-mvp':
  return [a,b].map((r,j)=>{
   const m=j?q.mode:'truck';const km=q.sku.distanceKm;
   const total=q.freightKg/907.18474*(200*q.modes.truck[1]+(km-200)*q.modes[m][1])/1.609344*1000;
   assert(Math.abs(total-r.total)<1e-8);
   return {'구분':labels[j],'가정 화물 (kg)':q.freightKg,'결제액 (원)':q.sampleAmount,'적립 (P)':q.points,
     '전체 거리 (km)':km,'출발·도착 수단':q.modes.truck[0],'중간 수단':q.modes[m][0],
     '출발·도착 배출계수 (kg CO₂/미국식 톤·마일)':q.modes.truck[1],'중간 배출계수 (kg CO₂/미국식 톤·마일)':q.modes[m][1],
     '출발 (km)':100,'중간 (km)':km-200,'도착 (km)':100,'출발 배출량 (g CO₂)':round(r.end),'중간 배출량 (g CO₂)':round(r.middle),
     '도착 배출량 (g CO₂)':round(r.end),'운송 배출량 합계 (g CO₂)':round(r.total),
     '트럭 단독 대비 증감 (g CO₂)':round(r.total-a.total),'트럭 단독 대비 증감률 (%)':j?round(q.percent):0,
     '수치 해석':'미국식 톤 1단위는 907.18474 kg, 1마일은 1.609344 km다. 증감은 중간 구간을 바꾼 모의 추정치다.'};
  });
 case 'modu-brain':{
  const rows=q.rows;return rows.map((r,k)=>{
    const span=r.source.match(/^(\d+)–(\d+)자$/);
    const count=span?1:r.issue==='중복 인용'?2:0;
    assert.equal(report.trace[k+1].join(' '),[r.actor,r.label,r.source,r.issue].join(' '));
    return {'발언 순서 (번)':k+1,'가상 발언자':r.actor,'결정 요지':r.label,'입력 상태':r.confirmed?'확정':'미확정',
      '인용 위치':r.source,'일치 지점 (곳)':count,'인용 시작 (번째 글자)':span?Number(span[1]):'','인용 끝 (번째 글자)':span?Number(span[2]):'',
      '검사 판정':r.issue,'재검토 대상':yes(!r.confirmed||r.issue!=='통과'),
      '입력 확정 합계 (건)':rows.filter(t=>t.confirmed).length,'검사 통과 합계 (건)':rows.filter(t=>t.issue==='통과'&&t.confirmed).length,
      '재검토 합계 (건)':rows.filter(t=>!t.confirmed||t.issue!=='통과').length,
      '인용 누락 합계 (건)':rows.filter(t=>t.issue==='인용 누락').length,
      '중복 인용 합계 (건)':rows.filter(t=>t.issue==='중복 인용').length,
      '결정 충돌 합계 (건)':rows.filter(t=>t.issue==='결정 충돌').length,
      '수치 해석':'각 발언의 첫 글자를 1로 센다. 인용 위치가 한 곳으로 정해지지 않으면 시작과 끝은 비워 둔다. 합계는 같은 조건의 네 행에 반복된다.'};
  });
 }
 default:throw Error(slug);
 }
}

function escape(value){
 if (typeof value==='number'){assert(Number.isFinite(value));return String(value)}
 assert(typeof value==='string'&&!/^[=+\-@\t\r\n]/.test(value),String(value));
 return /[",\r\n]/.test(value)?'"'+value.replaceAll('"','""')+'"':value;
}
function serialize(rows){
 const cols=Object.keys(rows[0]);
 for(const row of rows)assert.deepEqual(Object.keys(row),cols);
 return '\ufeff'+[cols,...rows.map(row=>cols.map(c=>row[c]))].map(fields=>fields.map(escape).join(',')).join('\r\n')+'\r\n';
}
const exports=new Map();
const github='https://github.com/tjwnsdhfz/tjwnsdhfz.github.io/blob/main/public/';
for(const item of studies){
 const {slug,sources}=item,source=readLab(item),tap=readLab(item,true);
 const {spec,ctx}=tap;
 assert.equal(spec.choices.length,3);assert(spec.refs.length>=2);
 const codeHash=hash(sources.map(s=>read('public/'+s).replaceAll('\r\n','\n')).join('\n'));
 const rows=[];
 for(let i=0;i<3;i++){
  const actual=source.spec.run(i),res=spec.run(i);
  assert.equal(JSON.stringify(res),JSON.stringify(actual),'source and captured result differ: '+slug+' '+i);
  const computed=values(slug,ctx.__data,actual);
  for(const row of computed){
   const entry={'조건 번호':i+1,'비교 조건':spec.choices[i],'연구 항목':spec.title,...row,
      '조건별 해석':res.finding,'계산 방법':spec.method,'자료 범위와 주의사항':spec.limit,
      '조건별 비교 도판':'https://tjwnsdhfz.github.io/#labs/'+slug+'/'+(i+1),
      '비교 계산 출처':github+sources.at(-1),'기초 계산 출처':github+sources.at(-2),
      '입력 자료 출처':sources.length>2?github+sources[0]:'기초 계산과 비교 계산에 포함',
      '계산 코드 묶음 SHA-256':codeHash
   };
   for(const [j,ref] of spec.refs.entries()){
     assert(/^https:\/\//.test(ref.url));
     entry['참고 자료 '+(j+1)]=ref.name;
     entry['참고 용도 '+(j+1)]=ref.use;
     entry['참고 링크 '+(j+1)]=ref.url;
   }
   rows.push(entry);
  }
 }
 const csv=serialize(rows);
 console.log(slug,rows.length,'rows',Object.keys(rows[0]).length,'columns',Buffer.byteLength(csv),'bytes');
 exports.set(slug,csv);
}
assert.equal(exports.size,8);
for(const [slug,body] of exports) {
 const file=path.join(root,'public/labs/data',slug+'.csv');
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),body);
 else fs.writeFileSync(file,body,'utf8');
}
