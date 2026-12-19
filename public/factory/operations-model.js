// Shared scenario model. Units: mm, m²/shift, hours and KRW. No safety sign-off.
(function(host){
 const base = Object.freeze({rate:50, layout:'parallel',extra:0,window:24, loss:0,ins:25,wire:16,weld:2,rateShock:0,unpriced:0,pack:0,yaw:0,rise:0,service:1000});
 const layouts={parallel:'3팀 병행',single:'구역 순차',early:'개구부 선시공'};
 function evaluate(models,key,settings={}){
  const p={...base,...settings};
  if(!['T25','T50'].includes(key)||!Object.hasOwn(layouts,p.layout))throw Error('scenario');
  for(const k of Object.keys(base))if(k!=='layout'&&(!Number.isFinite(p[k])||!Number.isInteger(p[k])))throw Error(k);
  if(p.rate<1||p.rateShock < -100||['extra','window','loss','pack','rise','service'].some(k=>p[k]<0)||p.yaw<0||p.yaw>90)throw Error('range');
  const c=host.DGCost.takeoff(models,key,p.ins,p.wire,p.weld);
  const m=models[key],machine=m['M-01'],rad=p.yaw*Math.PI/180;
  const w=machine[3]-machine[0]+2*p.pack,d=machine[4]-machine[1]+2*p.pack;
  const envelope=Math.ceil(w*Math.cos(rad)+d*Math.sin(rad)-1e-8);
  const checks={
   '반입구 편측':(c.gate-envelope)/2-200,
   '수직 통과':c.height-(machine[5]-machine[2])-p.rise,
   '보 이격':c.clearance[1], '설비 상부':c.clearance[2],
   '정비 구간':c.clearance[3]+1000-p.service, '반대편':c.clearance[4]
  };
  const margin=Math.min(...Object.values(checks));
  // Unit-rate sensitivity varies only the pipe installation item. Round each extended price.
  const pipe=c.lines[1],amount=c.amount-pipe.amount+Math.round(pipe.qty*pipe.rate*(100+p.rateShock)/100);
  const gate=Math.ceil(Math.round(c.area*100)/p.rate)*8;
  const plumbing=Math.ceil(c.lines[1].qty/6)*8+p.extra;
  const electric=8+8*Math.ceil(c.lines.at(-1).qty);
  const early=p.layout==='early',single=p.layout==='single';
  const work=single?gate+plumbing+electric:Math.max(early?0:gate,plumbing,electric);
  const stop=2+work+2;
  const total=8+(early?gate:0)+stop+8;
  const slack=p.window-stop;
  const reason=Object.entries(checks).filter(([,n])=>n<0).map(([k,n])=>k+' '+(-n)+' mm 부족');
  if(slack<0)reason.push('정지 한도 '+(-slack)+'시간 초과');
  return {key,c,amount,checks,envelope,margin,gate,plumbing,electric,work,stop,slack,total,early,single,reason,exposure:stop*p.loss};
 }
 function compare(models,settings={}){
  const p={...base,...settings};
  const a=evaluate(models,'T25',p),b=evaluate(models,'T50',p);
  const diff=b.amount-a.amount;
  // Positive deltas mean T50 costs more. Unpriced = assumed extra quote of T50 minus T25.
  const exposure=b.exposure-a.exposure;
  const delta=diff+exposure+p.unpriced;
  const eligible=[a,b].filter(r=>!r.reason.length);
  const lead=!eligible.length?'재검토':eligible.length===1?eligible[0].key:delta===0?'동률':delta>0?'T25':'T50';
  return {p,a,b,lead,diff,exposure,delta};
 }
 host.FactoryOps={base,layouts,compare,evaluate};
})(globalThis);
