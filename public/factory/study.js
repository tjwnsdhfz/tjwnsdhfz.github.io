// Measurements in mm from bounding boxes of the four exported IFC files.
// All rates are illustrative assumptions. Currency unit = KRW 10,000.
(function(host) {
  const versions = ['R00','R01','R02','R03'];
  const titles = ['초기안','기존 수정안','최소 변경안','균형안'];
  const measures = ['반입구 폭','보와 배관 사이','배관 아래 설비 상부','설비 쪽 정비 폭','제어반 반대쪽'];
  const tasks = ['개구부 확대','직선관 이설','제어반 이전','배선 연장'];
  const fields = [
    ['left','반입구 한쪽 여유','mm',200,0,1000],
    ['top','보와 배관 사이','mm',100,0,1500],
    ['bottom','설비 상부 여유','mm',1200,0,3000],
    ['service','설비 쪽 정비 폭','mm',1000,0,3000],
    ['outer','반대쪽 여유','mm',1000,0,3000],
    ['gateCost','개구부 확대','만원/㎡',50,0,9999],
    ['pipeCost','직선관 이설','만원/m',8,0,9999],
    ['panelCost','제어반 이전','만원/대',30,0,9999],
    ['cableCost','배선 연장','만원/m',10,0,9999],
    ['gateRate','개구부 작업','㎡/일',0.5,0.01,100],
    ['pipeRate','직선관 이설','m/일',6,0.1,100],
    ['panelTime','제어반 이전','일/대',1,1,50],
    ['cableRate','배선 작업량 합계','m/일',1,0.1,100],
    ['lines','연장할 회선','개',2,1,20],
    ['before','도면 검토','일',1,1,50],
    ['after','확인·인계','일',1,1,50]
  ];
  const defaults=Object.fromEntries(fields.map(([id,,,val])=>[id,val]));
  const fixed=x=>Math.round(x*1e6)/1e6;
  function dimensions(box){
    const gate=box['D-01R'][0]-box['D-01L'][3], pipe=box['P-02'], panel=box['CP-03'], unit=box['M-03'];
    const slots=[gate,box['B-02'][2]-pipe[5],pipe[2]-unit[5],panel[0]-unit[3],box['SL-01'][3]-panel[3]];
    return {slots,gate,height:box['D-01H'][2]-box['SL-01'][5],width:box['M-01'][3]-box['M-01'][0],
      pipeLength:(pipe[3]-pipe[0])/1000,pipeZ:(pipe[2]+pipe[5])/2,panelX:panel[0],
      run:(Math.min(panel[4],unit[4])-Math.max(panel[1],unit[1]))/1000};
  }
  function compare(models,p=defaults){
    const base=dimensions(models.R00);
    return versions.map((key,i)=>{
      const d=dimensions(models[key]), target=[d.width+2*p.left,p.top,p.bottom,p.service,p.outer];
      const gap=d.slots.map((n,j)=>n-target[j]);
      const shift=d.panelX-base.panelX,drop=base.pipeZ-d.pipeZ;
      const qty=[(d.gate*d.height-base.gate*base.height)/1e6,drop===0?0:d.pipeLength,Number(shift!==0),Math.abs(shift)*p.lines/1000].map(fixed);
      const costs=qty.map((q,j)=>fixed(q*[p.gateCost,p.pipeCost,p.panelCost,p.cableCost][j]));
      const days=qty.map((q,j)=>Math.ceil(fixed(q/[p.gateRate,p.pipeRate,1/p.panelTime,p.cableRate][j])));
      const total=fixed(costs.reduce((a,b)=>a+b,0));
      const pre=i?p.before:0,post=i?p.after:0;
      const parallel=pre+Math.max(days[0],days[1],days[2]+days[3])+post;
      const serial=pre+days.reduce((a,b)=>a+b,0)+post;
      return {key,title:titles[i],...d,drop,shift,transfer:fixed(shift*d.run/1000),target,gap,min:Math.min(...gap),pass:gap.every(x=>x>=0),qty,costs,total,days,pre,post,parallel,serial};
    });
  }
  function timeline(r,mode){
    const [a,b,c,e]=r.days, seq=mode==='serial';
    const end=r[mode]-r.post, start=r.pre+(seq?a+b:0);
    return [['도면 검토',0,r.pre], [tasks[0],r.pre,a], [tasks[1],r.pre+(seq?a:0),b], [tasks[2],start,c], [tasks[3],start+c,e], ['확인·인계',end,r.post]];
  }
  host.DGStudy={fields,defaults,compare,timeline,measures,tasks};
})(globalThis);
