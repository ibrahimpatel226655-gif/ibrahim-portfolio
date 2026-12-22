/* ============================================================
   IBRAHIM — DATA ANALYST PORTFOLIO
   Interactive Data Mesh, Analytics Charts, Filters & Modal
   ============================================================ */

(() => {
  'use strict';

  const EMAIL_ADDRESS = 'ibrahimpatel226655@gmail.com';
  const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_ADDRESS}`;
  const GITHUB_USERNAME = 'ibrahimpatel226655-gif';
  const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;

  /* ----------------------------------------------------------
     1. CASE STUDY DATA FOR PROJECTS & MODAL
     ---------------------------------------------------------- */
  const CASE_STUDIES = {
    retailpulse: {
      eyebrow: 'PROJECT 01 // E-COMMERCE ANALYTICS',
      title: 'RetailPulse — Customer Churn & RFM Retention Engine',
      summary:
        'Analyzed 480,000+ multi-category retail orders to engineer Recency, Frequency, and Monetary (RFM) customer cohorts and predict 90-day churn probability. The insights isolated high-LTV accounts showing early drop-off velocity, enabling targeted retention triggers.',
      findings: [
        'Top 18% "Champion" cohort generated 54% of recurring quarterly margin.',
        'Customers with >42 days since second purchase showed a 3.1x jump in churn likelihood.',
        'Automated Power BI churn watchlist reduced projected quarterly attrition by 18.4%.'
      ],
      kpis: [
        { val: '480K+', lbl: 'Orders Processed' },
        { val: '0.89', lbl: 'Model ROC-AUC' },
        { val: '-18.4%', lbl: 'Churn Risk Reduction' }
      ],
      stack: ['Python', 'Pandas', 'PostgreSQL', 'Scikit-Learn', 'Power BI'],
      code: `WITH rfm AS (
  SELECT customer_id,
         CURRENT_DATE - MAX(order_date) AS recency_days,
         COUNT(DISTINCT order_id) AS frequency,
         SUM(net_amount) AS monetary
  FROM analytics.orders
  GROUP BY customer_id
)
SELECT *,
       NTILE(4) OVER (ORDER BY recency_days DESC) AS r_score,
       NTILE(4) OVER (ORDER BY monetary ASC) AS m_score
FROM rfm;`
    },
    finsight: {
      eyebrow: 'PROJECT 02 // FINTECH RISK ANALYTICS',
      title: 'FinSight — Transaction Anomaly & Credit Risk Monitor',
      summary:
        'Designed a hybrid SQL feature-engineering layer and Isolation Forest anomaly detector across 1.2M simulated ledger events to flag velocity spikes, geo-mismatch bursts, and high-risk credit exposure while cutting false-positive noise.',
      findings: [
        'Rolling 15-minute velocity Z-scores surfaced 94.2% of synthetic fraud bursts.',
        'Stratified risk thresholds cut analyst false-positive triage volume by 31%.',
        'Interactive Tableau audit board enabled 1-click drill-down by merchant category.'
      ],
      kpis: [
        { val: '94.2%', lbl: 'Alert Precision' },
        { val: '-31%', lbl: 'False Positives' },
        { val: '1.2M', lbl: 'Ledger Events' }
      ],
      stack: ['PostgreSQL', 'Window Functions', 'Python', 'Isolation Forest', 'Tableau'],
      code: `SELECT txn_id, account_id, amount,
       AVG(amount) OVER w AS rolling_avg,
       (amount - AVG(amount) OVER w) /
       NULLIF(STDDEV(amount) OVER w, 0) AS z_score
FROM ledger.transactions
WINDOW w AS (
  PARTITION BY account_id
  ORDER BY event_ts
  RANGE BETWEEN INTERVAL '15 minutes' PRECEDING AND CURRENT ROW
);`
    },
    supplyflow: {
      eyebrow: 'PROJECT 03 // SUPPLY CHAIN & TIME SERIES',
      title: 'SupplyFlow — Demand Forecasting & Safety Stock Pipeline',
      summary:
        'Built an automated seasonal ARIMA demand forecasting pipeline across 180+ warehouse SKUs, aligning dynamic safety-stock buffers with supplier lead-time variance to curb both stockouts and excess holding costs.',
      findings: [
        'Achieved 6.8% Mean Absolute Percentage Error (MAPE) across top-velocity SKUs.',
        'Dynamic reorder points cut stockout incidents by 27% during peak seasonal windows.',
        'Automated PostgreSQL + Excel Solver reconciliation saved 9 hours of weekly manual planning.'
      ],
      kpis: [
        { val: '6.8%', lbl: 'Forecast MAPE' },
        { val: '-27%', lbl: 'Stockout Events' },
        { val: '180+', lbl: 'SKUs Modeled' }
      ],
      stack: ['Python', 'Statsmodels (ARIMA)', 'PostgreSQL', 'Excel Solver', 'ETL'],
      code: `from statsmodels.tsa.statespace.sarimax import SARIMAX

model = SARIMAX(
    sku_series,
    order=(1, 1, 1),
    seasonal_order=(1, 1, 0, 12)
).fit(disp=False)

forecast = model.get_forecast(steps=8)
ci = forecast.conf_int(alpha=0.05)`
    },
    medimetrics: {
      eyebrow: 'PROJECT 04 // HEALTHCARE OPERATIONAL BI',
      title: 'MediMetrics — Hospital Operations & Wait-Time BI Suite',
      summary:
        'Audited 95,000+ outpatient visit logs to identify triage queue bottlenecks, shift-handover lag, and diagnostic room under-utilization, delivering a clean DAX-powered Power BI operations suite.',
      findings: [
        'Pinpointed 11:00–14:00 triage handover overlap causing 41% of extended wait times.',
        'Staggered intake scheduling modeled a 22-minute average reduction in patient wait.',
        'Improved cross-ward bed-turnover visibility, lifting utilization by 14%.'
      ],
      kpis: [
        { val: '-22m', lbl: 'Avg Wait Reduction' },
        { val: '95K+', lbl: 'Visit Logs' },
        { val: '+14%', lbl: 'Bed Utilization' }
      ],
      stack: ['Power BI', 'DAX', 'Power Query', 'SQL', 'Exploratory EDA'],
      code: `Avg Triage Wait (Min) =
AVERAGEX(
    FILTER(Visits, Visits[Status] = "Completed"),
    DATEDIFF(Visits[ArrivalTime], Visits[TriageStart], MINUTE)
)

Wait Variance vs Target =
[Avg Triage Wait (Min)] - 18`
    }
  };

  /* ----------------------------------------------------------
     2. AMBIENT DIM DATA MESH CANVAS
     ---------------------------------------------------------- */
  function initAmbientMesh() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(58, Math.max(24, Math.floor((width * height) / 26000)));
      nodes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.6 + 1.0,
        hue: Math.random() > 0.35 ? '76, 154, 146' : '118, 129, 179'
      }));
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          const dxm = mouse.x - n.x;
          const dym = mouse.y - n.y;
          const distM = Math.hypot(dxm, dym);
          if (distM < 170 && distM > 1) {
            n.x -= (dxm / distM) * 0.22;
            n.y -= (dym / distM) * 0.22;
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, 0.48)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * 0.16;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(118, 146, 165, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        requestAnimationFrame(drawFrame);
      }
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    resize();
    drawFrame();
  }

  /* ----------------------------------------------------------
     3. HERO TELEMETRY SPARKLINE & ROLE TICKER
     ---------------------------------------------------------- */
  function initHeroSparkline() {
    const canvas = document.getElementById('hero-sparkline');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const points = [22, 26, 24, 31, 29, 36, 34, 41, 39, 44, 42, 48, 45, 52, 49, 56, 54, 60];
    let phase = 0;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const dynamic = points.map((v, idx) =>
        prefersReduced ? v : v + Math.sin(phase + idx * 0.55) * 3.5
      );
      const min = 15;
      const max = 66;

      ctx.beginPath();
      dynamic.forEach((val, i) => {
        const x = (i / (dynamic.length - 1)) * (w - 8) + 4;
        const y = h - 6 - ((val - min) / (max - min)) * (h - 14);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });

      ctx.strokeStyle = '#5bb3a9';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle area fill
      ctx.lineTo(w - 4, h);
      ctx.lineTo(4, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(76, 154, 146, 0.24)');
      grad.addColorStop(1, 'rgba(76, 154, 146, 0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      if (!prefersReduced) {
        phase += 0.04;
        requestAnimationFrame(render);
      }
    }

    render();
  }

  function initRoleTicker() {
    const target = document.getElementById('role-ticker-text');
    if (!target) return;
    const roles = [
      'Data Analyst',
      'B.Sc. CS Graduate (9.09 CGPA)',
      'SQL & Python Pipeline Builder',
      'Power BI & Decision Storyteller'
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = false;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    function tick() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        target.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 48);
      } else {
        charIdx--;
        target.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 26);
      }
    }

    setTimeout(() => {
      deleting = true;
      tick();
    }, 2000);
  }

  /* ----------------------------------------------------------
     4. HERO CONSOLE TABS
     ---------------------------------------------------------- */
  function initConsoleTabs() {
    const tabs = document.querySelectorAll('[data-console-tab]');
    const panels = document.querySelectorAll('[data-console-panel]');
    const filename = document.querySelector('.console-filename');
    const names = {
      sql: 'ibrahim_telemetry.sql',
      kpi: 'academic_kpi.json',
      py: 'cohort_eda.py'
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.consoleTab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          const show = p.dataset.consolePanel === key;
          p.hidden = !show;
          p.classList.toggle('is-active', show);
        });
        if (filename && names[key]) filename.textContent = names[key];
      });
    });
  }

  /* ----------------------------------------------------------
     5. CUSTOM DATA ANALYTICS CANVAS CHARTS (ZERO CDN)
     ---------------------------------------------------------- */
  function drawGrid(ctx, pad, w, h, rows = 4) {
    ctx.strokeStyle = 'rgba(141, 153, 174, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= rows; i++) {
      const y = pad.top + ((h - pad.top - pad.bottom) * i) / rows;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }
  }

  function renderProjectChart(canvas, key) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const pad = { top: 26, right: 20, bottom: 32, left: 42 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, pad, w, h, 4);

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#6c7990';

    if (key === 'retailpulse') {
      // Multi-cohort retention curves
      const months = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'];
      const champions = [100, 91, 86, 82, 79, 77, 75, 74];
      const atRisk = [100, 74, 58, 44, 35, 29, 24, 21];

      const plotLine = (data, color, fillAlpha) => {
        ctx.beginPath();
        data.forEach((v, i) => {
          const x = pad.left + (i / (data.length - 1)) * cw;
          const y = pad.top + (1 - v / 100) * ch;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.lineTo(pad.left + cw, pad.top + ch);
        ctx.lineTo(pad.left, pad.top + ch);
        ctx.closePath();
        ctx.fillStyle = fillAlpha;
        ctx.fill();

        data.forEach((v, i) => {
          const x = pad.left + (i / (data.length - 1)) * cw;
          const y = pad.top + (1 - v / 100) * ch;
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });
      };

      plotLine(champions, '#5bb3a9', 'rgba(76, 154, 146, 0.14)');
      plotLine(atRisk, '#c4955a', 'rgba(196, 149, 90, 0.10)');

      months.forEach((m, i) => {
        const x = pad.left + (i / (months.length - 1)) * cw;
        ctx.fillStyle = '#6c7990';
        ctx.fillText(m, x - 8, h - 10);
      });
      ctx.fillStyle = '#9dd9d2';
      ctx.fillText('● Champions (74% M8)', pad.left, 16);
      ctx.fillStyle = '#dfb67f';
      ctx.fillText('● At-Risk Cohort (21% M8)', pad.left + 165, 16);
    } else if (key === 'finsight') {
      // Velocity line + highlighted anomaly spikes
      const vals = [18, 22, 19, 24, 21, 78, 25, 23, 20, 86, 28, 22, 19, 64, 24];
      const anomalies = new Set([5, 9, 13]);

      ctx.beginPath();
      vals.forEach((v, i) => {
        const x = pad.left + (i / (vals.length - 1)) * cw;
        const y = pad.top + (1 - v / 100) * ch;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#7681b3';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Threshold dashed line
      const ty = pad.top + (1 - 55 / 100) * ch;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(201, 107, 107, 0.55)';
      ctx.beginPath();
      ctx.moveTo(pad.left, ty);
      ctx.lineTo(pad.left + cw, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      vals.forEach((v, i) => {
        const x = pad.left + (i / (vals.length - 1)) * cw;
        const y = pad.top + (1 - v / 100) * ch;
        const isSpike = anomalies.has(i);
        ctx.beginPath();
        ctx.arc(x, y, isSpike ? 5.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isSpike ? '#d6836b' : '#8fd3cb';
        ctx.fill();
        if (isSpike) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(214, 131, 107, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      ctx.fillStyle = '#dfb67f';
      ctx.fillText('● Z-Score Anomaly Spike (>3.0σ)', pad.left, 16);
      ctx.fillStyle = '#6c7990';
      ctx.fillText('15-Min Rolling Window Intervals', pad.left, h - 10);
    } else if (key === 'supplyflow') {
      // Actual vs Forecast + confidence band
      const labels = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'];
      const actual = [42, 47, 45, 53, 58, 55, 64, null, null, null];
      const forecast = [40, 45, 46, 51, 56, 57, 63, 68, 72, 75];

      // Confidence band for forecast tail
      ctx.beginPath();
      forecast.forEach((v, i) => {
        const x = pad.left + (i / (forecast.length - 1)) * cw;
        const y = pad.top + (1 - (v + 7) / 100) * ch;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      for (let i = forecast.length - 1; i >= 0; i--) {
        const x = pad.left + (i / (forecast.length - 1)) * cw;
        const y = pad.top + (1 - (forecast[i] - 7) / 100) * ch;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(118, 129, 179, 0.14)';
      ctx.fill();

      // Forecast dashed line
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      forecast.forEach((v, i) => {
        const x = pad.left + (i / (forecast.length - 1)) * cw;
        const y = pad.top + (1 - v / 100) * ch;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#9aa6db';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.setLineDash([]);

      // Actual solid line
      ctx.beginPath();
      actual.forEach((v, i) => {
        if (v === null) return;
        const x = pad.left + (i / (actual.length - 1)) * cw;
        const y = pad.top + (1 - v / 100) * ch;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#5bb3a9';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      labels.forEach((lbl, i) => {
        const x = pad.left + (i / (labels.length - 1)) * cw;
        ctx.fillStyle = '#6c7990';
        ctx.fillText(lbl, x - 8, h - 10);
      });

      ctx.fillStyle = '#9dd9d2';
      ctx.fillText('— Actual Demand', pad.left, 16);
      ctx.fillStyle = '#a3aee0';
      ctx.fillText('-- SARIMA Forecast (95% CI)', pad.left + 135, 16);
    } else if (key === 'medimetrics') {
      // Grouped bar chart: Before vs After scheduling optimization
      const depts = ['Triage', 'Cardio', 'Ortho', 'Labs', 'Radiology'];
      const before = [48, 42, 39, 34, 44];
      const after = [24, 26, 25, 20, 27];
      const groupW = cw / depts.length;
      const barW = Math.min(22, groupW * 0.28);

      depts.forEach((dept, i) => {
        const gx = pad.left + i * groupW + groupW * 0.2;
        const h1 = (before[i] / 60) * ch;
        const h2 = (after[i] / 60) * ch;

        ctx.fillStyle = 'rgba(141, 153, 174, 0.35)';
        ctx.fillRect(gx, pad.top + ch - h1, barW, h1);

        ctx.fillStyle = '#4c9a92';
        ctx.fillRect(gx + barW + 5, pad.top + ch - h2, barW, h2);

        ctx.fillStyle = '#6c7990';
        ctx.fillText(dept, gx - 2, h - 10);
      });

      ctx.fillStyle = '#8d99ae';
      ctx.fillText('■ Baseline Wait (min)', pad.left, 16);
      ctx.fillStyle = '#9dd9d2';
      ctx.fillText('■ Optimized Schedule', pad.left + 165, 16);
    }
  }

  function initProjectCharts() {
    document.querySelectorAll('.project-chart').forEach((canvas) => {
      renderProjectChart(canvas, canvas.dataset.chart);
    });
  }

  /* ----------------------------------------------------------
     6. SKILLS & PROJECTS FILTERS
     ---------------------------------------------------------- */
  function initFilters() {
    // Skills filter
    const skillTabs = document.querySelectorAll('[data-skill-filter]');
    const skillCards = document.querySelectorAll('[data-skill-cat]');

    skillTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.skillFilter;
        skillTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        skillCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.skillCat === filter;
          card.hidden = !match;
          if (match) card.classList.add('is-visible');
        });
      });
    });

    // Projects filter
    const projTabs = document.querySelectorAll('[data-project-filter]');
    const projCards = document.querySelectorAll('[data-project-cat]');

    projTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.projectFilter;
        projTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        projCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.projectCat === filter;
          card.hidden = !match;
          if (match) card.classList.add('is-visible');
        });
      });
    });
  }

  /* ----------------------------------------------------------
     7. CASE STUDY MODAL
     ---------------------------------------------------------- */
  function initModal() {
    const backdrop = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');
    const eyebrow = document.getElementById('modal-eyebrow');
    const title = document.getElementById('modal-title');
    const summary = document.getElementById('modal-summary');
    const findings = document.getElementById('modal-findings');
    const kpis = document.getElementById('modal-kpis');
    const stack = document.getElementById('modal-stack');
    const code = document.getElementById('modal-code');
    const chart = document.getElementById('modal-chart');

    if (!backdrop) return;
    let lastTrigger = null;

    function openModal(id, triggerEl) {
      const data = CASE_STUDIES[id];
      if (!data) return;
      lastTrigger = triggerEl || document.activeElement;

      eyebrow.textContent = data.eyebrow;
      title.textContent = data.title;
      summary.textContent = data.summary;
      code.textContent = data.code;

      findings.innerHTML = '';
      data.findings.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        findings.appendChild(li);
      });

      kpis.innerHTML = '';
      data.kpis.forEach((k) => {
        const box = document.createElement('div');
        box.className = 'p-kpi';
        box.innerHTML = `<span class="p-kpi-val">${k.val}</span><span class="p-kpi-lbl">${k.lbl}</span>`;
        kpis.appendChild(box);
      });

      stack.innerHTML = '';
      data.stack.forEach((tech) => {
        const span = document.createElement('span');
        span.textContent = tech;
        stack.appendChild(span);
      });

      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      renderProjectChart(chart, id);
      closeBtn.focus();
    }

    function closeModal() {
      backdrop.hidden = true;
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-open-modal]').forEach((el) => {
      el.addEventListener('click', () => openModal(el.dataset.openModal, el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(el.dataset.openModal, el);
        }
      });
    });

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !backdrop.hidden) closeModal();
    });
  }

  /* ----------------------------------------------------------
     8. NAVIGATION, SCROLL SPY, PROGRESS & REVEAL
     ---------------------------------------------------------- */
  function initNavigationAndScroll() {
    const progress = document.getElementById('scroll-progress');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = ['about', 'education', 'skills', 'projects', 'workflow', 'contact']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const menuToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    const backToTop = document.getElementById('back-to-top');

    function setMenuOpen(open) {
      if (!menuToggle || !mobileDrawer) return;
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    }

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!isOpen);
      });
    }

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progress && docHeight > 0) {
        progress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }

      let currentId = '';
      for (const sec of sections) {
        const top = sec.offsetTop - 150;
        if (scrollTop >= top) currentId = sec.id;
      }

      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.dataset.section === currentId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // IntersectionObserver reveal
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ----------------------------------------------------------
     9. CARD CURSOR SPOTLIGHT EFFECT
     ---------------------------------------------------------- */
  function attachCardSpotlight(card) {
    if (!card || card.dataset.spotlightBound === 'true') return;
    card.dataset.spotlightBound = 'true';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }, { passive: true });
  }

  function initCardSpotlights() {
    document.querySelectorAll('.glass-card').forEach(attachCardSpotlight);
  }

  /* ----------------------------------------------------------
     9B. LIVE GITHUB PROFILE & REPOSITORIES SYNC
     ---------------------------------------------------------- */
  function safeExternalUrl(rawUrl, fallbackUrl = GITHUB_URL) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch {
      // Fallback below
    }
    return fallbackUrl;
  }

  function formatShortDate(isoString) {
    if (!isoString) return 'Recently';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return 'Recently';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(dt);
  }

  function createGitHubRepoCard(repo) {
    const card = document.createElement('article');
    card.className = 'github-repo-card glass-card';

    const top = document.createElement('div');
    top.className = 'github-repo-top';

    const nameEl = document.createElement('h3');
    nameEl.className = 'github-repo-name';
    nameEl.textContent = repo.name || 'repository';

    const visEl = document.createElement('span');
    visEl.className = 'github-repo-vis';
    visEl.textContent = repo.fork ? 'Fork' : (repo.visibility || 'Public');

    top.appendChild(nameEl);
    top.appendChild(visEl);

    const descEl = document.createElement('p');
    descEl.className = 'github-repo-desc';
    descEl.textContent = repo.description || 'Repository hosted on GitHub — open to inspect code, queries, and documentation.';

    const metaEl = document.createElement('div');
    metaEl.className = 'github-repo-meta';

    if (repo.language) {
      const langTag = document.createElement('span');
      langTag.className = 'github-lang-tag';
      const dot = document.createElement('span');
      dot.className = 'github-lang-dot';
      dot.setAttribute('aria-hidden', 'true');
      const langText = document.createElement('span');
      langText.textContent = repo.language;
      langTag.appendChild(dot);
      langTag.appendChild(langText);
      metaEl.appendChild(langTag);
    }

    const starsEl = document.createElement('span');
    starsEl.textContent = `★ ${repo.stargazers_count ?? 0}`;
    metaEl.appendChild(starsEl);

    const forksEl = document.createElement('span');
    forksEl.textContent = `⑂ ${repo.forks_count ?? 0}`;
    metaEl.appendChild(forksEl);

    const actions = document.createElement('div');
    actions.className = 'github-repo-actions';

    const updatedEl = document.createElement('span');
    updatedEl.className = 'github-repo-updated';
    updatedEl.textContent = `Updated ${formatShortDate(repo.pushed_at || repo.updated_at)}`;

    const linkEl = document.createElement('a');
    linkEl.className = 'btn btn-ghost btn-sm';
    linkEl.href = safeExternalUrl(repo.html_url, `${GITHUB_URL}?tab=repositories`);
    linkEl.target = '_blank';
    linkEl.rel = 'noopener noreferrer';
    linkEl.textContent = 'View Repo ↗';

    actions.appendChild(updatedEl);
    actions.appendChild(linkEl);

    card.appendChild(top);
    card.appendChild(descEl);
    card.appendChild(metaEl);
    card.appendChild(actions);

    attachCardSpotlight(card);
    return card;
  }

  function renderGitHubNotice(gridEl, message, includeRetry, onRetry) {
    gridEl.innerHTML = '';
    const notice = document.createElement('article');
    notice.className = 'github-empty-card glass-card';

    const msgP = document.createElement('p');
    msgP.textContent = message;

    const actionWrap = document.createElement('div');
    actionWrap.className = 'github-controls';

    if (includeRetry && typeof onRetry === 'function') {
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn btn-ghost btn-sm';
      retryBtn.textContent = 'Retry Sync';
      retryBtn.addEventListener('click', onRetry);
      actionWrap.appendChild(retryBtn);
    }

    const openLink = document.createElement('a');
    openLink.className = 'btn btn-primary btn-sm';
    openLink.href = `${GITHUB_URL}?tab=repositories`;
    openLink.target = '_blank';
    openLink.rel = 'noopener noreferrer';
    openLink.textContent = 'Open GitHub Profile ↗';
    actionWrap.appendChild(openLink);

    notice.appendChild(msgP);
    notice.appendChild(actionWrap);
    attachCardSpotlight(notice);
    gridEl.appendChild(notice);
  }

  function initGitHubSync() {
    const statusEl = document.getElementById('github-sync-status');
    const refreshBtn = document.getElementById('github-refresh-btn');
    const avatarWrap = document.getElementById('github-avatar-wrap');
    const nameEl = document.getElementById('github-profile-name');
    const handleEl = document.getElementById('github-profile-handle');
    const bioEl = document.getElementById('github-profile-bio');
    const reposStatEl = document.getElementById('github-stat-repos');
    const followersStatEl = document.getElementById('github-stat-followers');
    const followingStatEl = document.getElementById('github-stat-following');
    const reposGrid = document.getElementById('github-repos-grid');
    const socialHandleEl = document.getElementById('social-github-handle');

    if (!reposGrid) return;

    async function syncGitHub() {
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.textContent = '● Syncing GitHub...';
      }
      if (refreshBtn) refreshBtn.disabled = true;

      try {
        const headers = { Accept: 'application/vnd.github+json' };
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, { headers }),
          fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=6`, { headers })
        ]);

        if (!userRes.ok) {
          throw new Error(`GitHub API returned ${userRes.status}`);
        }

        const user = await userRes.json();
        const repos = reposRes.ok ? await reposRes.json() : [];

        if (nameEl) nameEl.textContent = user.name || user.login || 'Ibrahim Patel';
        if (handleEl) handleEl.textContent = `@${user.login || GITHUB_USERNAME}`;
        if (bioEl && user.bio) bioEl.textContent = user.bio;

        if (reposStatEl) reposStatEl.textContent = String(user.public_repos ?? 0);
        if (followersStatEl) followersStatEl.textContent = String(user.followers ?? 0);
        if (followingStatEl) followingStatEl.textContent = String(user.following ?? 0);

        if (avatarWrap && user.avatar_url) {
          const img = document.createElement('img');
          img.src = safeExternalUrl(user.avatar_url, '');
          img.alt = `${user.login || GITHUB_USERNAME} GitHub avatar`;
          if (img.src) {
            avatarWrap.innerHTML = '';
            avatarWrap.appendChild(img);
          }
        }

        if (socialHandleEl) {
          const count = Number(user.public_repos ?? 0);
          socialHandleEl.textContent = count > 0
            ? `@${GITHUB_USERNAME} • ${count} repos ↗`
            : `@${GITHUB_USERNAME} ↗`;
        }

        if (Array.isArray(repos) && repos.length > 0) {
          reposGrid.innerHTML = '';
          repos.forEach((repo) => {
            reposGrid.appendChild(createGitHubRepoCard(repo));
          });
        } else {
          renderGitHubNotice(
            reposGrid,
            `Connected directly to @${GITHUB_USERNAME} on GitHub. Public repositories will appear here automatically as soon as they are published.`,
            false
          );
        }

        if (statusEl) {
          statusEl.classList.remove('is-error');
          statusEl.textContent = `● Live • @${user.login || GITHUB_USERNAME}`;
        }
      } catch (err) {
        if (statusEl) {
          statusEl.classList.add('is-error');
          statusEl.textContent = '● Offline / Rate-Limited';
        }
        renderGitHubNotice(
          reposGrid,
          `Unable to reach the live GitHub API right now (${err.message || 'network unavailable'}). You can still open @${GITHUB_USERNAME} directly on GitHub.`,
          true,
          syncGitHub
        );
      } finally {
        if (refreshBtn) refreshBtn.disabled = false;
      }
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', syncGitHub);
    }

    syncGitHub();
  }

  /* ----------------------------------------------------------
     10. CONTACT FORM VALIDATION, COPY EMAIL & LOCAL LOG
     ---------------------------------------------------------- */
  function initContact() {
    const copyBtn = document.getElementById('copy-email-btn');
    const form = document.getElementById('contact-form');
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const topicInput = document.getElementById('contact-topic');
    const msgInput = document.getElementById('contact-message');
    const statusEl = document.getElementById('form-status');
    const logWrap = document.getElementById('inquiry-log');
    const logList = document.getElementById('inquiry-log-list');

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(EMAIL_ADDRESS);
        } catch {
          const temp = document.createElement('textarea');
          temp.value = EMAIL_ADDRESS;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        copyBtn.textContent = '✓ Copied';
        setTimeout(() => {
          copyBtn.textContent = 'Copy Email';
        }, 2000);
      });
    }

    function renderLog() {
      if (!logWrap || !logList) return;
      try {
        const saved = JSON.parse(localStorage.getItem('ibrahim_inquiries') || '[]');
        if (!saved.length) {
          logWrap.hidden = true;
          return;
        }
        logWrap.hidden = false;
        logList.innerHTML = '';
        saved.slice(-3).reverse().forEach((entry) => {
          const li = document.createElement('li');
          li.textContent = `${entry.name} (${entry.topic}) — ${entry.time}`;
          logList.appendChild(li);
        });
      } catch {
        logWrap.hidden = true;
      }
    }

    renderLog();

    if (!form) return;
    const submitBtn = document.getElementById('contact-submit-btn');
    const submitLabel = document.getElementById('contact-submit-label');
    const honeyInput = form.querySelector('input[name="_honey"]');

    const setStatus = (message, tone = '') => {
      if (!statusEl) return;
      statusEl.className = 'form-status';
      if (tone) statusEl.classList.add(`is-${tone}`);
      statusEl.textContent = message;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      const setErr = (input, errId, message) => {
        const errEl = document.getElementById(errId);
        if (message) {
          input.setAttribute('aria-invalid', 'true');
          if (errEl) errEl.textContent = message;
          valid = false;
        } else {
          input.removeAttribute('aria-invalid');
          if (errEl) errEl.textContent = '';
        }
      };

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const topicVal = topicInput.value;
      const msgVal = msgInput.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      setErr(nameInput, 'error-name', nameVal ? '' : 'Please enter your name.');
      setErr(emailInput, 'error-email', emailOk ? '' : 'Please enter a valid email address.');
      setErr(msgInput, 'error-message', msgVal.length >= 8 ? '' : 'Please write at least 8 characters.');

      if (!valid) {
        setStatus('');
        return;
      }

      // Honeypot check against automated bots
      if (honeyInput && honeyInput.value.trim()) {
        form.reset();
        setStatus(`✓ Message sent! Thank you, ${nameVal}.`, 'success');
        return;
      }

      if (window.location.protocol === 'file:') {
        setStatus(
          `Direct email delivery requires opening this site on GitHub Pages or a local web server (not file://). You can also email ${EMAIL_ADDRESS} directly.`,
          'warning'
        );
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending...';
      setStatus('Sending your message...', 'info');

      try {
        const response = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            topic: topicVal,
            message: msgVal,
            submitted_at: new Date().toLocaleString(),
            _subject: `New Portfolio Inquiry: ${topicVal} — ${nameVal}`,
            _replyto: emailVal,
            _template: 'table'
          })
        });

        let result = null;
        try {
          result = await response.json();
        } catch {
          result = null;
        }

        const resultMessage = result && typeof result.message === 'string' ? result.message : '';
        const isSuccess = result && (result.success === true || result.success === 'true');
        const needsActivation = /activat/i.test(resultMessage);

        if (needsActivation) {
          setStatus(
            `One-time setup: FormSubmit sent an activation email to ${EMAIL_ADDRESS}. Click "Activate Form" in that email once, then all future messages will arrive directly in the inbox.`,
            'warning'
          );
          return;
        }

        if (!response.ok || !isSuccess) {
          throw new Error(resultMessage || `Email service returned status ${response.status}.`);
        }

        try {
          const existing = JSON.parse(localStorage.getItem('ibrahim_inquiries') || '[]');
          existing.push({
            name: nameVal,
            topic: topicVal,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          });
          localStorage.setItem('ibrahim_inquiries', JSON.stringify(existing));
        } catch {
          // Ignore storage restrictions
        }

        form.reset();
        setStatus(
          `✓ Message sent directly to ${EMAIL_ADDRESS}! Thanks for reaching out, ${nameVal}.`,
          'success'
        );
        renderLog();
      } catch (err) {
        const detail = err && err.message ? err.message : 'Network error.';
        setStatus(
          `Could not send automatically (${detail}) Please try again or email ${EMAIL_ADDRESS} directly.`,
          'error'
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Send Message';
      }
    });
  }

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initAmbientMesh();
    initHeroSparkline();
    initRoleTicker();
    initConsoleTabs();
    initProjectCharts();
    initFilters();
    initModal();
    initNavigationAndScroll();
    initCardSpotlights();
    initGitHubSync();
    initContact();
  });
})();
