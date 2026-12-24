# 건축과 AI 기술 실험 8개

[비교 화면 열기](https://tjwnsdhfz.github.io/#labs) · [프로젝트 소개](https://tjwnsdhfz.github.io/#projects)

설계·운영 과정에서 어떤 판단을 놓칠 수 있는지 먼저 정하고, 조건을 하나씩 바꿔 결과를 확인했습니다. 각 화면의 **검증 방법과 한계**에 입력 자료와 비교 대상을 정리했습니다. **직접 조작하기**를 누르면 기존 원본 실험의 세부 조건도 바꿀 수 있습니다.

## 어떤 조건에서 필요한가

| 기술 | 업무에서 마주치는 문제 | 실험에서 대조한 것 | 검증 범위 |
|---|---|---|---|
| [01 DatumGuard](https://tjwnsdhfz.github.io/#labs/datumguard) | CAD에서 면적을 추출할 때 한 곳의 틈이 어느 실에 영향을 주는가 | 열린 끝점, 닫힌 영역, 산정 가능한 면적을 구분 | 예제 DXF 1개, 간격 7개 |
| [02 Context-BIM](https://tjwnsdhfz.github.io/#labs/context-bim) | 사진에서 찾은 창 후보가 겹치거나 외장 패널까지 덮는가 | 탐지 상자 합집합과 패널 중첩 면적 | 입면 1곳의 탐지·검토 기록 11건 |
| [03 HILLU](https://tjwnsdhfz.github.io/#labs/hillu) | 월말 요금 예측에 복잡한 모델을 쓸 근거가 있는가 | 일평균 기준과 AI의 오차, 한 달씩 제외한 결과 | 실측 사용량 기준 모의 요금, 국내 7개월과 프랑스 6개월 분리 |
| [04 Water Battery](https://tjwnsdhfz.github.io/#labs/water-battery) | 비가 다시 오지 않을 때 예비수량을 지킬 수 있는 이용 인원은 몇 명인가 | 인원 상한과 그보다 한 명 더 많은 경우 | 100일 가정, 강우 3조건 |
| [05 ArchiPanel Studio](https://tjwnsdhfz.github.io/#labs/archipanel-studio) | 도면을 움직일 때 다른 도면이나 재단 여백을 침범하는가 | 크기를 유지하며 간격과 여백을 만족하는 최단 이동량 | A3 예제, 6개 요소 중 1개 이동 |
| [06 Architectural Line Lock](https://tjwnsdhfz.github.io/#labs/architectural-line-lock) | 채색 결과가 보호 영역 검사를 통과해도 치수선이 지워질 수 있는가 | 원본 선의 픽셀 손실, 인접 손실 구역, 선 밖 번짐 | 합성 배치도 192×152, 일부 2픽셀 이동 |
| [07 GreenMiles](https://tjwnsdhfz.github.io/#labs/greenmiles-mvp) | 같은 포인트라도 운송 경로에 따라 배출 추정값이 달라지는가 | 동일 중량과 거리에서 중간 수송 구간만 교체 | 모의 거래, 미국 혼재 화물 평균 계수 |
| [08 Modu Brain](https://tjwnsdhfz.github.io/#labs/modu-brain) | 요약의 인용문이 맞아도 서로 배치되는 결정이 함께 기록되는가 | 원문 일치 여부와 결정 충돌을 나누어 검토 | 가상 발언 4건, 문자열 규칙 3조건 |

## 비교 방법과 결과

### 01 · 열린 도면의 면적

[ezdxf EdgeMiner](https://ezdxf.readthedocs.io/en/stable/edgeminer.html)의 끝점 연결 개념과 [Shapely polygonize_full](https://shapely.readthedocs.io/en/stable/reference/shapely.polygonize_full.html)의 닫힌 면 구분 방식을 참고했습니다.

12 × 8 m 예제에서 북서쪽 300 mm 틈을 닫으면 산정 가능한 면적이 64㎡에서 96㎡로 바뀝니다. 실제 바닥이 넓어진 것이 아니라 빠졌던 32㎡가 면적표에 들어옵니다. 1 mm에서는 원본에 열린 끝점 두 개가 남아도 계산상 연결되며 1.0001 mm는 보류합니다. 이 기준은 프로젝트 설정입니다. 실제 CAD에서는 열린 부분이 출입구인지 누락인지 먼저 검토해야 합니다.

### 02 · 창 후보의 합집합

[Grounding DINO](https://github.com/IDEA-Research/GroundingDINO)로 찾은 기존 후보를 활용하고 [Shapely의 합집합 연산](https://shapely.readthedocs.io/en/stable/reference/shapely.unary_union.html)으로 중복을 제거해 비교했습니다.

11건을 모두 반영하는 가정에서 불투명 패널과 겹치는 면적은 입면 도해 전체의 61.88%입니다. 기존 검토에서 채택한 3건은 1.73%입니다. 검토 이력이 모델 입력에 미친 영향을 보여 주는 수치입니다. 실제 창면적비와 탐지 정확도는 별도 정답 자료가 있어야 판정할 수 있습니다.

### 03 · 예측 우위의 안정성

[Nixtla utilsforecast](https://nixtlaverse.nixtla.io/utilsforecast/losses.html)의 평균 절대오차와 [시계열 평가에서 시간 순서를 지키는 원칙](https://otexts.com/fpp3/tscv.html)을 참고했습니다. 저장된 후속 모델 예측과 일평균 예측을 같은 요율로 비교했습니다.

국내 단지의 15일 기준 평균 절대오차는 3,363원에서 1,909원으로 감소했습니다. [18일 조건](https://tjwnsdhfz.github.io/#labs/hillu/2)에서는 2021년 8월을 제외하면 일평균 방식이 173원 앞섭니다. 프랑스 가구에서는 일평균이 우세했습니다. 한 달씩 빼는 검사는 기존 예측의 민감도 분석입니다. 모델 재훈련, 실제 고지액 대조, 장기 운용 성능 검증은 수행하지 않았습니다.

### 04 · 예비수량과 수용 인원

[시드니 빗물 이용 연구](https://www.mdpi.com/2073-4441/6/4/945)와 [이탈리아 빗물 저장 신뢰도 연구](https://www.mdpi.com/2073-4441/8/1/18)의 일별 저수량·수요 계산을 참고했습니다. 연구의 현장 수치와 자체 캠퍼스 설계 가정은 구분했습니다.

100 mm 강우 한 번 이후 100일간 500㎥를 남기는 조건에서는 2,018명이 상한입니다. 2,019명이 이용하면 최종 잔량은 498.325㎥입니다. 2,500명일 때는 73일째 예비수량이 깨지고 84일째 공급이 부족해집니다. 실제 설계에는 지역 강우 기록과 사용량 검증이 더 필요합니다.

### 05 · 패널 간격 복구

[Adobe InDesign 사전 점검](https://helpx.adobe.com/indesign/desktop/print/preflight/live-preflighting.html)과 [레이아웃 조정](https://helpx.adobe.com/indesign/desktop/layout-and-grid-tools/apply-layout-adjustments/adjust-page-or-spread-layout.html)에서 편집 중 제약을 확인하는 방식을 참고했습니다.

다른 다섯 요소를 고정하고 1 mm 간격으로 좌표를 탐색합니다. 첫 사례에서 렌더 프레임을 오른쪽 30 mm, 위로 11 mm 옮겨 25 mm 겹침을 해소합니다. 설정한 간격 5 mm와 가장자리 여백 10 mm를 만족합니다. 전체 배치의 미적 완성도와 인쇄 품질은 평가하지 않습니다.

### 06 · 선택 범위 밖의 손실

[pixelmatch](https://github.com/mapbox/pixelmatch)의 이미지 차이 검토와 [OpenCV 연결 성분 분석](https://docs.opencv.org/4.x/d3/dc0/group__imgproc__shape.html)을 참고했습니다. 원본 선과 같은 위치의 RGB 값을 대조하고, 대각선을 포함한 8방향으로 손실을 묶습니다.

치수선을 보호 목록에서 빼면 선택 영역 내부 차이는 0픽셀이지만, 원본 선 전체에서는 12곳에서 189픽셀 손실을 검출합니다. 여섯 종류를 모두 보호하면 원본 선 손실은 0이 됩니다. 선 밖 번짐 1,117픽셀은 그대로 남아 추가 검수가 필요합니다.

### 07 · 구간별 운송 배출량

[GHG Protocol 식 4.6](https://ghgprotocol.org/sites/default/files/2023-03/Scope3_Calculation_Guidance_0%5B1%5D.pdf#page=61)과 [미국 EPA 2025 표 8](https://www.epa.gov/system/files/documents/2025-01/ghg-emission-factors-hub-2025.pdf#page=4)을 기준으로 화물 1kg을 미국식 톤으로, 운송 거리를 마일로 바꾸고 구간별 CO₂를 더했습니다.

3,800 km 중 앞뒤 각 100 km를 트럭으로 고정하고 중간 구간만 철도로 바꾸면 484.12g에서 77.26g으로 달라집니다. 영수증 포인트는 84점으로 같습니다. 미국 평균 계수에 따른 운송 시나리오이며 국내 거래의 전 과정 배출이나 실현된 감축량으로 해석할 수 없습니다.

### 08 · 인용과 결정의 충돌

[QMSum](https://aclanthology.org/2021.naacl-main.472/)에서 회의 요약을 발언 구간과 연결하는 발상을, [ALCE](https://aclanthology.org/2023.emnlp-main.398/)에서 문장별 근거를 평가하는 관점을 참고했습니다.

실명 표시를 허용한 발언과 금지한 발언은 각각 원문에 존재합니다. 둘을 모두 확정으로 내보내지 않도록 두 건을 재검토 대상으로 분리합니다. 요약만 바꾸거나 같은 인용을 두 곳에 넣는 조건도 따로 검사합니다. 합성 문장에 맞춘 규칙이므로 실제 합의나 발언의 의미를 확정하는 용도로 쓸 수 없습니다.

## 재현 방법

- Node.js 22.13 이상에서 `npm ci`와 `npm test`를 실행하면 사이트를 빌드하고 [여덟 실험의 테스트](../tests/studies)를 포함해 검사합니다. [기술 비교 코드](../showcase/study.js)가 각 프로젝트의 `logic.js`와 `study.js`를 불러옵니다.
- 별도 Python 환경에 ezdxf, shapely, numpy, opencv-python-headless를 준비하고 `python scripts/check-lab-geometry.py`를 실행하면 [독립 검증 코드](../scripts/check-lab-geometry.py)가 도면 면적, 입면 중첩, 선 손실을 다시 계산합니다. 확인한 버전은 ezdxf 1.4.4, Shapely 2.1.1, OpenCV 5.1.0입니다.

각 비교는 공개 자료에서 확인한 문제를 예제 조건에 적용한 것입니다. 외부 도구와 동등한 기능, 실제 고객 채택, 현장 비용 절감은 검증 범위에 포함되지 않습니다.
