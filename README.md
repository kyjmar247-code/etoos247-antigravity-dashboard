# 이투스247 만족도 대시보드 기본 프로젝트

이 폴더는 Antigravity에서 바로 열어 작업할 수 있도록 만든 Vite + React 기반 대시보드 기본 코드입니다.  
데이터는 `/public/data` 안에 JSON으로, 원본 검토용 CSV는 `/public/data/csv` 안에 들어 있습니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 안내되는 로컬 주소로 접속하면 대시보드를 확인할 수 있습니다.

## 배포용 빌드

```bash
npm run build
npm run preview
```

`vite.config.js`의 `base: './'` 설정이 들어 있어 Vercel, Netlify, GitHub Pages 등에 올릴 때 상대 경로로 데이터 파일을 읽을 수 있습니다.

## 주요 데이터 파일

| 파일 | 용도 |
|---|---|
| `dashboard_config.json` | 최신 시점, 분석 기준, 지점 수, 핵심 지표 목록 등 대시보드 설정 |
| `branch_summary.json` | 지점별 응답 수, 전반 만족도, 핵심운영지수, 지점 유형, 강점/약점 요약 |
| `branch_kpi.json` | 시점×지점×지표 기준 긍정률/부정률/전체 대비 차이 |
| `overall_trend.json` | 전체 만족도 및 주요 지표의 시점별 트렌드 |
| `marketing_points.json` | 지점별 마케팅 소구점 TOP3, 근거 데이터, 메시지 예시, 활용 채널 |
| `improvement_tasks.json` | 지점별 보완점 TOP3, 예상 원인, 단기/중장기 개선안, 마케팅 주의 표현 |
| `question_analysis.json` | 문항별 전체 긍정률, 상하위 지점, 마케팅/운영 지표 적합도 |
| `choice_overall.json` | 선택 이유, 인지 경로, 최만족 요소 등 선택형 문항의 전체 분포 |
| `choice_branch.json` | 선택형 문항의 지점별 분포 |
| `positive_matrix_2025h2.json` | 2025 하반기 지점×핵심 지표 긍정률 매트릭스 |
| `negative_matrix_2025h2.json` | 2025 하반기 지점×핵심 지표 부정률 매트릭스 |

## 대시보드에 구현된 기본 기능

- 전체 핵심 KPI 카드
- 지점 선택 필터
- 지점 유형 필터
- 지표 선택 필터
- 선택 지점 요약 카드
- 2025 하반기 지표별 긍정률 막대 차트
- 전체 트렌드 라인 차트
- 선택 지점 vs 전체 비교 라인 차트
- 지점별 마케팅 소구점 TOP3 카드
- 지점별 보완점 및 개선 액션 TOP3 카드
- 선택형 문항 인사이트 차트
- 문항별 세부 분석 테이블
- 지점별 비교표

## 수정 포인트

1. 디자인을 바꾸려면 `src/styles.css`를 수정하세요.
2. 대시보드 로직을 바꾸려면 `src/App.jsx`를 수정하세요.
3. 데이터가 업데이트되면 `/public/data/*.json` 파일만 교체하면 됩니다.
4. 엑셀 원본 검토가 필요하면 `/public/data/csv/*.csv`를 확인하세요.

## 데이터 해석 주의

- 만족도는 5점 평균이 아니라 긍정률 기준입니다.
- 최근 응답 수 10명 미만 지점은 `표본 주의형` 또는 `해석주의`로 표시되어 있습니다.
- 2023 상반기는 일부 문항 구조가 달라 학습관리/생활관리 등은 직접 비교에 주의가 필요합니다.
