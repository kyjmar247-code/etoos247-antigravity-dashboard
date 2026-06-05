# 데이터 사전

## 공통 기준

- 분석 기간: 2023 상반기 ~ 2025 하반기
- 최신 시점: 2025 하반기
- 분석 기준: 응시자별 상세 응답 중 `원생상태=재원`, `본사` 제외
- 지점 통합: `광주동구(남)`, `광주동구(여)`는 `광주동구`로 통합
- 만족도 기준: 긍정률 = 긍정 응답 / 유효 응답
- 부정률 기준: 부정률 = 부정 응답 / 유효 응답

## 주요 필드

### branch_summary.json

| 필드 | 설명 |
|---|---|
| `branch` | 지점명 |
| `recentResponses` | 2025 하반기 최근 응답 수 |
| `caution` | 정상/해석 주의 여부 |
| `latestOverallPositive` | 2025 하반기 전반 만족도 긍정률 |
| `latestOverallNegative` | 2025 하반기 전반 만족도 부정률 |
| `vsOverallPositive` | 전체 평균 대비 전반 만족도 차이 |
| `coreIndex` | 핵심 운영 지표 평균 긍정률 |
| `branchType` | 고만족 안정형/개선 성장형/리스크 관리형/편차 관리형/표본 주의형 |
| `strengthCategories` | 전체 대비 강점 카테고리 |
| `weaknessCategories` | 전체 대비 보완 카테고리 |
| `recommendedStrategy` | 지점별 추천 전략 |

### branch_kpi.json

| 필드 | 설명 |
|---|---|
| `period` | 시점 |
| `branch` | 지점명 |
| `indicator` | 분석 지표명 |
| `category` | 지표 카테고리 |
| `responses` | 전체 응답 수 |
| `validResponses` | 유효 응답 수 |
| `positiveRate` | 긍정률 |
| `negativeRate` | 부정률 |
| `overallPositiveRate` | 같은 시점의 전체 긍정률 |
| `positiveRateDiff` | 지점 긍정률 - 전체 긍정률 |

### marketing_points.json

| 필드 | 설명 |
|---|---|
| `branch` | 지점명 |
| `rank` | 소구점 순위 |
| `appeal` | 소구점 항목 |
| `evidence` | 근거 데이터 |
| `message` | 마케팅 문구 예시 |
| `channels` | 활용 채널 배열 |

### improvement_tasks.json

| 필드 | 설명 |
|---|---|
| `branch` | 지점명 |
| `rank` | 보완점 순위 |
| `issue` | 보완 항목 |
| `evidence` | 판단 근거 |
| `priority` | 개선 우선순위 |
| `shortTerm` | 단기 개선안 |
| `midTerm` | 중장기 개선안 |
| `cautionPhrase` | 마케팅 시 주의 표현 |
