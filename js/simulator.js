/* 실시간 필요인원·인건비 산정 인터랙티브 시뮬레이터 */
window.initFCSimulator = function initFCSimulator() {
  const D = window.FC_DATA;
  if (!D) return;

  const elCenter = document.getElementById('simCenter');
  const elOrderRange = document.getElementById('simOrderRange');
  const elOrderInput = document.getElementById('simOrderInput');
  const elWeather = document.getElementById('simWeather');
  const elEvent = document.getElementById('simEvent');
  const elPolicy = document.getElementById('simPolicy');
  const elSafetyRange = document.getElementById('simSafetyRange');
  const elSafetyInput = document.getElementById('simSafetyInput');

  if (!elCenter || !elOrderInput) return;

  function applyCenterDefaultOrder(usePromo) {
    const c = D.centers[elCenter.value];
    if (!c) return;
    const val = usePromo ? c.defaultOrderPromo : c.defaultOrderNormal;
    elOrderRange.value = val;
    elOrderInput.value = val;
  }

  function update() {
    const c = D.centers[elCenter.value];
    const Q = Math.max(10000, Math.min(250000, Number(elOrderInput.value) || c.defaultOrderNormal));
    const weather = elWeather.value;
    const ev = elEvent.value;
    const promo = ev === 'promo' || ev === 'both' ? 1 : 0;
    const holiday = ev === 'holiday' || ev === 'both' ? 1 : 0;
    const isPeak = promo === 1 || holiday === 1;

    let H = 8.0;
    if (elPolicy.value === 'B_auto') {
      H = isPeak ? 8.0 : 8.5;
    } else if (elPolicy.value === 'B_normal') {
      H = 8.5;
    } else {
      H = 8.0;
    }

    const B = Math.max(1.0, Math.min(1.5, Number(elSafetyInput.value) || 1.224769));
    const mp = D.ols.modelParams;

    const uphHat = Math.max(
      20,
      c.baseUph + (mp.uphWeather[weather] || 0) + promo * mp.uphPromo + holiday * mp.uphHoliday
    );
    const absHat = Math.min(
      0.35,
      Math.max(0.01, c.baseAbs + (mp.absWeather[weather] || 0) + promo * mp.absPromo + holiday * mp.absHoliday)
    );

    const N = Math.ceil((Q * B) / (uphHat * H * (1 - absHat)));
    const expectedActualExact = N * (1 - absHat);
    const expectedActualRound = Math.round(expectedActualExact);
    const otHours = Math.max(0, H - 8.0);
    const baseWage = D.ols.wageDaily * expectedActualExact;
    const otWage = D.ols.wageOtHourly * (expectedActualExact * otHours);
    const estCost = baseWage + otWage;
    const naivePlan = Math.ceil(Q / (38.0 * 8.0));
    const deltaNaive = N - naivePlan;

    // Update UI text
    document.getElementById('simCenterMeta').textContent =
      `Train 평균 근속 ${c.tenure.toFixed(2)}개월 · 단기비중 ${(c.tempRatio * 100).toFixed(2)}%`;

    document.getElementById('fmQ').textContent = Q.toLocaleString();
    document.getElementById('fmB').textContent = B.toFixed(6);
    document.getElementById('fmUph').textContent = uphHat.toFixed(2);
    document.getElementById('fmH').textContent = H.toFixed(1);
    document.getElementById('fmAbs').textContent = (1 - absHat).toFixed(4);
    document.getElementById('fmRes').textContent = `${N.toLocaleString()}명`;

    document.getElementById('outWorkers').textContent = `${N.toLocaleString()} 명`;
    document.getElementById('outWorkersSub').textContent =
      `고정 UPH 38 단순계획(${naivePlan}명) 대비 ${deltaNaive >= 0 ? '+' : ''}${deltaNaive}명`;

    document.getElementById('outActual').textContent = `${expectedActualRound.toLocaleString()} 명`;
    document.getElementById('outActualSub').textContent =
      `이론 출근 ${expectedActualExact.toFixed(1)}명 (결근 ${(N - expectedActualExact).toFixed(1)}명 보정)`;

    document.getElementById('outUph').textContent = `${uphHat.toFixed(2)}`;
    document.getElementById('outUphSub').textContent = `날씨(${weather})·이벤트 반영`;

    document.getElementById('outAbs').textContent = `${(absHat * 100).toFixed(2)}%`;
    document.getElementById('outAbsSub').textContent = `출근율 ${((1 - absHat) * 100).toFixed(2)}%`;

    document.getElementById('outHours').textContent = `${H.toFixed(1)} h`;
    document.getElementById('outHoursSub').textContent =
      otHours > 0 ? `기본 8.0h + 잔업 ${otHours.toFixed(1)}h (B안 평시)` : '기본 8.0h (잔업 0.0h)';

    document.getElementById('outCost').textContent = `${Math.round(estCost).toLocaleString()} 원`;
    document.getElementById('outCostSub').textContent =
      `기본급 ${(baseWage / 10000).toFixed(0)}만 + 잔업 ${(otWage / 10000).toFixed(0)}만`;
  }

  elCenter.addEventListener('change', () => {
    const isPeak = elEvent.value === 'promo' || elEvent.value === 'both';
    applyCenterDefaultOrder(isPeak);
    update();
  });

  elOrderRange.addEventListener('input', () => {
    elOrderInput.value = elOrderRange.value;
    update();
  });

  elOrderInput.addEventListener('input', () => {
    elOrderRange.value = Math.max(20000, Math.min(200000, Number(elOrderInput.value) || 60000));
    update();
  });

  elSafetyRange.addEventListener('input', () => {
    elSafetyInput.value = Number(elSafetyRange.value).toFixed(6);
    document.querySelectorAll('[data-b-preset]').forEach(b => b.classList.remove('active'));
    update();
  });

  elSafetyInput.addEventListener('input', () => {
    elSafetyRange.value = Math.max(1.0, Math.min(1.3, Number(elSafetyInput.value) || 1.224769));
    document.querySelectorAll('[data-b-preset]').forEach(b => b.classList.remove('active'));
    update();
  });

  [elWeather, elEvent, elPolicy].forEach(el => el.addEventListener('change', update));

  document.querySelectorAll('[data-b-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const bVal = Number(btn.dataset.bPreset);
      elSafetyInput.value = bVal.toFixed(6);
      elSafetyRange.value = bVal;
      document.querySelectorAll('[data-b-preset]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      update();
    });
  });

  document.querySelectorAll('[data-sim-scenario]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.simScenario;
      if (mode === 'normal') {
        elCenter.value = 'FC_이천';
        elWeather.value = '맑음';
        elEvent.value = 'none';
        elPolicy.value = 'B_auto';
        elSafetyInput.value = '1.224769';
        elSafetyRange.value = '1.224769';
        applyCenterDefaultOrder(false);
      } else if (mode === 'promo') {
        elCenter.value = 'FC_이천';
        elWeather.value = '맑음';
        elEvent.value = 'promo';
        elPolicy.value = 'B_auto';
        elSafetyInput.value = '1.137543';
        elSafetyRange.value = '1.137543';
        applyCenterDefaultOrder(true);
      } else if (mode === 'heatwave') {
        elCenter.value = 'FC_이천';
        elWeather.value = '폭염';
        elEvent.value = 'promo';
        elPolicy.value = 'B_auto';
        elSafetyInput.value = '1.137543';
        elSafetyRange.value = '1.137543';
        elOrderInput.value = '130292';
        elOrderRange.value = '130292';
      }
      update();
    });
  });

  update();
};
