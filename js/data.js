/* 쿠팡 FC 인력계획 최적화 보고서(PDF) 전수 데이터 모듈 */
window.FC_DATA = {
  meta: {
    totalRows: 2730,
    totalCols: 17,
    centersCount: 5,
    daysCount: 546,
    trainRows: 2275,
    testRows: 455,
    period: '2025-01-01 ~ 2026-06-30',
    trainPeriod: '2025-01-01 ~ 2026-03-31',
    testPeriod: '2026-04-01 ~ 2026-06-30',
    promoWeek: '2026-06-22 ~ 2026-06-28'
  },

  // 1. 요일별 EDA (그림 3-1, 요일별 n=390)
  weekday: {
    labels: ['월', '화', '수', '목', '금', '토', '일'],
    orderUnits: [71671, 65181, 60223, 58795, 61171, 51386, 47920],
    absentRate: [8.52, 6.52, 6.44, 6.22, 6.35, 6.38, 6.24],
    weightedSla: [97.09, 97.73, 97.98, 97.98, 98.12, 98.36, 98.59]
  },

  // 2. 이벤트 조합별 EDA (표 3-2 & 그림 3-2)
  events: [
    { label: '평시 (0,0)', short: '평시', n: 2360, orderUnits: 56209, mult: 1.00, orderIdx: 100, planned: 191.78, planDelta: 0.00, planIdx: 100, absentRate: 6.43, simpleSla: 99.57, weightedSla: 99.58 },
    { label: '명절만 (0,1)', short: '명절만', n: 75, orderUnits: 74440, mult: 1.32, orderIdx: 132, planned: 202.85, planDelta: 5.77, planIdx: 106, absentRate: 6.49, simpleSla: 94.78, weightedSla: 94.95 },
    { label: '프로모션만 (1,0)', short: '프로모션만', n: 270, orderUnits: 79596, mult: 1.42, orderIdx: 142, planned: 221.39, planDelta: 15.44, planIdx: 115, absentRate: 8.58, simpleSla: 91.06, weightedSla: 90.68 },
    { label: '프로모션+명절 (1,1)', short: '프로모션+명절', n: 25, orderUnits: 105972, mult: 1.89, orderIdx: 189, planned: 236.64, planDelta: 23.39, planIdx: 123, absentRate: 8.99, simpleSla: 80.00, weightedSla: 80.00 }
  ],

  // 3. 날씨 범주별 EDA (표 3-3 & 그림 3-3)
  weather: [
    { label: '맑음', n: 1265, orderUnits: 58798, absentRate: 6.21, weightedSla: 98.11, simpleSla: 98.57 },
    { label: '흐림', n: 672, orderUnits: 58648, absentRate: 6.20, weightedSla: 98.17, simpleSla: 98.61 },
    { label: '비', n: 398, orderUnits: 60763, absentRate: 6.26, weightedSla: 98.34, simpleSla: 98.68 },
    { label: '폭염', n: 157, orderUnits: 59720, absentRate: 9.45, weightedSla: 94.99, simpleSla: 96.04 },
    { label: '한파', n: 171, orderUnits: 65087, absentRate: 9.32, weightedSla: 97.31, simpleSla: 98.01 },
    { label: '눈', n: 67, orderUnits: 58132, absentRate: 9.15, weightedSla: 98.10, simpleSla: 98.58 }
  ],

  // 4. 물량 예측 모델 3-Fold OOF 및 Test 참고 (표 4-1, 표 4-2, 그림 4-1)
  cvFolds: [
    { fold: 'CV Fold 1', train: '2025-01-01 ~ 2025-12-31', val: '2026-01-01 ~ 2026-01-31', rows: '1,825 / 155' },
    { fold: 'CV Fold 2', train: '2025-01-01 ~ 2026-01-31', val: '2026-02-01 ~ 2026-02-28', rows: '1,980 / 140' },
    { fold: 'CV Fold 3', train: '2025-01-01 ~ 2026-02-28', val: '2026-03-01 ~ 2026-03-31', rows: '2,120 / 155' },
    { fold: '최종 참고 Test', train: '2025-01-01 ~ 2026-03-31', val: '2026-04-01 ~ 2026-06-30', rows: '2,275 / 455' }
  ],
  forecastModels: [
    { name: 'Fourier Log-OLS (k=1)', oofMape: 5.75, oofMae: 3642, oofRmse: 4739, testMape: 5.46, status: 'CV 완료 · 최종 채택 후보', adopted: true },
    { name: 'LightGBM (lag≥7일)', oofMape: 7.28, oofMae: 4672, oofRmse: 6023, testMape: 6.34, status: '조건부 실행 완료 · 비교 모델', adopted: false },
    { name: 'Month-Dummy Log-OLS', oofMape: 7.61, oofMae: 4688, oofRmse: 6108, testMape: 5.57, status: 'CV 완료 · 기준 비교 모델', adopted: false },
    { name: 'Prophet', oofMape: null, oofMae: null, oofRmse: null, testMape: null, status: '코드 초안 존재 · 패키지 미설치로 미실행', adopted: false }
  ],
  oofQuantiles: [
    { basis: 'P90 (90 백분위)', B: 1.096407, margin: '+9.64%', note: '표본 450건 중 90% 커버 (잔여 10% 초과 위험)' },
    { basis: 'P95 (95 백분위)', B: 1.127425, margin: '+12.74%', note: '표본 450건 중 95% 커버' },
    { basis: 'P97.5 (97.5 백분위)', B: 1.149927, margin: '+14.99%', note: 'Test 455건 적용 시에도 6 FC-일에서 대리 SLA 99% 미달' },
    { basis: 'P99 (99 백분위)', B: 1.167419, margin: '+16.74%', note: '표본 450건 중 99% 커버' },
    { basis: '관측 최대 (Max)', B: 1.203995, margin: '+20.40%', note: 'Train OOF 내 최대값. Test 전원 ≥99%에는 사후 배수(B안 1.224769) 필요' }
  ],

  // 5. UPH & 결근율 OLS 계수 (표 5-1, 그림 5-1) & 인건비 OLS (7.1절)
  ols: {
    uphR2: 0.4496, uphAdjR2: 0.4464, uphDw: 2.018,
    absR2: 0.5108, absAdjR2: 0.5082, absDw: 2.076, absJbP: '2.50e-9', absBpP: '0.00342',
    maxVif: 1.61,
    costR2: 0.999655, wageDaily: 126418.62, wageOtHourly: 15715.18,
    terms: [
      { label: '폭염 (vs 맑음)', uphCoef: -3.91453, uphP: '1.68e-126', absPctCoef: 3.11, absP: '1.42e-85', note: 'UPH -3.915 하락 및 결근율 +3.11%p 동시 악화' },
      { label: '단기비중 +10%p', uphCoef: -0.57981, uphP: '4.98e-21', absPctCoef: 0.236, absP: '1.86e-05', note: 'temp_ratio(0~1) 계수 -5.79806 / +0.0236의 +10%p 환산' },
      { label: '프로모션 (0→1)', uphCoef: -0.23075, uphP: '0.015', absPctCoef: 2.09, absP: '3.89e-54', note: '프로모션 기간 UPH -0.231, 결근율 +2.09%p 연관' },
      { label: '평균 근속 +1개월', uphCoef: 0.34305, uphP: '6.52e-168', absPctCoef: 0.00, absP: '—', note: '근속 +1개월당 UPH +0.343 연관 (결근율 모형 제외)' },
      { label: '눈 (vs 맑음)', uphCoef: -0.0894, uphP: '0.642', absPctCoef: 3.20, absP: '3.15e-42', note: 'UPH 비유의, 결근율 +3.20%p 상승 연관' },
      { label: '한파 (vs 맑음)', uphCoef: -0.0518, uphP: '0.684', absPctCoef: 3.04, absP: '4.12e-88', note: 'UPH 비유의, 결근율 +3.04%p 상승 연관' },
      { label: '명절 성수기 (0→1)', uphCoef: -0.24054, uphP: '0.136', absPctCoef: 0.08, absP: '0.731', note: '타 변수 통제 시 두 모형 모두 비유의(p>0.1)' }
    ],
    // 정확한 시뮬레이터용 계수 (표 5-1 + 표 6-1 + 표 15-2 교차 검증 일치)
    modelParams: {
      uphIntercept: 36.0151,
      uphTenure: 0.34305,
      uphTempRatio: -5.79806,
      uphWeather: { '맑음': 0, '흐림': 0.03, '비': -0.08, '폭염': -3.91453, '한파': -0.0518, '눈': -0.0894 },
      uphPromo: -0.23075,
      uphHoliday: -0.24054,
      absTempRatio: 0.0236,
      absWeather: { '맑음': 0, '흐림': 0.0002, '비': 0.0010, '폭염': 0.0311, '한파': 0.0304, '눈': 0.0320 },
      absPromo: 0.0209,
      absHoliday: 0.0008
    }
  },

  // 6. 5개 FC 기준 프로파일 (표 6-1, 표 15-2 교차 검증)
  centers: {
    'FC_광주': {
      name: 'FC_광주', short: '광주', tenure: 13.51, tempRatio: 0.3717,
      baseUph: 38.49, baseAbs: 0.0592, heatUph: 34.58, heatAbs: 0.0903,
      uphCenterOffset: -0.0046, defaultOrderNormal: 40762, defaultOrderPromo: 52014
    },
    'FC_대구': {
      name: 'FC_대구', short: '대구', tenure: 13.37, tempRatio: 0.3714,
      baseUph: 38.32, baseAbs: 0.0600, heatUph: 34.40, heatAbs: 0.0912,
      uphCenterOffset: -0.1283, defaultOrderNormal: 57571, defaultOrderPromo: 74458
    },
    'FC_부천': {
      name: 'FC_부천', short: '부천', tenure: 13.44, tempRatio: 0.3713,
      baseUph: 38.37, baseAbs: 0.0593, heatUph: 34.46, heatAbs: 0.0904,
      uphCenterOffset: -0.1029, defaultOrderNormal: 47549, defaultOrderPromo: 60176
    },
    'FC_이천': {
      name: 'FC_이천', short: '이천', tenure: 13.37, tempRatio: 0.3772,
      baseUph: 38.28, baseAbs: 0.0610, heatUph: 34.37, heatAbs: 0.0921,
      uphCenterOffset: -0.1346, defaultOrderNormal: 84774, defaultOrderPromo: 111335
    },
    'FC_천안': {
      name: 'FC_천안', short: '천안', tenure: 13.26, tempRatio: 0.3755,
      baseUph: 38.21, baseAbs: 0.0598, heatUph: 34.30, heatAbs: 0.0910,
      uphCenterOffset: -0.1767, defaultOrderNormal: 67706, defaultOrderPromo: 89537
    }
  },

  // 7. 제약 조건 & A/B 정책 비교 (표 7-1 & 그림 7-1)
  policyChart: [
    { label: 'A안 가중평균≥99%', planWorkers: 217.7, costEok: 116.72, shortfallDays: 82, hours: 8.000, B: null },
    { label: 'B안 가중평균≥99%', planWorkers: 206.2, costEok: 116.69, shortfallDays: 79, hours: 8.462, B: null },
    { label: 'A안 전원≥99%', planWorkers: 254.1, costEok: 136.26, shortfallDays: 0, hours: 8.000, B: 1.226302, costExact: 13626489355, proxySla: 99.996 },
    { label: 'B안(권고) 전원≥99%', planWorkers: 240.4, costEok: 136.06, shortfallDays: 0, hours: 8.462, B: 1.224769, costExact: 13605513092, proxySla: 99.995 }
  ],
  policySensitivity: { label: '[민감도] B안 (배수 1.226302 고정)', B: 1.226302, hours: 8.462, planWorkers: 240.8, deltaWorkersPct: -5.26, totalHours: 862356, costExact: 13623265758, costDeltaPct: -0.024, shortfallDays: 0, proxySla: 99.995 },

  // 8. 프로모션 주간 센터별 평균 (표 8-1 & 그림 8-1)
  promoCenterSummary: [
    { center: 'FC_광주', days: 7, existing: 144.7, recommended: 212.1, added: 67.4, predUph: 38.28, predAbs: 8.01, estCost: 172694452 },
    { center: 'FC_대구', days: 7, existing: 213.4, recommended: 314.9, added: 101.4, predUph: 36.96, predAbs: 8.99, estCost: 253300836 },
    { center: 'FC_부천', days: 7, existing: 161.7, recommended: 254.4, added: 92.7, predUph: 37.59, predAbs: 8.46, estCost: 205870151 },
    { center: 'FC_이천', days: 7, existing: 299.6, recommended: 463.7, added: 164.1, predUph: 36.93, predAbs: 9.09, estCost: 372637825 },
    { center: 'FC_천안', days: 7, existing: 251.4, recommended: 363.0, added: 111.6, predUph: 37.42, predAbs: 8.53, estCost: 293851338 }
  ],
  promoTotalSummary: { center: '전체 합계/평균', days: 35, existing: 214.2, recommended: 321.6, added: 107.5, predUph: 37.44, predAbs: 8.62, estCost: 1298354603 },

  // 9. 실제 관측 vs B안 모형 대리지표 (표 9-1 & 그림 9-1)
  proxyVsActual: [
    { period: '전체 Test (n=455 FC-일)', actualSla: 98.46, proxySla: 99.9950, proxySlaShort: 99.99, actualBacklog: 288342, proxyBacklog: 1337, actualCost: 11313709326, actualCostEok: 113.14, estCost: 13605513092, estCostEok: 136.06, costDiffPct: 20.26 },
    { period: '프로모션 주간 (n=35 FC-일)', actualSla: 88.46, proxySla: 99.9800, proxySlaShort: 99.98, actualBacklog: 242544, proxyBacklog: 542, actualCost: 1088001523, actualCostEok: 10.88, estCost: 1298354603, estCostEok: 12.98, costDiffPct: 19.33 }
  ],

  // 10. 프로모션 주간 35 FC-일 상세 계획표 (표 15-2 전수)
  promo35: [
    // 광주 (7)
    { date: '06-22', center: 'FC_광주', weather: '맑음', actualOrder: 72069, predOrder: 62631, existing: 196, rec: 254, added: 58, predUph: 38.26, predAbs: 8.00, actualSla: 84.9, proxySla: 99.25, costMan: 2954 },
    { date: '06-23', center: 'FC_광주', weather: '맑음', actualOrder: 49539, predOrder: 57221, existing: 132, rec: 232, added: 100, predUph: 38.26, predAbs: 8.00, actualSla: 82.0, proxySla: 100.00, costMan: 2698 },
    { date: '06-24', center: 'FC_광주', weather: '흐림', actualOrder: 49233, predOrder: 52795, existing: 145, rec: 214, added: 69, predUph: 38.29, predAbs: 8.02, actualSla: 99.6, proxySla: 100.00, costMan: 2488 },
    { date: '06-25', center: 'FC_광주', weather: '맑음', actualOrder: 52065, predOrder: 51938, existing: 142, rec: 210, added: 68, predUph: 38.26, predAbs: 8.00, actualSla: 100.0, proxySla: 100.00, costMan: 2442 },
    { date: '06-26', center: 'FC_광주', weather: '흐림', actualOrder: 55013, predOrder: 53991, existing: 150, rec: 218, added: 68, predUph: 38.29, predAbs: 8.02, actualSla: 93.5, proxySla: 100.00, costMan: 2535 },
    { date: '06-27', center: 'FC_광주', weather: '흐림', actualOrder: 43624, predOrder: 45547, existing: 113, rec: 184, added: 71, predUph: 38.29, predAbs: 8.02, actualSla: 84.5, proxySla: 100.00, costMan: 2140 },
    { date: '06-28', center: 'FC_광주', weather: '흐림', actualOrder: 42552, predOrder: 42677, existing: 135, rec: 173, added: 38, predUph: 38.29, predAbs: 8.02, actualSla: 99.5, proxySla: 100.00, costMan: 2012 },
    // 대구 (7)
    { date: '06-22', center: 'FC_대구', weather: '폭염', actualOrder: 90903, predOrder: 88556, existing: 265, rec: 415, added: 150, predUph: 34.17, predAbs: 11.20, actualSla: 80.0, proxySla: 100.00, costMan: 4659 },
    { date: '06-23', center: 'FC_대구', weather: '맑음', actualOrder: 79723, predOrder: 80907, existing: 239, rec: 329, added: 90, predUph: 38.09, predAbs: 8.09, actualSla: 87.8, proxySla: 100.00, costMan: 3823 },
    { date: '06-24', center: 'FC_대구', weather: '맑음', actualOrder: 84804, predOrder: 74647, existing: 248, rec: 304, added: 56, predUph: 38.09, predAbs: 8.09, actualSla: 86.0, proxySla: 100.00, costMan: 3532 },
    { date: '06-25', center: 'FC_대구', weather: '맑음', actualOrder: 76252, predOrder: 73436, existing: 218, rec: 299, added: 81, predUph: 38.09, predAbs: 8.09, actualSla: 100.0, proxySla: 100.00, costMan: 3474 },
    { date: '06-26', center: 'FC_대구', weather: '비', actualOrder: 74166, predOrder: 76340, existing: 208, rec: 312, added: 104, predUph: 38.01, predAbs: 8.19, actualSla: 90.3, proxySla: 100.00, costMan: 3621 },
    { date: '06-27', center: 'FC_대구', weather: '맑음', actualOrder: 54439, predOrder: 64400, existing: 159, rec: 262, added: 103, predUph: 38.09, predAbs: 8.09, actualSla: 86.3, proxySla: 100.00, costMan: 3044 },
    { date: '06-28', center: 'FC_대구', weather: '폭염', actualOrder: 60917, predOrder: 60342, existing: 157, rec: 283, added: 126, predUph: 34.17, predAbs: 11.20, actualSla: 80.0, proxySla: 100.00, costMan: 3177 },
    // 부천 (7)
    { date: '06-22', center: 'FC_부천', weather: '맑음', actualOrder: 73268, predOrder: 73158, existing: 200, rec: 297, added: 97, predUph: 38.14, predAbs: 8.01, actualSla: 87.8, proxySla: 100.00, costMan: 3454 },
    { date: '06-23', center: 'FC_부천', weather: '폭염', actualOrder: 65980, predOrder: 66839, existing: 172, rec: 313, added: 141, predUph: 34.23, predAbs: 11.13, actualSla: 80.0, proxySla: 100.00, costMan: 3517 },
    { date: '06-24', center: 'FC_부천', weather: '흐림', actualOrder: 56019, predOrder: 61668, existing: 161, rec: 250, added: 89, predUph: 38.17, predAbs: 8.03, actualSla: 97.1, proxySla: 100.00, costMan: 2907 },
    { date: '06-25', center: 'FC_부천', weather: '맑음', actualOrder: 55049, predOrder: 60667, existing: 134, rec: 246, added: 112, predUph: 38.14, predAbs: 8.01, actualSla: 87.2, proxySla: 100.00, costMan: 2861 },
    { date: '06-26', center: 'FC_부천', weather: '맑음', actualOrder: 60646, predOrder: 63066, existing: 161, rec: 256, added: 95, predUph: 38.14, predAbs: 8.01, actualSla: 87.6, proxySla: 100.00, costMan: 2977 },
    { date: '06-27', center: 'FC_부천', weather: '맑음', actualOrder: 60080, predOrder: 53202, existing: 159, rec: 216, added: 57, predUph: 38.14, predAbs: 8.01, actualSla: 95.7, proxySla: 100.00, costMan: 2512 },
    { date: '06-28', center: 'FC_부천', weather: '맑음', actualOrder: 50187, predOrder: 49850, existing: 145, rec: 203, added: 58, predUph: 38.14, predAbs: 8.01, actualSla: 100.0, proxySla: 100.00, costMan: 2361 },
    // 이천 (7)
    { date: '06-22', center: 'FC_이천', weather: '폭염', actualOrder: 140632, predOrder: 130292, existing: 369, rec: 612, added: 243, predUph: 34.14, predAbs: 11.30, actualSla: 80.0, proxySla: 100.00, costMan: 6863 },
    { date: '06-23', center: 'FC_이천', weather: '맑음', actualOrder: 117664, predOrder: 119038, existing: 307, rec: 485, added: 178, predUph: 38.05, predAbs: 8.19, actualSla: 80.0, proxySla: 100.00, costMan: 5629 },
    { date: '06-24', center: 'FC_이천', weather: '흐림', actualOrder: 121485, predOrder: 109829, existing: 331, rec: 447, added: 116, predUph: 38.08, predAbs: 8.20, actualSla: 80.0, proxySla: 100.00, costMan: 5187 },
    { date: '06-25', center: 'FC_이천', weather: '맑음', actualOrder: 97633, predOrder: 108046, existing: 244, rec: 440, added: 196, predUph: 38.05, predAbs: 8.19, actualSla: 80.0, proxySla: 100.00, costMan: 5107 },
    { date: '06-26', center: 'FC_이천', weather: '비', actualOrder: 109459, predOrder: 112319, existing: 317, rec: 459, added: 142, predUph: 37.98, predAbs: 8.29, actualSla: 100.0, proxySla: 100.00, costMan: 5322 },
    { date: '06-27', center: 'FC_이천', weather: '흐림', actualOrder: 107021, predOrder: 94751, existing: 284, rec: 386, added: 102, predUph: 38.08, predAbs: 8.20, actualSla: 82.0, proxySla: 100.00, costMan: 4480 },
    { date: '06-28', center: 'FC_이천', weather: '폭염', actualOrder: 85450, predOrder: 88780, existing: 245, rec: 417, added: 172, predUph: 34.14, predAbs: 11.30, actualSla: 88.2, proxySla: 100.00, costMan: 4676 },
    // 천안 (7)
    { date: '06-22', center: 'FC_천안', weather: '흐림', actualOrder: 106149, predOrder: 104322, existing: 298, rec: 425, added: 127, predUph: 38.01, predAbs: 8.08, actualSla: 84.3, proxySla: 100.00, costMan: 4938 },
    { date: '06-23', center: 'FC_천안', weather: '맑음', actualOrder: 91096, predOrder: 95311, existing: 261, rec: 389, added: 128, predUph: 37.98, predAbs: 8.07, actualSla: 99.7, proxySla: 100.00, costMan: 4521 },
    { date: '06-24', center: 'FC_천안', weather: '맑음', actualOrder: 85164, predOrder: 87937, existing: 240, rec: 359, added: 119, predUph: 37.98, predAbs: 8.07, actualSla: 100.0, proxySla: 100.00, costMan: 4172 },
    { date: '06-25', center: 'FC_천안', weather: '비', actualOrder: 92088, predOrder: 86510, existing: 271, rec: 354, added: 83, predUph: 37.91, predAbs: 8.17, actualSla: 91.3, proxySla: 100.00, costMan: 4110 },
    { date: '06-26', center: 'FC_천안', weather: '맑음', actualOrder: 96043, predOrder: 89931, existing: 254, rec: 367, added: 113, predUph: 37.98, predAbs: 8.07, actualSla: 90.8, proxySla: 100.00, costMan: 4265 },
    { date: '06-27', center: 'FC_천안', weather: '폭염', actualOrder: 81647, predOrder: 75865, existing: 225, rec: 357, added: 132, predUph: 34.07, predAbs: 11.18, actualSla: 80.0, proxySla: 100.00, costMan: 4009 },
    { date: '06-28', center: 'FC_천안', weather: '맑음', actualOrder: 74571, predOrder: 71084, existing: 211, rec: 290, added: 79, predUph: 37.98, predAbs: 8.07, actualSla: 100.0, proxySla: 100.00, costMan: 3370 }
  ],

  // 11. 파일럿 계측 로그 9영역 (표 10-1)
  pilotLogs: [
    { area: '① 수요·계획 로그', detail: '사전 계획물량(forecast_order_units), 실제 주문물량(order_units), 시간대별 주문 유입·마감(Cut-off) 분포' },
    { area: '② 인력·근태 로그', detail: '기존 계획인원, 재산출 권고인원(required_plan_workers), 실제 출근(actual_workers), 결근·지각·조퇴, 단기근로자 비중' },
    { area: '③ 공정별 생산성', detail: '입고·피킹·패킹·출고 공정별 및 시간대별 실제 처리량과 실제 units_per_hour' },
    { area: '④ 근무·잔업·비용', detail: '계획 근무시간(H), 실제 근무시간, 잔업 인시(overtime_hours_per_worker), 정규/단기 구분 실제 지급 인건비' },
    { area: '⑤ 서비스·백로그', detail: '실제 당일 출고율(sla_rate_pct), 이월 미처리 물량(backlog_units), 지연 사유 코드' },
    { area: '⑥ 기상 예보·실황', detail: '계획 확정 시점의 기상청 예보(발표시각 포함: 기온·강수·적설·특보)와 당일 실제 관측 날씨' },
    { area: '⑦ 통근·셔틀 로그', detail: '통근 셔틀버스 출발·도착 지연 시간, 탑승률, 주요 거점 교통 정체 여부' },
    { area: '⑧ 설비·도크 병목', detail: '소터(Sorter)·컨베이어 가동률 및 정지 시간, 포장라인 병목, 출고 도크·상차 차량 대기 시간' },
    { area: '⑨ 물량 난이도', detail: '주문라인(Order Line) 수, SKU 다양성, 대형·중량물·파손주의 상품 비중' }
  ],

  // 12. 6대 한계 (제11장)
  limitations: [
    { title: '1) 사후 백테스트 및 완전 블라인드 한계', desc: 'Test 구간(2026년 4~6월)은 이미 관측된 과거 기간이며 이전 분석 초안에서도 성능이 노출된 바 있으므로 완전한 블라인드 미래 검증이 아니다. 2026년 7월 이후 신규 실시간 데이터에 대한 전향적 검증이 필요하다.' },
    { title: '2) 사후 실제 날씨 입력 한계', desc: 'Test 백테스트의 UPH·결근율 예측에는 사후 관측된 실제 날씨가 사용되었다. 실제 운영 시점에는 계획 확정 시점의 기상예보만을 사용해야 하므로 예보 오차에 따른 민감도 검증이 추가로 요구된다.' },
    { title: '3) 처리능력 대리 SLA의 구조적 한계', desc: 'capacity_SLA_proxy_pct는 일별 총인력과 평균 UPH 기반의 용량 지표로서, 시간대별 주문 집중, 공정 간 병목, 전일 이월 백로그, 설비 고장, 도크 상차 지연을 반영하지 못하므로 실제 sla_rate_pct를 대체할 수 없다.' },
    { title: '4) 회귀식 기반 추정 인건비의 범위 한계', desc: '비용 OLS는 원자료의 총 인건비 패턴을 근사한 식이며, 정규직과 단기근로자의 임금 단가 차이, 야간·휴일 가산수당, 채용·교육 고정비, 셔틀·식대·설비 운영비를 포함하지 않는다.' },
    { title: '5) B안 평시 8.5시간 편성의 노무 검토 필요성', desc: '모형 비용식에서 8시간 초과 0.5시간은 잔업으로 계산되나, 실제 현장 적용을 위해서는 교대조 운영, 법정 휴게시간 부여, 근로기준법상 연장근로 한도 및 작업자 피로도·이직률 영향을 별도로 검증해야 한다.' },
    { title: '6) 결근율 모형 진단 경고 및 심화 최적화 미수행 명시', desc: '결근율 OLS는 잔차 정규성(JB p=2.50e-9)과 등분산성(BP p=0.00342) 진단 경고가 존재한다. 또한 선택 심화 과제인 PuLP 기반 센터 간 인력 재배치 및 정규·단기 인력 믹스 선형계획 최적화(LP)는 실제 solver를 실행하지 않았으므로 수행한 것처럼 간주하지 않으며, 후속 과제로 제안한다.' }
  ],

  // 13. 제출 전 수치 검수표 & 혼동 방지 기준 (표 12-1, 표 12-2)
  qaChecks: [
    { area: '원자료 규모·기간', item: '원자료 행·열 수 및 관측 일수', val: '2,730행 × 17열 (5개 FC × 546일, 2025-01-01~2026-06-30)', status: 'PASS' },
    { area: '데이터 무결성', item: '중복 (date, center) 키 및 전체 컬럼 결측치', val: '중복 키 0건, 전 컬럼 결측치(NaN) 0건, 요일 100% 일치', status: 'PASS' },
    { area: '인원 정합성', item: '계획인원 = 출근인원 + 결근인원 항등식', val: 'planned_workers = actual_workers + absent_workers (2,730행 100% 성립)', status: 'PASS' },
    { area: '시계열 분할', item: 'Train / Test 날짜 기준 엄격 분리 (누수 방지)', val: 'Train 2,275행(~2026-03-31) / Test 455행(2026-04-01~06-30)', status: 'PASS' },
    { area: '예측 모형 성능', item: 'Fourier Log-OLS(k=1) Train 3-Fold OOF MAPE', val: 'OOF MAPE 5.75% (MAE 3,642 units, n=450 FC-일)', status: 'PASS' },
    { area: '제약 조건 검증', item: '전체 Test(455건) 모든 FC-일 대리 SLA ≥ 99%', val: 'B안(배수 1.224769) 및 A안(배수 1.226302) 모두 미달 0건', status: 'PASS' },
    { area: '프로모션 주간', item: '2026-06-22~28 (35 FC-일) 99% 제약 및 증원', val: '사후 배수 1.137543, 미달 0건, 평균 321.6명(+107.5명)', status: 'PASS' },
    { area: '비용·실적 분리', item: '실제 인건비 vs 회귀식 추정 인건비 구분 표기', val: '실제 11,313,709,326원 / B안 추정 13,605,513,092원(+20.26%)', status: 'PASS' }
  ],

  confusionRules: [
    { target: '요청 물량', vars: '실제 order_units / 예측 forecast_order_units', rule: '실제 관측 물량과 Fourier 예측 물량을 동일 열에 합치지 않음' },
    { target: '계획 인원', vars: '원자료 planned_workers / 산출 required_plan_workers', rule: '기존 경험 기반 계획인원과 공식 재산출 권고인원을 명확히 구분' },
    { target: '출근·결근 인원', vars: 'actual_workers / absent_workers / 파생 absent_rate', rule: '계획인원과 실제 출근인원을 구분하고 absent_rate가 파생변수임을 명시' },
    { target: '단기 근로자', vars: '원자료 temp_workers / 파생 temp_ratio', rule: '단기 인원 수(명)와 출근자 대비 비중(0~1)을 혼용하지 않음' },
    { target: '백로그(미처리)', vars: '실제 backlog_units / 모형 backlog_proxy_units', rule: '관측 백로그(288,342개)와 용량 기반 추정 백로그(1,337개) 구분' },
    { target: '당일 출고율(SLA)', vars: '실제 sla_rate_pct / 대리 capacity_SLA_proxy_pct', rule: '실제 관측 SLA(88.46%)와 처리능력 대리지표(99.98%)를 전후 효과로 오독 금지' },
    { target: '일 인건비', vars: '실제 labor_cost_krw / 추정 estimated_labor_cost_krw', rule: '실제 지급액 합계와 회귀식 기반 추정 인건비를 분리 표기' },
    { target: '근무시간(H)', vars: 'A안 H_A (8.0h) / B안 H_B (평시 8.5h, 성수기 8.0h)', rule: 'B안 평시 8.5시간은 모형상 0.5시간 잔업이 포함되므로 잔업 해소로 표현 금지' }
  ]
};
