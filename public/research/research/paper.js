(()=>{
'use strict';
const cad=window.CadResult,site=window.SiteResult,ctx=window.RESULT;
const film='../01_SHIFT04/media/',fac='../04_ContextBIM/assets/',g=window.GJFigure,f=window.FacadeFigures,p=window.PaperPlots;
const img=(name,alt)=>'<img src="'+name+'" alt="'+alt+'">', fig=(body,cap='',cl='')=>'<figure class="'+cl+'">'+body+(cap?'<figcaption>'+cap+'</figcaption>':'')+'</figure>';
const plate=(body,cap='')=>fig(body,cap,'paper-svg');
const header=(id,title,more='')=>'<h2><b>'+id+'</b>'+title+(more?'<small>'+more+'</small>':'')+'</h2>';
const facts=(...items)=>'<div class="ribbon"><b>'+items.shift()+'</b>'+items.map(t=>'<span>'+t+'</span>').join('')+'</div>';
const note=(label,body)=>'<p class="note"><b>'+label+'</b>'+body+'</p>';
const table=(cols,lines,css='',h=-1)=>'<div class="tabwrap"><table class="tab '+css+'"><thead><tr>'+cols.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+lines.map((l,i)=>'<tr'+(i===h?' class="highlight"':'')+'>'+l.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const still=(n,text)=>fig(img(film+'Film20/'+String(n).padStart(4,'0')+'.jpg',text),'F'+String(n).padStart(4,'0')+'　'+text);
const modelOverlay=id=>{
 const c=ctx.candidates.find(a=>a.id===id), pts=c.model.map(x=>x.join(',')).join(' '), x=c.model[1][0],y=c.model[1][1];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" role="img" aria-label="후보 '+id+'와 기존 모델의 대응 위치"><image href="'+fac+'model.png" width="1920" height="1080"/><polygon points="'+pts+'" fill="#055ce6" fill-opacity=".16" stroke="#fff" stroke-width="13"/><polygon points="'+pts+'" fill="none" stroke="#055ce6" stroke-width="7"/><path d="M'+x+' '+y+' l110 -60 h78" fill="none" stroke="white" stroke-width="11"/><path d="M'+x+' '+y+' l110 -60 h78" fill="none" stroke="#055ce6" stroke-width="5"/><rect fill="#055ce6" x="'+(x+173)+'" y="'+(y-101)+'" width="167" height="84"/><text x="'+(x+256)+'" y="'+(y-38)+'" text-anchor="middle" font-size="60" fill="white" font-weight="680">'+id+'</text></svg>'
};
let pages=[];
function page(id,series,title,lead,body,ref){
 const n=String(pages.length+1).padStart(2,'0');
 pages.push('<section class="plate-page" id="p'+n+'"><div class="running"><b>건축 기술 연구　/　'+id+'</b><span>'+series+'</span></div><h1>'+title+'</h1><p class="lead">'+lead+'</p>'+body+'<p class="source">'+ref+'</p><footer class="bottom"><span>설계 비교 자료　 /　 2026. 12. 26.</span><b>'+n+'　/　06</b></footer></section>');
}
page('01　영암 내업1공장','SHIFT 04　 /　 C1','작업대 받이와 잠금핀의 조립 순서',
 '지름 118 mm의 부싱을 유지하고 받이 입구를 117 mm에서 128 mm로 넓혀 같은 궤적을 검사했다.',
 '<div class="topscene">'+fig(img(film+'section.png','영암 작업장의 원설계 절개 축측도'),'<strong>그림 1a</strong>　내업1공장 절개 축측도. 오른쪽은 Film20 원본의 작업대 조립 장면.','overview')+'<div class="stills">'+still(196,'발판 전개')+still(279,'핀 회전 완료')+'</div></div>'+
 header('그림 1b','받이 수정 전후의 겹침 깊이','지정 부품 쌍 · n = 162')+
 plate(p.timeSeries('depth'))+
 facts('0.01 mm 초과 표본','원본 123 / 162','개선 0 / 162','공칭 여유 5 mm / 측')+
 header('그림 1c','발판의 접힘각과 핀 회전각','모델 좌표 · 24 fps')+
 plate(p.timeSeries('angle'))+
 note('동작 순서','F228에서 접힘각이 수평 기준 ±0.02° 이내에 들었다. 핀이 F279에서 90° 돌아간 뒤, F292에 집게가 열리기 시작했다. 차이는 13프레임(0.542초)이다.'),
 '자료　SHIFT04 / views / section · Film20 · 검토결과.csv. 지정 부품의 분리축 검사로 실제 체결력이나 재료 변형은 알 수 없다.');
page('01　영암 내업1공장','SHIFT 04　 /　 C1','지지구의 인계와 조립 이상 신호',
 '포크와 레일의 접점·간격을 모델에서 읽은 값과 조립 이상을 합성한 분류 시험 결과를 분리해 표시했다.',
 '<div class="duo">'+still(865,'포크에서 레일로 인계 · 원본')+still(1076,'레일에서 포크로 복귀 · 원본')+'</div>'+
 header('그림 1d','포크와 레일의 닫힘 조건','1/16프레임 간격 · n = 578')+
 plate(p.rail(),'가로축은 프레임 번호다. 실선은 포크, 파선은 레일의 닫힘 구간이다. 음영은 두 지지구 모두 조건을 벗어난 구간(원본) 또는 동시에 닫힌 구간(개선)을 뜻한다.')+
 note('판독 기준','기준점 거리 0.2 mm 이내, 포크 폭 128 mm 및 레일 러그 폭 242 mm의 편차 각 0.1 mm 이내. 포크와 레일 모두 닫힘 조건을 벗어난 표본은 원본 33개, 개선본 0개다.')+
 header('그림 1e','합성 계단형 변동의 분류 결과','동일 시험 1,536건')+
 plate(p.ai(),'일치는 한 시험에서 네 신호가 모두 일치한 경우다. 미탐과 오탐은 신호 단위의 개수다. 세 축의 범위가 다르다.')+
 note('해석','두 방식 중 하나라도 표시하면 미탐은 10개로 줄지만 오탐은 256개로 늘어난다. 신경망 단독의 완전 일치는 1,518건이었다.'),
 '자료　Film20 · rail16_20.json, rail16_21.json · learning.json. 원본 동작 한 건에서 만든 합성 신호로 시험했으며 현장 검출 성능은 확인하지 않았다.');
const rules=['900 mm 개구부에 문짝과 회전호 누락','단위를 mm 대신 m로 선언','원점에서 X +80,000, Y −50,000 mm 이동','C400 기둥 한 개의 X축 배율을 1.5로 변경','GRID 참조 도면 누락','남측 벽이 있는 레이어의 출력 해제'];
page('02　도면 검증','DATUMGUARD　 /　 DXF','출입문 표기와 납품 도면의 결함 판별',
 '같은 크기의 개구부가 있는 두 도면에서 문짝과 회전호를 대조했다. 나머지 다섯 쌍은 단위, 좌표, 블록, 참조 및 출력 조건을 한 가지씩 바꿨다.',
 fig(DGPlate.pair(cad,0),'<strong>그림 2a</strong>　시험 도면 01a와 01b. 북측 개구부 폭은 모두 900 mm다. 왼쪽에만 문짝과 회전호가 있다.','paper-svg cad-plate')+
 header('그림 2b','파일 읽기 및 판정 시간','12개 파일 × 5회')+
 plate(DGPlate.distribution(cad,0,false),'작은 점은 개별 측정, 굵은 가로선은 파일별 중앙값이다. 전체 60회의 중앙값은 8.191 ms다. 파일 저장과 PDF 생성 시간은 제외했다.')+
 header('표 2','시험 조건과 판정 결과','a 정상　 /　 b 결함')+
 table(['쌍','항목','b에 적용한 변경','a / b 판정'],cad.groups.map((q,i)=>['0'+(i+1),q[1],rules[i],cad.cases[i*2].status+' / '+cad.cases[i*2+1].status]),'checklist')+
 facts('지정 합성 도면 6쌍','정상 오탐 0 / 6','결함 미탐 0 / 6','재개방 일치 12 / 12')+
 note('출력 대조','A3, 축척 1:50에서 남측 벽의 출력 길이 기준은 240 mm다. 출력 해제 도면을 포함해 12개의 PDF에서 72개 지점을 확인했다.'),
 '자료　DatumGuard / cases · answers.csv · report/summary.csv · result.json. 이 실험은 개별 프로젝트 규칙을 적용한 합성 DXF에 한정된다.');
const rowData=site.plans.map(a=>[a.key+'　'+({A:'원안',B:'일조 개선',C:'보행 단축'})[a.key],a.sun.toFixed(3),a.below,a.shade.toFixed(3),a.walk.toFixed(3)]);
page('03　구경주역 공동주택','SITE RANKER　 /　 GJ2065','같은 77세대에서 주동 배치에 따른 차이',
 '6동, 77세대, 연면적 7,292.93 m²를 고정했다. 동지 일조, 하지 통로 그늘과 가정한 출입구까지의 보행거리를 동일한 조건으로 비교했다.',
 fig(g.axon('B'),'<strong>그림 3a</strong>　일조 개선 B안. 각 입면 칸은 한 세대의 창이다. 지붕 숫자는 동 번호, 점선은 공용 통로 경계다.','gj-axo paper-svg')+
 header('그림 3b','세 배치안의 지표 비교','파란 실선 B안 · 회색 A안과 C안')+
 plate(g.parallel('B'),'세로축마다 단위와 범위가 다르다. 위로 갈수록 값이 크며 왼쪽 첫 축은 배치안 구분이다.')+
 header('표 3','배치안별 지표','태양시 08–16시 · 30분 간격 16회')+
 table(['배치안','동지 일조 (h)','2 h 미만 (세대)','하지 그늘 (%)','보행거리 (m)'],rowData,'',1)+
 note('비교','B안은 A안보다 평균 일조가 0.77시간 길지만 평균 보행거리는 4.11 m 늘었다. 그늘은 A안이 가장 많고 보행거리는 C안이 가장 짧다.'),
 '자료　GJ2065 A·B·C안의 Rhino 배치와 창별 CSV. 기후 파일 없이 태양 위치를 계산했다. 주변 건물, 지형, 실제 출입 위치와 법정 일조는 확인 범위에서 제외했다.');
page('04　한국과학기술회관 2관','CONTEXT-BIM　 /　 004','입면 도해와 유리 구간의 검출 위치',
 '기존 사진에서 검출한 후보 11개를 도해에 옮기고 검출 점수와 기존 시연의 검토 결과를 대조했다.',
 fig(f.photo(ctx,'004','../../context/perspective.svg'),'<strong>그림 4a</strong>　도로측 투시 도해. 흰 점선은 보정 대상, A–B는 축척 기준선, C–D는 후보 004의 측정선이다.','mainphoto')+
 header('그림 4b','입면 유리 구간별 검출 점수','Grounding DINO Tiny · n = 11')+
 plate(f.plot(ctx,'004',850),'세로축은 기존 검출 점수, 아래는 후보 번호와 당시 시연에서의 처리 상태다. 점수는 현장 치수의 정확도를 나타내지 않는다.')+
 facts('시연 채택 3 / 11','보류 6','제외 2','원자료 실측 0건','현장 승인 0건')+
 header('표 4','대표 후보의 검토 근거')+
 table(['번호','점수','판독 근거','시연 상태'],[['001','0.367','여러 유리 띠와 불투명 패널을 함께 포함','제외'],['002','0.261','반사와 경계 절단으로 개구부 구분이 불확실','보류'],['004','0.252','시연 영상에서 연속 경계 확인','채택']],'checklist',2),
 '자료　Context-BIM / perspective.svg · result.json. 2026년 11월 13일 시연 기록을 대조했다. 새 사진에는 기존 후보를 자동 적용하지 않는다.');
page('04　한국과학기술회관 2관','CONTEXT-BIM　 /　 004','보정 입면의 불투명 패널 중첩과 추정 폭',
 '정면으로 보정한 같은 영역에 검출 후보와 패널의 교집합을 표시했다. 채택한 후보만 남긴 경우와 전체 후보를 구분했다.',
 '<div class="paired-facade">'+fig(f.overlap(ctx,false,'../../context/facade.svg'),'<strong>그림 4c</strong>　전체 후보 11개')+fig(f.overlap(ctx,true,'../../context/facade.svg'),'<strong>그림 4d</strong>　시연 채택 후보 3개')+'</div>'+
 header('그림 4e','전체 도해 면적 대비 패널 중첩 비율','단위 %')+
 plate(f.bars(ctx,630),'분자는 후보와 불투명 패널이 겹치는 영역의 합집합 면적, 분모는 전체 보정 입면의 면적이다. 이 비율을 검출 정확도로 해석하지 않는다.')+
 header('그림 4f','기존 모델의 대응 입면과 후보 004')+
 '<div class="facade-bottom">'+fig(modelOverlay('004'),'기존 모델의 대응 화면 · 후보 004 투영 위치')+'<div>'+note('축척 가정','보정 모델의 폭 9,890 mm, 높이 10,500 mm를 사용했다.')+note('추정 폭','후보 004는 779.71 mm다. 실측 자료가 없어 오차율은 계산하지 않았다.')+'</div></div>'+
 note('확인 범위','대응점은 화면 간 정합을 검토하는 데 썼다. 실제 치수를 모델에 반영하려면 현장 측정 기록과 담당자의 승인이 필요하다.'),
 '자료　Context-BIM / facade.svg · model.png · result.json. 기존 시연에 사용한 입면 도해와 모델을 대조했다. Revit 원본은 변경하지 않았다.');
document.getElementById('book').innerHTML=pages.join('');
})();
