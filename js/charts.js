/* Chart.js 기반 8대 핵심 인터랙티브 시각화 모듈 */
window.initFCCharts = function initFCCharts() {
  if (typeof Chart === 'undefined' || !window.FC_DATA) return;
  const D = window.FC_DATA;

  Chart.defaults.font.family = "'Pretendard Variable', 'Pretendard', 'Noto Sans KR', sans-serif";
  Chart.defaults.color = '#475569';
  Chart.defaults.datasets.bar.borderRadius = 3;
  Chart.defaults.datasets.bar.maxBarThickness = 44;
  Chart.defaults.scale.grid.color = 'rgba(226, 232, 240, 0.75)';
  Chart.defaults.scale.border = { display: false };
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.boxWidth = 10;
  Chart.defaults.plugins.legend.labels.boxHeight = 10;
  Chart.defaults.plugins.legend.labels.padding = 16;
  Chart.defaults.plugins.legend.labels.font = { size: 12, weight: '600' };
  Chart.defaults.plugins.tooltip.backgroundColor = '#0F172A';
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;

  const BLUE = '#0073E6';
  const NAVY = '#0F172A';
  const RED = '#E52528';
  const GREEN = '#10B981';
  const AMBER = '#F59E0B';
  const SLATE = '#94A3B8';

  // 1. 요일별 평균 출고 물량 · 파생 결근율 · 물량가중 실제 SLA
  const ctx1 = document.getElementById('chartWeekday');
  if (ctx1) {
    new Chart(ctx1, {
      data: {
        labels: D.weekday.labels,
        datasets: [
          {
            type: 'bar',
            label: '평균 출고 물량 (units)',
            data: D.weekday.orderUnits,
            backgroundColor: D.weekday.labels.map((_, i) => i === 0 ? RED : 'rgba(0, 115, 230, 0.78)'),
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: '파생 결근율 (%)',
            data: D.weekday.absentRate,
            borderColor: AMBER,
            backgroundColor: AMBER,
            borderWidth: 2.5,
            pointRadius: D.weekday.labels.map((_, i) => i === 0 ? 6 : 4),
            tension: 0.25,
            yAxisID: 'y1'
          },
          {
            type: 'line',
            label: '물량가중 실제 SLA (%)',
            data: D.weekday.weightedSla,
            borderColor: GREEN,
            backgroundColor: GREEN,
            borderWidth: 2.5,
            borderDash: [4, 4],
            pointRadius: D.weekday.labels.map((_, i) => i === 0 ? 6 : 4),
            tension: 0.25,
            yAxisID: 'y2'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', title: { display: true, text: '출고 물량 (units)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 5, max: 10, title: { display: true, text: '결근율 (%)' }, grid: { drawOnChartArea: false } },
          y2: { position: 'right', min: 95, max: 100, display: false }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const i = items[0].dataIndex;
                return i === 0 ? ['※ 월요일: 주중 최고 물량(71,671) + 최고 결근율(8.52%)로 최저 SLA(97.09%)'] : [];
              }
            }
          }
        }
      }
    });
  }

  // 2. 이벤트 조합 4종 물량 배수 vs 계획인원 증가율 & SLA
  const ctx2 = document.getElementById('chartEvent');
  if (ctx2) {
    new Chart(ctx2, {
      data: {
        labels: D.events.map(e => `${e.short} (n=${e.n})`),
        datasets: [
          {
            type: 'bar',
            label: '물량 증가율 (평시=0%)',
            data: D.events.map(e => Number(((e.mult - 1) * 100).toFixed(1))),
            backgroundColor: D.events.map((_, i) => i === 3 ? RED : 'rgba(255, 107, 0, 0.82)'),
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: '계획인원 증감률 (%)',
            data: D.events.map(e => e.planDelta),
            backgroundColor: 'rgba(0, 115, 230, 0.82)',
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: '실제 단순평균 SLA (%)',
            data: D.events.map(e => e.simpleSla),
            borderColor: NAVY,
            backgroundColor: NAVY,
            borderWidth: 2.5,
            pointRadius: 5,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', title: { display: true, text: '평시 대비 증가율 (%)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 75, max: 102, title: { display: true, text: '실제 SLA (%)' }, grid: { drawOnChartArea: false } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const ev = D.events[items[0].dataIndex];
                return [`물량 배수: ${ev.mult.toFixed(2)}배 (${ev.orderUnits.toLocaleString()} units)`, `물량가중 SLA: ${ev.weightedSla.toFixed(2)}% | 결근율: ${ev.absentRate.toFixed(2)}%`];
              }
            }
          }
        }
      }
    });
  }

  // 3. 날씨 6범주별 결근율 및 물량가중 실제 SLA
  const ctx3 = document.getElementById('chartWeather');
  if (ctx3) {
    new Chart(ctx3, {
      data: {
        labels: D.weather.map(w => `${w.label} (n=${w.n})`),
        datasets: [
          {
            type: 'bar',
            label: '평균 파생 결근율 (%)',
            data: D.weather.map(w => w.absentRate),
            backgroundColor: D.weather.map(w => w.label === '폭염' ? RED : (['한파', '눈'].includes(w.label) ? AMBER : 'rgba(100, 116, 139, 0.65)')),
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: '물량가중 실제 SLA (%)',
            data: D.weather.map(w => w.weightedSla),
            borderColor: BLUE,
            backgroundColor: BLUE,
            borderWidth: 2.8,
            pointRadius: 5,
            tension: 0.2,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', min: 0, max: 12, title: { display: true, text: '파생 결근율 (%)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 93, max: 100, title: { display: true, text: '물량가중 SLA (%)' }, grid: { drawOnChartArea: false } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const w = D.weather[items[0].dataIndex];
                return [`단순평균 SLA: ${w.simpleSla.toFixed(2)}% | 평균 물량: ${w.orderUnits.toLocaleString()} units`];
              }
            }
          }
        }
      }
    });
  }

  // 4. 물량 예측 모델 3종 Train 3-Fold OOF 오차 비교
  const ctx4 = document.getElementById('chartModels');
  if (ctx4) {
    const activeModels = D.forecastModels.filter(m => m.oofMape !== null);
    new Chart(ctx4, {
      data: {
        labels: activeModels.map(m => m.name),
        datasets: [
          {
            type: 'bar',
            label: 'Train OOF MAPE (%)',
            data: activeModels.map(m => m.oofMape),
            backgroundColor: activeModels.map(m => m.adopted ? BLUE : SLATE),
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: 'Train OOF MAE (units)',
            data: activeModels.map(m => m.oofMae),
            backgroundColor: activeModels.map(m => m.adopted ? 'rgba(16, 185, 129, 0.85)' : 'rgba(148, 163, 184, 0.45)'),
            borderRadius: 3,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', min: 0, max: 9, title: { display: true, text: 'OOF MAPE (%)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 0, max: 6000, title: { display: true, text: 'OOF MAE (units)' }, grid: { drawOnChartArea: false } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const m = activeModels[items[0].dataIndex];
                return [`OOF RMSE: ${m.oofRmse.toLocaleString()} units | Test 참고 MAPE: ${m.testMape}%`, `상태: ${m.status}`];
              }
            }
          }
        }
      }
    });
  }

  // 5. UPH 및 파생 결근율 OLS 조건부 연관성 계수 비교
  const ctx5 = document.getElementById('chartOls');
  if (ctx5) {
    const terms = D.ols.terms.slice(0, 6);
    new Chart(ctx5, {
      type: 'bar',
      data: {
        labels: terms.map(t => t.label),
        datasets: [
          {
            label: 'UPH 변화 (units/인·시)',
            data: terms.map(t => t.uphCoef),
            backgroundColor: terms.map(t => t.uphCoef < 0 ? RED : GREEN),
            borderRadius: 3
          },
          {
            label: '결근율 변화 (%p)',
            data: terms.map(t => t.absPctCoef),
            backgroundColor: AMBER,
            borderRadius: 3
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { title: { display: true, text: '조건부 회귀계수 크기 (인과효과 아님)' }, grid: { color: '#E2E8F0' } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const t = terms[items[0].dataIndex];
                return [`UPH p값: ${t.uphP} | 결근율 p값: ${t.absP}`, t.note];
              }
            }
          }
        }
      }
    });
  }

  // 6. 제약 조건 및 A/B 정책별 인원·추정 인건비·미달 건수 비교
  const ctx6 = document.getElementById('chartPolicy');
  if (ctx6) {
    new Chart(ctx6, {
      data: {
        labels: D.policyChart.map(p => p.label),
        datasets: [
          {
            type: 'bar',
            label: '평균 계획인원 (명)',
            data: D.policyChart.map(p => p.planWorkers),
            backgroundColor: D.policyChart.map((_, i) => i === 3 ? GREEN : (i === 2 ? BLUE : SLATE)),
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: '회귀식 추정 인건비 (억 원)',
            data: D.policyChart.map(p => p.costEok),
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            borderRadius: 3,
            yAxisID: 'y1'
          },
          {
            type: 'line',
            label: '99% 미달 FC-일 (건)',
            data: D.policyChart.map(p => p.shortfallDays),
            borderColor: RED,
            backgroundColor: RED,
            borderWidth: 2.8,
            pointRadius: 6,
            yAxisID: 'y2'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', min: 150, max: 280, title: { display: true, text: '평균 계획인원 (명)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 90, max: 150, title: { display: true, text: '추정 인건비 (억 원)' }, grid: { drawOnChartArea: false } },
          y2: { position: 'right', min: -5, max: 100, display: false }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const p = D.policyChart[items[0].dataIndex];
                const extra = [`근무시간 평균: ${p.hours.toFixed(3)}h | 미달 건수: ${p.shortfallDays}건`];
                if (p.B) extra.push(`사후 안전배수 B=${p.B} | 가중 대리 SLA: ${p.proxySla}%`);
                return extra;
              }
            }
          }
        }
      }
    });
  }

  // 7. 프로모션 주간(2026-06-22~28) 5개 센터별 기존 vs B안 권고 인원 비교
  const ctx7 = document.getElementById('chartPromoCenters');
  if (ctx7) {
    new Chart(ctx7, {
      type: 'bar',
      data: {
        labels: D.promoCenterSummary.map(c => c.center),
        datasets: [
          {
            label: '기존 평균 계획인원 (명)',
            data: D.promoCenterSummary.map(c => c.existing),
            backgroundColor: SLATE,
            borderRadius: 3
          },
          {
            label: 'B안 권고 평균 계획인원 (명)',
            data: D.promoCenterSummary.map(c => c.recommended),
            backgroundColor: D.promoCenterSummary.map(c => c.center === 'FC_이천' ? '#FF6B00' : BLUE),
            borderRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: '일평균 계획인원 (명)' }, grid: { color: '#E2E8F0' } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const c = D.promoCenterSummary[items[0].dataIndex];
                return [
                  `평균 증원: +${c.added.toFixed(1)}명 (전체 평균 +107.5명)`,
                  `평균 예측 UPH: ${c.predUph} | 결근율: ${c.predAbs}%`,
                  `7일간 추정 인건비: ${c.estCost.toLocaleString()}원`
                ];
              }
            }
          }
        }
      }
    });
  }

  // 8. 원자료 실제 관측 vs B안 모형 대리지표 분리 비교
  const ctx8 = document.getElementById('chartProxyActual');
  if (ctx8) {
    new Chart(ctx8, {
      data: {
        labels: D.proxyVsActual.map(p => p.period),
        datasets: [
          {
            type: 'bar',
            label: '원자료 실제 관측 인건비 (억 원)',
            data: D.proxyVsActual.map(p => p.actualCostEok),
            backgroundColor: NAVY,
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'bar',
            label: 'B안 모형 회귀식 추정 인건비 (억 원)',
            data: D.proxyVsActual.map(p => p.estCostEok),
            backgroundColor: '#FF6B00',
            borderRadius: 3,
            yAxisID: 'y'
          },
          {
            type: 'line',
            label: '관측 실제 물량가중 SLA (%)',
            data: D.proxyVsActual.map(p => p.actualSla),
            borderColor: RED,
            backgroundColor: RED,
            borderWidth: 2.5,
            pointRadius: 5,
            yAxisID: 'y1'
          },
          {
            type: 'line',
            label: '모형 처리능력 SLA 대리값 (%)',
            data: D.proxyVsActual.map(p => p.proxySlaShort),
            borderColor: GREEN,
            backgroundColor: GREEN,
            borderWidth: 2.5,
            borderDash: [5, 4],
            pointRadius: 5,
            yAxisID: 'y1'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          y: { position: 'left', beginAtZero: true, max: 155, title: { display: true, text: '인건비 합계 (억 원)' }, grid: { color: '#E2E8F0' } },
          y1: { position: 'right', min: 82, max: 102, title: { display: true, text: 'SLA 지표 (% — 정의 상이)' }, grid: { drawOnChartArea: false } }
        },
        plugins: {
          tooltip: {
            callbacks: {
              afterBody: (items) => {
                const p = D.proxyVsActual[items[0].dataIndex];
                return [
                  `실제 백로그: ${p.actualBacklog.toLocaleString()}개 vs 모형 백로그 대리: ${p.proxyBacklog.toLocaleString()}개`,
                  `추정 인건비 차이: +${p.costDiffPct}% (※ SLA 지표 정의가 달라 직접 차감 비교 금지)`
                ];
              }
            }
          }
        }
      }
    });
  }
};
