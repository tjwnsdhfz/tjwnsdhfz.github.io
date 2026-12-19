# 김서준 · Architecture & AI

[포트폴리오](https://tjwnsdhfz.github.io/)　·　[PDF](https://tjwnsdhfz.github.io/Seojun-Kim.pdf)　·　[이전 이력](https://tjwnsdhfz.github.io/resume/)

## 대표 작업

- [DatumGuard](https://tjwnsdhfz.github.io/#datum)에서 학교 설계의 배관 검토 기록과 3D 형상을 비교합니다.
- [Context-BIM](https://tjwnsdhfz.github.io/#context)에서 사진으로 얻은 11개 후보를 도해와 모델에 투영합니다. 사진 원본과 팀 영상은 공개 패키지에서 제외했습니다.
- [HILLU](https://tjwnsdhfz.github.io/#hillu)에서 공개 전력 자료로 학습한 후속 모델과 일평균 예측을 대조합니다. 데이터 출처와 가공 방법은 [실험 설명](public/hillu/README.md)에 있습니다.

## 사이트 구성

Next.js가 첫 화면과 작업 목록을 정적 HTML로 생성합니다. 첫 페이지는 `app/portfolio.tsx`, 프로젝트 글은 `showcase/projects.js`, 검토 화면은 `showcase/experiments.js`와 `public/{datum,context,hillu}`에 있습니다. 소개와 수상 목록은 `showcase/portfolio.js`와 `showcase/archive.js`에서 구분해 관리합니다. 검토 규칙과 기준값은 실습 범위에서 해석합니다.

기존 이력 페이지는 `/resume/`에서 이어집니다. `/edit/` 편집기와 아래의 JSON 절차는 이력 페이지에 적용됩니다. 변경 후 `npm run content:export`, `npm run lint`, `npm test`를 실행합니다.

## 이력 페이지

`Profile → Education → Career → Activities → Credentials → Projects → View`

프로젝트는 모두 `문제 / 내가 한 일 / 산출물 / 확인 가능한 증거 / 한계 / 링크`로 표시하며, 사용자 승인 전에는 모두 `featured: false`입니다.

## 콘텐츠 흐름

1. 일상 아이디어는 비공개 Notion `아이디어 인박스`에 기록합니다.
2. 요청이 있을 때만 Obsidian `raw/captures`에 불변 스냅샷을 만들고 정본 변경안을 검토합니다.
3. 승인된 `canonical_id`만 `content/publication-manifest.json`에 표시합니다.
4. 편집한 공개 JSON의 구조·개인정보·미승인 주장 검사를 통과시킵니다. 검증 과정은 편집 파일을 덮어쓰지 않습니다.
5. 공개 문장과 프로젝트별 직접 기여를 사용자가 확인한 뒤에만 `main`에 반영합니다.

```bash
npm ci
npm run content:export:draft
npm run lint
npm test
```

승인이 끝난 후에만 manifest의 해당 값을 `true`로 바꾸고 `npm run content:export`를 실행합니다. `/edit`에서는 문장과 사진을 직접 수정하고 브라우저 임시저장·미리보기·JSON 내보내기를 할 수 있습니다. 토큰 입력이나 GitHub 자동 게시 기능은 없습니다.

## Privacy

공개 JSON에는 로컬 경로, 지원서 파일명, 전화번호, 주소, 학번, 식별번호와 미승인 수치를 넣지 않습니다. 연락처는 `thatsceo@naver.com`과 GitHub만 사용합니다.
