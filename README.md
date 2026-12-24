# 김서준 · 건축과 AI

[**웹 포트폴리오**](https://tjwnsdhfz.github.io/)　·　[실험 8개](https://tjwnsdhfz.github.io/#labs)　·　[A3 PDF](https://tjwnsdhfz.github.io/assets/Seojun-Kim-Portfolio-A3.pdf)　·　[편집용 A3 PowerPoint](https://tjwnsdhfz.github.io/assets/Seojun-Kim-Portfolio-A3.pptx)

**경북대학교 건축학 5년제 · 경제통상 복수전공 · 2028년 2월 졸업 예정**

셀프스토리지에서 짐이 통로를 지나갈 수 있는지 직접 재고 보관실 배치를 조정했습니다. 공장을 설계할 때도 비슷한 질문에서 출발합니다. **장비가 문을 통과한 뒤, 정비할 공간도 남을까요?**

저는 설계자가 무엇을 비교하고 어떤 근거로 결정을 보류할지 정합니다. AI와 함께 검토 도구를 만들고, 조건을 바꾸면 판단이 어떻게 달라지는지 보여줍니다.

## 01　DatumGuard B2 · 공사비가 낮은 안을 왜 보류했을까?

[![가상 조립공장의 주황색 반입문과 생산 셀 다섯 개, 그 위를 가로지르는 급기 덕트의 Revit 모델](public/assets/b2-revit.webp)](https://tjwnsdhfz.github.io/factory/b2.html)

*가상 조립공장 864㎡ · Revit 2026 · [변경과 복구 시연](https://tjwnsdhfz.github.io/factory/b2.html) · [생산 중단 조건 바꾸기](https://tjwnsdhfz.github.io/factory/b2.html#decision)*

시험안에서 반입문을 300mm 넓히고 급기 덕트를 350mm 올리면 두 간섭이 해소됩니다. 이 조정안의 공사 기간은 59일, 원안은 54일입니다. 두 안에서 공사 기간의 같은 비율만큼 생산을 멈춘다고 가정하면 **중단 비율 약 29.4%**에서 선택이 바뀝니다. 그보다 짧으면 조정안이, 길면 원안이 제조사에 유리합니다.

| 검토 단계 | 기록 |
| --- | --- |
| 내가 정한 요구사항 | 설계 변경이 간섭·물량·공사비·공기에 미치는 영향을 함께 비교하고, 변경 직전 상태로 복구할 수 있게 했습니다. |
| AI가 구현한 부분 | Codex가 가상 모델과 Revit 연동 코드를 만들고, 조정안을 적용한 뒤 복구할 때 간섭과 물량이 이전 값으로 돌아오는지 시험했습니다. |
| 남은 판단 | 12개 조합 중 6개가 검토 조건을 통과해 원안과 함께 비교했습니다. 배관이 벽을 통과하는 한 곳은 벽체와 보강 상세가 없어 [미결로 남겼습니다](https://tjwnsdhfz.github.io/factory/b2.html#penetration). |

단가와 작업일수는 시연을 위한 가정입니다. 실제 공장에 적용하려면 현장 견적과 생산 계획을 다시 확인해야 합니다.

## 02–03　AI의 판단을 어디까지 받아들일까?

| [Context-BIM · 창 후보 검토](https://tjwnsdhfz.github.io/#context) | [HILLU · 전기요금 예측](https://tjwnsdhfz.github.io/#hillu) |
| --- | --- |
| [![입면 도해에서 창 후보 11개를 검토한 기록](public/labs/context-bim/preview.svg)](https://tjwnsdhfz.github.io/labs/context-bim/index.html) | [![15일 기준으로 세 집단의 월말 전기요금 예측 오차를 비교한 그래프](public/labs/hillu/preview.svg)](https://tjwnsdhfz.github.io/labs/hillu/index.html) |
| **4인 팀에서** 사진과 건물 정보 모델(BIM)을 대조하고 후보별로 판단 이유를 남기는 절차를 기획했습니다. | **팀장으로** 예산 설정과 요금 알림 순서, 요금 계산 기준을 설계했습니다. |
| Grounding DINO Tiny가 창과 문 후보를 찾고, Codex가 사진과 좌표를 대조해 발표용 검토 기록과 비교 화면을 만들었습니다. | 대회 후 Codex가 공개 전력 자료로 LightGBM 모델을 새로 학습했습니다. 14개월의 기록으로 매월 15일에 예측한 월말 요금과 일평균 방식의 오차를 비교했습니다. |
| **11개 중 채택 3개, 보류 6개, 제외 2개.** 유리 띠는 반영했지만 열리는 창인지는 확인하지 못했습니다. 채택 건수로 탐지 정확도를 판단할 수 없습니다. | **국내 단지 평균에서만** AI의 오차가 작았습니다. 국내 한 세대와 프랑스 한 가구에서는 일평균이 앞섰습니다. 후속 모델의 비교값으로 실제 요금 절감액을 알 수는 없습니다. |

사진 원본과 팀 영상은 공개 자료에서 제외했습니다. HILLU에 사용한 전력 자료의 출처와 가공 과정은 [실험 설명](public/hillu/README.md)에 있습니다.

## 직접 실행하는 실험 8개

실험 이름을 누르면 브라우저에서 바로 열립니다. 각 저장소에 계산 근거와 실행 방법을 정리했습니다.

| 실험 | 바꿔 볼 조건과 확인할 결과 | 코드 |
| --- | --- | --- |
| [DatumGuard](https://tjwnsdhfz.github.io/labs/datumguard/index.html) | 예시 DXF 도면에서 외벽 틈을 1mm에서 1.0001mm로 바꿔 허용오차 경계를 확인합니다. | [GitHub](https://github.com/tjwnsdhfz/datumguard) |
| [Context-BIM](https://tjwnsdhfz.github.io/labs/context-bim/index.html) | 003번 후보를 채택하면 유리로 계산하는 면적이 얼마나 늘어나는지 봅니다. | [GitHub](https://github.com/tjwnsdhfz/context-bim) |
| [HILLU](https://tjwnsdhfz.github.io/labs/hillu/index.html) | 날짜와 가구를 바꾸며 AI와 일평균 중 요금 오차가 작은 쪽을 찾습니다. | [GitHub](https://github.com/tjwnsdhfz/hillu) |
| [ArchiPanel Studio](https://tjwnsdhfz.github.io/labs/archipanel-studio/index.html) | 1,600칸으로 나눈 예시 패널에서 여백과 도면 면적의 관계를 살핍니다. | [GitHub](https://github.com/tjwnsdhfz/archipanel-studio) |
| [Architectural Line Lock](https://tjwnsdhfz.github.io/labs/architectural-line-lock/index.html) | 합성 도면의 원본과 변경본을 대조해 사라진 치수선을 찾습니다. | [GitHub](https://github.com/tjwnsdhfz/architectural-line-lock) |
| [GreenMiles](https://tjwnsdhfz.github.io/labs/greenmiles-mvp/index.html) | 모의 영수증에서 적립 포인트와 탄소 추정값의 계산 근거를 비교합니다. | [GitHub](https://github.com/tjwnsdhfz/greenmiles-mvp) |
| [Modu Brain](https://tjwnsdhfz.github.io/labs/modu-brain/index.html) | 합성 회의록의 결정 사항에서 근거가 된 원문으로 이동합니다. | [GitHub](https://github.com/tjwnsdhfz/modu-brain) |
| [Water Battery](https://tjwnsdhfz.github.io/labs/water-battery/index.html) | 첫날 강수량과 이용 인원을 바꿔 100일간 물이 부족해지는 시점을 찾습니다. | [GitHub](https://github.com/tjwnsdhfz/water-battery) |

[소개와 경력](https://tjwnsdhfz.github.io/#about)　·　[수상 내역](https://tjwnsdhfz.github.io/#awards)　·　[이력 페이지](https://tjwnsdhfz.github.io/resume/)

---

<details>
<summary><strong>사이트 관리 · 로컬 실행과 배포</strong></summary>

Node.js 22.13 이상을 사용합니다. Next.js가 첫 화면을 정적 HTML로 생성합니다.

```bash
npm ci
npm run dev
```

| 수정할 내용 | 위치 |
| --- | --- |
| 첫 화면과 이동 경로 | `app/page.tsx`, `app/portfolio.tsx`, `showcase/portfolio.js` |
| 작업별 글과 검토 화면 | `showcase/projects.js`, `showcase/experiments.js`, `public/{factory,datum,context,hillu}` |
| 실험 목록과 독립 실행 파일 | `showcase/labs.js`, `showcase/labs.css`, `public/labs/<저장소 이름>/` |
| 소개와 수상 내역 | `showcase/portfolio.js`, `showcase/archive.js` |

아래 명령으로 공개 콘텐츠와 정적 빌드를 검증합니다. `npm test`에 빌드와 렌더링 검사가 포함됩니다. 기본 브랜치에 반영하면 GitHub Actions가 `out/`을 GitHub Pages에 배포합니다.

```bash
npm run content:export
npm run lint
npm test
```

</details>

<details>
<summary><strong>이력 페이지 · 콘텐츠 편집과 공개 범위</strong></summary>

`/resume/`의 구성은 Profile → Education → Career → Activities → Credentials → Projects → View 순서입니다. `/edit/`에서 문장과 사진을 수정하고 브라우저 임시 저장, 미리 보기, JSON 내보내기를 할 수 있습니다. 토큰을 입력하거나 GitHub에 자동 게시하는 기능은 없습니다.

1. 비공개 Notion 인박스에 아이디어를 기록합니다. 요청이 있을 때만 Obsidian의 `raw/captures`에 원문을 보존하고 정본 변경안을 검토합니다.
2. 프로젝트별로 문제, 직접 기여, 산출물, 증거, 한계와 링크를 기록합니다. 승인 전에는 `featured: false`를 유지합니다.
3. `npm run content:export:draft`로 초안을 확인합니다. 공개 JSON에서 로컬 경로, 지원서 파일명, 전화번호, 주소, 학번, 식별번호와 미승인 수치를 제외합니다.
4. 본인이 공개 문장과 직접 기여를 확인한 뒤 승인한 `canonical_id`만 `content/publication-manifest.json`에서 활성화합니다. 공개 콘텐츠 검증을 통과한 변경만 `main`에 반영합니다.

</details>
