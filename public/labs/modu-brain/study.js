// Review the four synthetic speech records supplied by the Modu Brain offline lab.
// Match quotations to one and only one location. A match alone cannot resolve disagreement.
(() => {
  'use strict';
  const lab = globalThis.ModuLab;
  const navy='#19354b', muted='#567086', blue='#0966ff', orange='#ed7613', warn='#a44600';
  const txt = (x,y,s,fill=navy,a='start',size=14,weight=600) =>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${a}">${s}</text>`;
  const line=(x,y,u,v,color='#dce6ee',width=1,dash='') =>
    `<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`;
  const dot=(x,y,c,r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const shortLabel = text => {
    if (text.includes('개인정보')) return '입력창 위에 개인정보 안내';
    if (text.includes('붙여 넣는')) return '텍스트 직접 붙여넣기';
    if (text.includes('허용')) return '실명 표시 허용';
    return '실명 표시 금지';
  };

  function inspect(i) {
    const input=lab.initial();
    if (i===1) input[2].decision=input[3].original;  // Edited summary, no replacement evidence.
    const {latest,records,conflicts}=lab.experiment(input);
    if (i===2) {
      // Simulate a transcription duplication. Keep both real occurrences, not a fallback to the first.
      const record=records.find(r=>r.id==='line-1');
      record.text+=' '+input[1].original;
    }
    const conflict=new Set(conflicts.flatMap(c=>c.pair.map(d=>d.index)));
    return latest.decisions.map((d,k)=>{
      const cite=d.evidence?.find(e=>e.quote===d.decision);
      const location=cite && lab.locate(records,cite);
      const record=records.find(r=>r.id===cite?.sourceRecordId);
      const multiple=record && record.text.includes(cite.quote) &&
        record.text.indexOf(cite.quote)!==record.text.lastIndexOf(cite.quote);
      const source=location?`${location.start+1}–${location.end}자`:multiple?'2곳 일치':'인용 없음';
      const issue=!location?(multiple?'중복 인용':'인용 누락'):conflict.has(k)?'결정 충돌':'통과';
      return {source,issue,actor:lab.speeches[k].actor,confirmed:d.status==='confirmed',label:shortLabel(d.decision)};
    });
  }
  function diagram(rows,review) {
    const hold=rows.filter(r=>!r.confirmed || (review&&r.issue!=='통과')).length;
    const label=review?'인용·충돌 검사 후':'원래 상태 표기';
    const desc=`${label}. ${rows.length-hold}건 ${review?'통과':'확정 표기'}, ${hold}건 재검토.`;
    let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 210" role="img" aria-label="${desc}" font-family="Pretendard"><title>${desc}</title>`;
    s+=txt(12,20,'발언자',muted,'start',13)+txt(109,20,'결정 요지',muted,'start',13);
    s+=txt(395,20,review?'판정 근거':'기록 상태',muted,'middle',13)+line(10,29,469,29,'#aabed0');
    const conflicts=[];
    rows.forEach((r,i)=>{
      const y=52+43*i;
      const held=!r.confirmed || (review && r.issue!=='통과');
      const color=review?(held?orange:blue):'#7694ab';
      const status=review?r.issue:r.confirmed?'확정':'미확정';
      const missing=review && (status==='인용 누락'||status==='중복 인용');
      s+=txt(12,y+5,r.actor);
      s+=dot(53,y,color)+line(53,y,99,y,color,1.6,missing?'4 3':'');
      if(missing) {
        s+=`<circle cx="76" cy="${y}" r="8" fill="white" stroke="${color}"/>`;
        s+=txt(76,y+5,status==='중복 인용'?'2':'0',warn,'middle',13);
      }
      s+=dot(99,y,color);
      s+=txt(109,y+5,r.label,held?warn:navy);
      s+=line(284,y,343,y,color,1.5);
      s+=`<path d="M338 ${y-4}l6 4-6 4" fill="none" stroke="${color}" stroke-width="1.5"/>`;
      s+=`<rect x="351" y="${y-14}" width="88" height="28" fill="${review?(held?'#fff2e4':'#eef5ff'):'#edf3f7'}"/>`;
      s+=txt(395,y+5,status,held?warn:review?'#0756cf':navy,'middle',14,700);
      if(review&&r.issue==='결정 충돌') conflicts.push(y);
      if(i<rows.length-1)s+=line(10,y+21,443,y+21);
    });
    if (conflicts.length===2) {
      const [a,b]=conflicts;
      s+=`<path d="M439 ${a}h17V${b}H439" fill="none" stroke="${orange}" stroke-width="2"/>`;
      s+=dot(456,(a+b)/2,orange,9)+txt(456,(a+b)/2+5,'!','#fff','middle',14,700);
    }
    return {label,svg:s+'</svg>',metrics:[[review?'검사 통과':'확정 표기',rows.length-hold+'건'],['재검토',hold+'건']]};
  }
  (globalThis.LabStudies ||= {})['modu-brain']={
    title:'회의 결정의 근거와 충돌 검사',
    scope:'합성 회의 · 발언 4건',
    need:'회의록을 배포하기 전, 확정으로 적힌 결정끼리 충돌하거나 원문을 찾을 수 없는 항목을 담당자가 먼저 살핍니다.',
    method:'기존 회의 예제의 결정 4건에서 인용문과 결정 문구가 같고 지정 발언 안에서 한 번만 나오는지 확인합니다. 원문 위치가 불명확한 결정과 기존 반대어 규칙에 걸린 양쪽 결정을 재검토 목록으로 보냅니다. 글자 위치는 각 발언의 첫 글자를 1로 셉니다.',
    limit:'합성 발언에 적용한 문자열 규칙입니다. 인용의 의미, 서로 다른 맥락, 실제 합의 여부까지 판정할 수 없습니다. QMSum·ALCE의 데이터나 평가 점수는 사용하지 않았습니다.',
    refs:[
      {name:'QMSum · NAACL 2021',url:'https://aclanthology.org/2021.naacl-main.472/',use:'회의 요약과 관련 원문 구간을 연결하는 방식'},
      {name:'ALCE · EMNLP 2023',url:'https://aclanthology.org/2023.emnlp-main.398/',use:'생성한 문장마다 인용 근거가 있는지 확인하는 관점'}
    ],
    choices:['허용과 금지','요약만 수정','발언 중복'],
    run(i=0){
      const rows=inspect(i);
      const count=rows.filter(r=>r.issue!=='통과').length;
      const finding=[
        '실명 표시를 허용한 발언과 금지한 발언 모두 인용이 정확하지만, 두 결정을 함께 확정할 수 없어 검토 대상으로 분리했습니다.',
        '요약에서 허용을 금지로 바꾸니 충돌 표시는 사라졌지만, 현우의 원문에 없는 결정 1건이 남았습니다.',
        '서준의 같은 문장이 두 번 기록돼 인용 위치를 특정하지 못한 1건과 실명 표시가 충돌한 2건을 분리했습니다.'
      ][i];
      return {left:diagram(rows,false),right:diagram(rows,true),finding,delta:`재검토 +${count}건`,
        trace:[['발언자','결정 요지','원문 위치','판정'],...rows.map(r=>[r.actor,r.label,r.source,r.issue])]};
    }
  };
})();
