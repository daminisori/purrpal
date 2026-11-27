/**
 * studio.js — Responsive Popover Navbar, Scroll Reveals & Component Bench Wiring
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Responsive Navbar Measurement (Popover <-> Inline without hardcoded breakpoints)
  const header = document.getElementById('siteHeader');
  const inner = header?.querySelector('.header-inner');
  const menu = document.getElementById('site-menu');

  function syncNavbarLayout() {
    if (!header || !inner || !menu) return;

    const wasOpen = menu.matches(':popover-open') || menu.classList.contains(':popover-open');
    header.classList.add('is-measuring', 'is-wide');
    menu.removeAttribute('popover');

    const fitsInline = inner.scrollWidth <= inner.clientWidth;

    if (fitsInline) {
      header.classList.add('is-wide');
      menu.removeAttribute('popover');
    } else {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      if (wasOpen && typeof menu.showPopover === 'function') {
        try { menu.showPopover(); } catch (_) {}
      }
    }

    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  }

  if (header && 'ResizeObserver' in window) {
    const ro = new ResizeObserver(syncNavbarLayout);
    ro.observe(header);
    syncNavbarLayout();
  } else {
    window.addEventListener('resize', syncNavbarLayout);
    syncNavbarLayout();
  }

  // Close mobile popover when clicking a section link
  menu?.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      if (!header?.classList.contains('is-wide') && typeof menu.hidePopover === 'function') {
        try { menu.hidePopover(); } catch (_) {}
      }
    });
  });

  // 2. Subtle Staggered Entrance Reveals
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${Math.min(idx * 45, 180)}ms`;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // 3. Wire Interactive Component Bench to Live Simulator
  const benchCheerBtn = document.getElementById('benchCheerBtn');
  const benchDashBtn = document.getElementById('benchDashBtn');
  const zoomSlider = document.getElementById('oledZoomSlider');
  const zoomValue = document.getElementById('zoomValue');
  const oledCanvas = document.getElementById('oledCanvas');
  const presetSelect = document.getElementById('presetSelect');
  const calmSwitch = document.getElementById('calmSwitch');
  const oledFrame = document.getElementById('oledFrame');
  const benchToast = document.getElementById('benchToast');

  benchCheerBtn?.addEventListener('click', () => {
    window.simulatorApp?.setMood('celebrate');
  });

  benchDashBtn?.addEventListener('click', () => {
    if (!window.simulatorApp) return;
    const next = window.simulatorApp.currentView === 'cat' ? 'dashboard' : 'cat';
    window.simulatorApp.setView(next);
  });

  zoomSlider?.addEventListener('input', (e) => {
    const val = e.target.value;
    if (zoomValue) zoomValue.textContent = `${Number(val).toFixed(1)}×`;
    if (oledCanvas) oledCanvas.style.setProperty('--oled-scale', val);
  });

  presetSelect?.addEventListener('change', (e) => {
    window.simulatorApp?.setMood(e.target.value);
  });

  calmSwitch?.addEventListener('change', (e) => {
    oledFrame?.classList.toggle('is-glow', !e.target.checked);
    if (benchToast) {
      benchToast.textContent = e.target.checked ? 'Calm Silent Mode ON' : 'Alert Glow ON';
    }
  });

  // Icon toggle buttons
  ['btnLove', 'btnShare', 'btnBookmark'].forEach(id => {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      if (btn.hasAttribute('aria-pressed')) {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(next));
      }
      if (id === 'btnLove') window.simulatorApp?.setMood('excited');
      if (benchToast) {
        benchToast.textContent = id === 'btnLove' ? 'Sent ♥ to PurrPal'
          : id === 'btnShare' ? 'Spec copied!'
          : 'Mood pinned';
      }
    });
  });

  // Checkboxes -> Progress indicator
  const checks = document.querySelectorAll('.bench-check');
  const progress = document.getElementById('benchProgress');
  const progressPct = document.getElementById('benchProgressPct');

  function updateProgress() {
    const total = checks.length || 1;
    const done = Array.from(checks).filter(c => c.checked).length;
    if (progress) {
      progress.max = total;
      progress.value = done;
    }
    if (progressPct) {
      progressPct.textContent = `${Math.round((done / total) * 100)}%`;
    }
  }

  checks.forEach(c => c.addEventListener('change', updateProgress));
  updateProgress();
});
