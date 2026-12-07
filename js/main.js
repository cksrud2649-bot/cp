/* 메인 UI 컨트롤러: ScrollSpy, KPI 카운트업, 리빌 애니메이션, 프로모션 35건 필터 테이블, 상세 탭 */
document.addEventListener('DOMContentLoaded', () => {
  const D = window.FC_DATA;

  // 1. Mobile Nav Toggle
  const navToggle = document.getElementById('mobileNavToggle');
  const navTabs = document.getElementById('navTabs');
  if (navToggle && navTabs) {
    navToggle.addEventListener('click', () => navTabs.classList.toggle('open'));
    navTabs.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => navTabs.classList.remove('open'))
    );
  }

  // 2. ScrollSpy (5개 보고서 섹션) + 모션 브리핑 / 보고서ebook 독립 뷰 전환
  const reportSections = [...document.querySelectorAll('#reportView > section[id]')];
  const links = [...document.querySelectorAll('.nav-tab[href^="#"]')];

  function updateScrollSpy() {
    if (document.body.classList.contains('motion-view')) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#motion'));
      return;
    }
    if (document.body.classList.contains('ebook-view')) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#ebook'));
      return;
    }
    const pos = window.scrollY + 120;
    let currentId = reportSections[0]?.id || 'overview';
    for (const sec of reportSections) {
      if (sec.offsetTop <= pos) currentId = sec.id;
    }
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${currentId}`));
  }

  function showMotionView() {
    document.body.classList.remove('ebook-view');
    document.body.classList.add('motion-view');
    document.querySelectorAll('#motion .reveal').forEach(el => el.classList.add('visible'));
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateScrollSpy();
    setTimeout(() => {
      if (window.motionEmbedControl) window.motionEmbedControl.fit();
    }, 60);
  }

  function showEbookView() {
    if (document.body.classList.contains('motion-view') && window.motionEmbedControl) {
      window.motionEmbedControl.pause();
    }
    document.body.classList.remove('motion-view');
    document.body.classList.add('ebook-view');
    document.querySelectorAll('#ebook .reveal').forEach(el => el.classList.add('visible'));
    const ebookFrame = document.getElementById('ebookInlineFrame');
    if (ebookFrame && !ebookFrame.getAttribute('src')) {
      ebookFrame.setAttribute('src', ebookFrame.dataset.src || 'ebook.html');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateScrollSpy();
  }

  function showReportView(targetId) {
    const wasSpecialView =
      document.body.classList.contains('motion-view') ||
      document.body.classList.contains('ebook-view');
    if (document.body.classList.contains('motion-view') && window.motionEmbedControl) {
      window.motionEmbedControl.pause();
    }
    document.body.classList.remove('motion-view', 'ebook-view');
    requestAnimationFrame(() => {
      if (!targetId || targetId === '#overview') {
        window.scrollTo({ top: 0, behavior: wasSpecialView ? 'auto' : 'smooth' });
      } else {
        const el = document.querySelector(targetId);
        if (el) el.scrollIntoView({ behavior: wasSpecialView ? 'auto' : 'smooth' });
      }
      updateScrollSpy();
    });
  }

  document.querySelectorAll('a[href="#motion"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      showMotionView();
    });
  });

  document.querySelectorAll('a[href="#ebook"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      showEbookView();
    });
  });

  const ebookBackBtn = document.getElementById('ebookBackBtn');
  if (ebookBackBtn) {
    ebookBackBtn.addEventListener('click', () => showReportView('#overview'));
  }

  document.querySelectorAll('.nav-tab[href^="#"]:not([href="#motion"]):not([href="#ebook"]), .brand[href="#overview"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      if (document.body.classList.contains('motion-view') || document.body.classList.contains('ebook-view')) {
        e.preventDefault();
        showReportView(anchor.getAttribute('href'));
      }
    });
  });

  window.addEventListener('scroll', updateScrollSpy, { passive: true });
  if (window.location.hash === '#motion') {
    showMotionView();
  } else if (window.location.hash === '#ebook') {
    showEbookView();
  } else {
    updateScrollSpy();
  }

  // 3. IntersectionObserver Reveal + KPI Count-Up
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const dec = Number(el.dataset.dec || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const dur = 1100;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent =
        prefix +
        val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) +
        suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('[data-count]').forEach((el) => {
          if (!el.dataset.animated) {
            el.dataset.animated = '1';
            countUp(el);
          }
        });
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  document.querySelectorAll('.hero [data-count]').forEach((el) => {
    el.dataset.animated = '1';
    countUp(el);
  });

  // 4. 프로모션 주간 35 FC-일 상세 테이블 & 센터/폭염 필터
  const promoBody = document.getElementById('promo35Body');
  const promoSummaryBar = document.getElementById('promoFilterSummary');
  let activeCenter = 'ALL';
  let heatOnly = false;

  function renderPromo35() {
    if (!promoBody || !D) return;
    const rows = D.promo35.filter((r) => {
      if (activeCenter !== 'ALL' && r.center !== activeCenter) return false;
      if (heatOnly && r.weather !== '폭염') return false;
      return true;
    });

    promoBody.innerHTML = rows
      .map((r) => {
        const isHeat = r.weather === '폭염';
        const weatherBadge = isHeat
          ? `<span class="tag tag-red">폭염</span>`
          : r.weather === '비'
          ? `<span class="tag tag-blue">비</span>`
          : `<span class="tag tag-navy">${r.weather}</span>`;
        const slaColor = r.actualSla <= 82 ? 'style="color:var(--red);font-weight:700;"' : '';
        return `<tr class="${isHeat ? 'row-heat' : ''}">
          <td class="mono">2026-${r.date}</td>
          <td><strong>${r.center}</strong></td>
          <td>${weatherBadge}</td>
          <td class="num">${r.actualOrder.toLocaleString()}</td>
          <td class="num">${r.predOrder.toLocaleString()}</td>
          <td class="num">${r.existing}</td>
          <td class="num"><strong>${r.rec}</strong></td>
          <td class="num" style="color:var(--blue);font-weight:700;">+${r.added}</td>
          <td class="num">${r.predUph.toFixed(2)}</td>
          <td class="num">${r.predAbs.toFixed(2)}%</td>
          <td class="num" ${slaColor}>${r.actualSla.toFixed(1)}%</td>
          <td class="num" style="color:#047857;font-weight:700;">${r.proxySla.toFixed(2)}%</td>
          <td class="num">${r.costMan.toLocaleString()}만</td>
        </tr>`;
      })
      .join('');

    if (promoSummaryBar && rows.length > 0) {
      const avgEx = rows.reduce((s, r) => s + r.existing, 0) / rows.length;
      const avgRec = rows.reduce((s, r) => s + r.rec, 0) / rows.length;
      const avgAdd = rows.reduce((s, r) => s + r.added, 0) / rows.length;
      const sumCost = rows.reduce((s, r) => s + r.costMan, 0);
      const heatCnt = rows.filter((r) => r.weather === '폭염').length;
      promoSummaryBar.innerHTML = `표시 행수: <strong>${rows.length}건</strong> (폭염 ${heatCnt}건) · 평균 기존 <strong>${avgEx.toFixed(1)}명</strong> → B안 권고 <strong>${avgRec.toFixed(1)}명</strong> (<span style="color:var(--blue);font-weight:700;">+${avgAdd.toFixed(1)}명</span>) · 추정 인건비 합계 <strong>${sumCost.toLocaleString()}만 원</strong>`;
    } else if (promoSummaryBar) {
      promoSummaryBar.textContent = '조건에 해당하는 행이 없습니다.';
    }
  }

  document.querySelectorAll('[data-promo-center]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCenter = btn.dataset.promoCenter;
      document.querySelectorAll('[data-promo-center]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderPromo35();
    });
  });

  const heatBtn = document.getElementById('toggleHeatOnly');
  if (heatBtn) {
    heatBtn.addEventListener('click', () => {
      heatOnly = !heatOnly;
      heatBtn.classList.toggle('active', heatOnly);
      renderPromo35();
    });
  }
  renderPromo35();

  // 5. 실행·한계 섹션 탭 전환
  const tabBtns = document.querySelectorAll('[data-gov-tab]');
  const tabPanels = document.querySelectorAll('[data-gov-panel]');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.govTab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanels.forEach((p) => {
        p.style.display = p.dataset.govPanel === key ? 'block' : 'none';
      });
    });
  });

  // 6. Initialize Charts, Simulator, Motion Embed, Site BGM
  if (window.initFCCharts) window.initFCCharts();
  if (window.initFCSimulator) window.initFCSimulator();
  if (window.initMotionEmbed) window.initMotionEmbed();
  if (window.initSiteBGM) window.initSiteBGM();
});
