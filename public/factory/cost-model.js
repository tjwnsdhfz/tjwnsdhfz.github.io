// Integer won. Individual extended amounts round half up, then sum.
// P-02 has model OD 300. The price category is an assumption, not an inferred DN.
(function(host){
 const book='https://www.codil.or.kr/filebank/files/202605/helpdesk/BBS_202605081203186592.pdf?atchFileId=FILE_000000000011077&fileSn=2#page=';
 const wire='https://www.g2b.go.kr/pn/pnp/pnpe/UntyAtchFile/downloadFile.do?bidPbancNo=R26BK01883664&bidPbancOrd=000&fileSeq=3&fileType=&prcmBsneSeCd=07#page=20';
 const rates={
 frame:['문틀 3면 충전','GH110.10000','m',3763,129],
 pipe:['옥내 강관 설치','BB261.10000','m',146659,172],
 weld:['강관 아크용접','BQ160.03000','개소',90787,175],
 thin:['유리솜 25 mm 이하','DB561.13000','m',59731,178],
 thick:['유리솜 50 mm 이하','DB761.13000','m',62748,178],
 wire16:['F-CV 4C × 16 ㎟','일위대가 제14호','m',25709,20],
 wire6:['F-CV 4C × 6 ㎟','일위대가 제13호','m',14953,20]
 };
 function takeoff(all,key,t=25,section=16,joints=2){
  if(![0,25,50].includes(t)||![16,6].includes(section)||![2,4].includes(joints)) throw Error('unsupported assumptions');
  const m=all[key],base=all.R00, revised=key!=='R00';
  const width=b=>b['D-01R'][0]-b['D-01L'][3];
  const height=b=>b['D-01H'][2]-b['SL-01'][5];
  const head=m['D-01H'],pipe=m['P-02'],cp=m['CP-03'],eq=m['M-03'];
  const frame=head[3]-head[0]+2*(head[5]-m['D-01L'][2]);
  const area=(width(m)*height(m)-width(base)*height(base))/1e6;
  const length=pipe[3]-pipe[0],move=Math.abs(cp[0]-base['CP-03'][0]);
  const cable=move*2;
  const clearance=[(width(m)-(m['M-01'][3]-m['M-01'][0]))/2-200,m['B-02'][2]-pipe[5]-t-100,pipe[2]-eq[5]-t-1200,cp[0]-eq[3]-1000,m['SL-01'][3]-cp[3]-1000];
  function line(k,qty,rule){
   const [name,code,unit,rate,page]=rates[k], divisor=unit==='m'?1000:1;
   return {name,code,unit,rate,page,rule,source:page===20?wire:book+page,qty:qty/divisor,amount:Math.floor((qty*rate+divisor/2)/divisor)};
  }
  const lines=revised?[
   line('frame',frame,'('+ (head[3]-head[0])+' + 2 × '+(head[5]-m['D-01L'][2])+') ÷ 1,000'),
   line('pipe',length,'('+pipe[3]+' − '+pipe[0]+') ÷ 1,000'),
   line('weld',joints,joints===2?'양 끝 1개소씩 가정':'양 끝 + 중간 2개소 가정'),
   ...(t?[line(t===25?'thin':'thick',length,'수평관 전장 · '+t+' mm')]:[]),
   line('wire'+section,cable,move+' × 2회선 ÷ 1,000')
  ]:[];
  return {key,move,gate:width(m),height:height(m),area,frame:frame/1000,clearance,min:Math.min(...clearance),lines,
    amount:lines.reduce((a,b)=>a+b.amount,0),days:revised?2+Math.max(Math.ceil(area/.5),Math.ceil(length/6000),1+Math.ceil(cable/1000)):0};
 }
 host.DGCost={takeoff,rates};
})(globalThis);
