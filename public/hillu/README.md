# 힐루 리버파크 · 실측 요금 예측판

HILLU.html을 Chrome 또는 Edge에서 열고 AI 요금 예측을 누르세요. 오프라인에서 실행합니다. 실측과 무관한 가상 단지의 순간 전력과 예측용 일별 사용량은 따로 계산합니다. 시간 슬라이더는 3D 장면을 제어하며 예측 패널의 기준일은 전력 사용량 예측을 제어합니다. 알림은 패널과 메인 배지에 표시합니다. 백그라운드 푸시 또는 계량기 연결은 없습니다.

## 자료 범위

해커톤의 원본 모델 파일 및 rolling_model.py는 미확보 상태입니다. 발표의 LightGBM 접근을 참고한 별도 모델입니다. 저장된 원본 가중치와 같은 변수를 사용한 것으로 해석하지 마세요. 원본을 적용하려면 당시 변수 생성 코드와 순서, 학습된 모델, 출력이 잔여 사용량인지 월 전체인지 확인하고 src/predict.js의 입력 및 출력 변환을 맞춘 뒤 추론값을 다시 대조해야 합니다.

- ENERTALK House 20, 2017년 4월, CC0. https://doi.org/10.6084/m9.figshare.8123615.v1 한국 시각 기준 총 유효전력 적분. 30초 초과 공백은 채우지 않습니다. 3월은 불완전해 제외했습니다. 이 세대는 학습에서 제외했습니다.
- Kwon, Hyuk-Yoon (2025), Five multi-energy consumption datasets in Korea, v3, CC BY 4.0. https://doi.org/10.17632/vmgjjy3z69.3 시간별 elec를 kWh로 가정해 일합을 1,080세대로 나눴습니다. 2021년 6월까지 학습, 이후 완전월 7개월로 비교합니다. 단지 평균 환산 요금은 개별 세대 요금의 평균과 다릅니다.
- Hébrail & Bérard, Individual Household Electric Power Consumption, UCI, CC BY 4.0. https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption 프랑스 단일 가구의 분 단위 전력 일평균에 24를 곱하고, 하루 1분 초과 결측 시 제외했습니다. 2009년 12월까지 학습하고 2010년 완전월 6개월로 비교합니다.
- 이용조건 https://creativecommons.org/licenses/by/4.0/ 및 https://creativecommons.org/publicdomain/zero/1.0/

## 추론과 한계

일별 사용량 7일 이상으로 19개 특성을 구성합니다. 총 30일 길이의 이동창에서 관측 구간 평균 대비 남은 기간 평균의 상대 변화를 학습했습니다. 학습창 9,264개가 일부 겹치며 독립 세대 수가 아닙니다. 160개 트리 결과로 잔여 평균을 계산하고 비음수로 제한한 뒤 남은 일수와 곱해 누적에 더합니다. 진입일은 앞으로 매일 같은 양을 쓴다고 가정하여 추정합니다. 극단적 사용량이나 생활 패턴 변화가 큰 세대에서는 오차가 클 수 있습니다.

각 월 15일 시점에 월말 실측량을 같은 요율로 환산해 비교한 평균 절대 오차입니다. 한국 단지 평균 7개월은 모델 약 1,909원, 단순 일평균 약 3,363원입니다. 프랑스 가구 6개월은 모델 약 17,427원, 단순 일평균 약 13,912원입니다. 국내 한 가구 1개월은 모델 1,910원, 단순 일평균 1,690원입니다. 이를 다른 단지의 성능이나 실제 절감액으로 일반화할 수 없습니다.

1일부터 말일까지 주택용 고압 표준요금을 적용합니다. 사용량은 정수 kWh 반올림, 기후환경 9원, 연료비 5원, 부가세 10%, 기금 2.7% 가정입니다. 과거 사용량에도 2026년 4분기 기준 단가를 적용합니다. 실제 부과 방식, 별도 할인 및 검침일은 다를 수 있습니다.
https://cyber.kepco.co.kr/ckepco/front/jsp/CY/D/C/CYDCHP00401.jsp
https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lspttninfSeq=118786

## 사용 및 재현

daily-example.csv의 date,kwh 형식으로 1일부터 연속 7일 이상 같은 달 일별 사용량만 입력합니다. 계량기 누적 지침값은 전일과의 차이를 먼저 구하세요. 업로드 파일은 새로고침 시 사라집니다.

Node.js 22에서 npm ci 후 npm run build로 다시 빌드합니다. Chrome 설치 환경에서 npm test 및 node qa/meter.mjs로 검사합니다. model/replacement.txt와 src/forecast.json은 각각 모델 원형과 브라우저용 트리입니다. 재학습하려면 Python 3.13과 numpy, pandas, scipy, lightgbm 4.7.0을 설치하고 model 폴더에 UCI 원본 압축파일을 uci.zip으로 저장한 뒤 python model/train.py를 실행하세요. https://archive.ics.uci.edu/static/public/235/individual+household+electric+power+consumption.zip
