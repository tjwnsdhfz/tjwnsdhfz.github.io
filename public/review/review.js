"use strict";
const $ = id => document.getElementById(id);
const terms = {P:"관통 상세",R:"경로 조정",H:"보류"};
const school = angles.map(([id, wall, angle, truth]) => ({id, wall, angle, truth}));
const synthetic = [
  [0,"R","배관이 벽 안에서 2m를 평행하게 지납니다. 설계에 매립 계획은 없습니다."],
  [3,"R","도면상 배관이 벽의 가장자리에 닿습니다. 작업 지시서에는 벽과의 접촉을 피하도록 지정했습니다."],
  [7,"R","설비 연결점이 모두 벽의 같은 쪽에 있습니다. 벽을 따라 놓인 배관 끝이 벽에 걸립니다."],
  [25,"R","배관이 벽 모서리를 비스듬히 가릅니다. 해당 벽에는 새 개구를 두지 않기로 했습니다.",true],
  [40,"P","도면에 사선 통과부가 표시됐습니다. 기존 개구의 중심과 배관 중심이 일치합니다."],
  [50,"P","두 작업실을 잇는 배관입니다. 설계자는 해당 위치에 사선 관통부를 계획했습니다."],
  [76,"R","벽 반대편 장비를 철거했습니다. 새 연결점은 출발점과 같은 쪽으로 이동했습니다."],
  [83,"P","설비 상세도에 기존 관통 위치를 유지하도록 적혀 있습니다. 보온 두께 정보가 빠져 있습니다."],
  [85,"P","배관 축이 도면에 표시된 개구 중심을 지납니다. 슬리브 지름을 아직 검토하지 않았습니다."],
  [87,"P","양쪽에 남아 있는 설비를 연결하는 관입니다. 관통부와 개구 위치가 도면에 맞습니다."],
  [89,"R","배관은 벽을 거의 직각으로 가로지릅니다. 발주 조건상 이 벽은 개구를 두지 않고 옆 통로를 사용해야 합니다.",true],
  [90,"P","벽 양쪽 설비 연결을 위해 개구를 두었습니다. 관 중심이 개구 중앙을 지납니다."]
].map(([angle,truth,condition,restricted=false],i)=>({restricted,id:"S"+String(i+1).padStart(2,"0"),wall:"W"+(i+1),angle,truth,condition}));

// Only angle enters the classifier. Walls determine the test split, not the distance.
function predict(row,pair=false) {
  let neighbour, distance=Infinity;
  for(const base of school) {
    if(pair ? base.id===row.id : base.wall===row.wall) continue;
    const d=Math.abs(row.angle-base.angle);
    if(d<distance || (d===distance && base.id<neighbour.id)) {
      neighbour=base;
      distance=d;
    }
  }
  const ai=neighbour?.truth ?? "H";
  const rule=row.angle<=5 ? "R" : row.angle>=85 ? "P" : "H";
  const both=rule===ai && distance<=5 ? rule : "H";
  return {...row, nearest:neighbour?.id, distance, ai, rule, both};
}
const sets=[school.map(row=>predict(row)),synthetic.map(row=>predict(row))];
const measurements = [
  ["전부 관통 가정",()=> "P"],
  ["규칙",row=>row.rule],
  ["AI 단독",row=>row.ai],
  ["일치 시 제안",row=>row.both]
];
function stats(rows,fn){
  const totalR=rows.filter(row=>row.truth==="R").length;
  let hits=0,held=0,r=0;
  for(const row of rows) {
    const answer=fn(row);
    if(answer==="H") held++;
    if(answer===row.truth) {
      hits++;
      if(answer==="R") r++;
    }
  }
  return [hits,rows.length-hits-held,held,r+" / "+totalR];
}
function table(columns,rows) {
  return "<table><thead><tr>"+columns.map(title=>"<th scope='col'>"+title+"</th>").join("")+"</tr></thead><tbody>"+
    rows.map(row=>"<tr><th scope='row'>"+row[0]+"</th>"+row.slice(1).map(val=>"<td>"+val+"</td>").join("")+"</tr>").join("")+"</tbody></table>";
}
let exposed=false;
function compare(i) {
  const cases=sets[i];
  $("school").setAttribute("aria-pressed",String(!i));
  $("synthetic").setAttribute("aria-pressed",String(!!i));
  $("list").open=false;
  $("listTitle").textContent=i?"가상 12건 기준 조치 모두 공개하기":"학교 73건의 비교 근거 보기";
  const results=measurements.map(([name,fn])=>[name,...stats(cases,fn)]);
  if(i) results.push(["개구 제한 우선",...stats(cases,row=>row.restricted?'H':row.both)]);
  const remark=i ?
    "각도만 보면 거의 직각인 관은 벽을 통과할 수 있다고 제안합니다. 개구 제한이 적힌 두 사례를 따로 보류하면 오판 한 건이 검토 대상으로 넘어갑니다. 이 조건은 예제의 오류를 본 뒤 직접 지정한 예외입니다. 새 자료에 대한 예측 성능은 알 수 없습니다." :
    "경로 변경 4건은 전부 같은 벽에 있습니다. 같은 벽을 빼면 AI가 네 건을 모두 놓칩니다. 규칙을 함께 적용하면 이 네 건을 담당자가 다시 보도록 남깁니다.";
  const note=i?
    "가상 설계 조건으로 미리 지정한 조치와 비교합니다. 마지막 행은 개구 제한 표시가 있는 두 사례를 분류 전에 담당자에게 넘기는 모의 실험입니다. 아래 건별 표는 예외를 추가하기 전의 제안입니다. 아래 개별 결과를 펼치면 실습의 기준 조치가 공개됩니다." :
    "같은 벽을 제외한 실험입니다. 한 쌍씩만 제외하면 AI 단독으로 "+stats(cases,row=>predict(row,true).ai)[0]+"건이 일치합니다. 같은 벽의 비슷한 사례가 학습에 남기 때문입니다.";
  $("report").innerHTML=table(["방법","일치","오판","보류","경로 적중"],results)+
    "<p><b>"+remark+"</b></p><p class='fine'>"+note+" 경로 적중은 경로 조정 대상 중 경로 조정을 제안한 수입니다.</p>";
  $("rows").innerHTML=table(["사례","벽","예각","참조 사례","규칙","AI","일치 시 제안","기준"],cases.map(r=>[r.id,r.wall,r.angle.toFixed(3)+"°",r.nearest,terms[r.rule],terms[r.ai],terms[r.both],terms[r.truth]]));
}
$("school").onclick=()=>compare(0);
$("synthetic").onclick=()=>compare(1);
$("list").ontoggle=()=>{
  if($("list").open && $("synthetic").getAttribute("aria-pressed")==="true") {
    exposed=true;
    $("count").textContent="기준 조치 열람 · "+answers.size+" / 12";
  }
};
const answers = new Map(),drafts = new Map();
const current=()=>sets[1][Number($("which").value)];
for (const [i,row] of sets[1].entries()) $("which").add(new Option(row.id+"   ·   "+row.angle+"°",String(i)));
function renderCase() {
  const row=current(),item=answers.get(row.id),draft=drafts.get(row.id);
  $("count").textContent=(exposed?"기준 조치 열람 · ":"")+answers.size+" / "+synthetic.length;
  $("condition").textContent=row.condition;
  $("angle").textContent="예각 "+row.angle+"°";
  $("pipe").setAttribute("transform","rotate("+(-row.angle)+" 180 87)");
  $("choice").value=item?.choice ?? draft?.choice ?? "";
  $("memo").value=item?.reason ?? draft?.reason ?? "";
  $("memo").setCustomValidity("");
  $("choice").disabled=$("memo").disabled=!!item;
  $("check").textContent=!item?"판단 기록 후 비교하기 ↓":answers.size===synthetic.length?"모든 검토 완료":"다음 미검토 사례 →";
  $("check").disabled=!!item && answers.size===synthetic.length;
  $("save").disabled=!answers.size;
  $("feedback").textContent=item?
    "내 판단은 "+terms[item.choice]+", 가상 설계 기준은 "+terms[row.truth]+"입니다. 규칙의 제안은 "+terms[row.rule]+", AI의 제안은 "+terms[row.ai]+"입니다. AI는 학교 "+row.nearest+"번을 참고했습니다. 두 방법을 함께 적용한 결과는 "+terms[row.both]+"입니다.":"";
}
$("which").onchange=renderCase;
$("try").oninput=()=>{
  $("memo").setCustomValidity("");
  drafts.set(current().id,{choice:$("choice").value,reason:$("memo").value});
};
$("try").onsubmit=e=>{
  e.preventDefault();
  const row=current();
  if(answers.has(row.id)) {
    const next=sets[1].findIndex(r=>!answers.has(r.id));
    if(next>=0) {
      $("which").value=String(next);
      renderCase();
      $("which").focus();
    }
    return;
  }
  const reason=$("memo").value.trim();
  if(!reason) {
    $("memo").setCustomValidity("판단 근거를 적어주세요.");
    $("memo").reportValidity();
    return;
  }
  answers.set(row.id,{...row,choice:$("choice").value,reason,recorded:new Date().toISOString(),referenceListOpenedEarlier:exposed});
  $("which").selectedOptions[0].textContent+="   ✓";
  renderCase();
};
$("save").onclick=()=>{
  const result={title:"DatumGuard · 가상 벽 배관 검토 연습",version:1,legend:terms,scenario:"합성 12건 · 학교 자료 73건 기반 1-NN · 5/85도 규칙",responses:[...answers.values()]};
  const u=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
  const a=document.createElement("a");
  a.href=u;
  a.download="DatumGuard-review-"+answers.size+".json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(u),10000);
};
$("print").onclick=()=>window.print();
renderCase();
compare(0);