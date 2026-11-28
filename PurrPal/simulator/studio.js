/**
 * studio.js — Responsive Popover Navbar, Scroll Reveals, Cloud Wi-Fi Bridge & USB Serial Sync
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

  // 3. Hardware Integration: Cloud Wi-Fi Bridge (/api/bridge) + USB Web Serial
  const hwLinkBadge = document.getElementById('hwLinkBadge');
  const hwSensorMeta = document.getElementById('hwSensorMeta');
  const btnCloudSync = document.getElementById('btnCloudSync');
  const btnUsbConnect = document.getElementById('btnUsbConnect');

  let cloudSyncEnabled = false;
  let cloudPollTimer = null;
  let serialPort = null;
  let serialWriter = null;
  let applyingRemoteState = false;

  function applyHardwareSnapshot(d) {
    if (!d) return;
    const app = window.simulatorApp;
    applyingRemoteState = true;
    try {
      if (app) {
        if (d.view === 'dashboard' || d.view === 'cat' || d.view === 'game') {
          app.setView(d.view);
        }
        if (d.mood) {
          app.cat.setMood(String(d.mood).toLowerCase());
          app.updateMoodUI();
        }
        if (Array.isArray(d.habits) && app.dashboard && app.dashboard.habits) {
          const mapKeys = ['water', 'eyeRest', 'posture'];
          d.habits.forEach((h, idx) => {
            const key = mapKeys[idx];
            if (key && app.dashboard.habits[key]) {
              app.dashboard.habits[key].current = Number(h.current || 0);
              app.dashboard.habits[key].target = Number(h.target || app.dashboard.habits[key].target);
            }
          });
        }
        if (app.motion) {
          app.motion.isSitting = Boolean(d.active);
          app.motion.updateUI();
        }
      }
      if (hwSensorMeta) {
        const pirTxt = d.pir ? 'MOTION!' : (d.active ? 'AT DESK' : 'AWAY');
        const apdsTxt = d.apdsOk ? String(d.light) : 'OFFLINE';
        const xpTxt = d.xp !== undefined ? `Lv.${d.lvl || 1} (${d.xp} XP)` : '--';
        hwSensorMeta.textContent = `PIR: ${pirTxt} · APDS Light: ${apdsTxt} · Bond: ${xpTxt}`;
      }
    } finally {
      applyingRemoteState = false;
    }
  }

  async function sendHardwareCommand(type, value = '') {
    if (applyingRemoteState) return;

    // 1. Send over USB Serial if connected
    if (serialWriter) {
      try {
        const line = value ? `CMD:${type}:${value}\n` : `CMD:${type}\n`;
        await serialWriter.write(new TextEncoder().encode(line));
      } catch (err) {
        console.warn('[USB] Command failed:', err);
      }
    }

    // 2. Send over Vercel Wi-Fi Cloud Bridge if enabled
    if (cloudSyncEnabled) {
      try {
        await fetch('/api/bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'web', cmd: { type, value } })
        });
      } catch (err) {
        console.warn('[CLOUD] Command failed:', err);
      }
    }
  }

  async function pollCloudBridge() {
    if (!cloudSyncEnabled) return;
    try {
      const res = await fetch('/api/bridge', { cache: 'no-store' });
      if (!res.ok) return;
      const d = await res.json();
      if (hwLinkBadge) {
        if (d.hardwareOnline) {
          hwLinkBadge.textContent = '● ESP8266 WI-FI LIVE';
          hwLinkBadge.classList.add('is-online');
        } else {
          hwLinkBadge.textContent = '◌ WAITING FOR ESP8266 WI-FI...';
          hwLinkBadge.classList.remove('is-online');
        }
      }
      if (d.hardwareOnline) {
        applyHardwareSnapshot(d);
      }
    } catch (_) {}
  }

  btnCloudSync?.addEventListener('click', () => {
    cloudSyncEnabled = !cloudSyncEnabled;
    btnCloudSync.setAttribute('aria-pressed', String(cloudSyncEnabled));
    if (cloudSyncEnabled) {
      if (hwLinkBadge) hwLinkBadge.textContent = '◌ CONNECTING WI-FI BRIDGE...';
      pollCloudBridge();
      cloudPollTimer = setInterval(pollCloudBridge, 1200);
    } else {
      clearInterval(cloudPollTimer);
      cloudPollTimer = null;
      if (hwLinkBadge) {
        hwLinkBadge.textContent = '○ SIMULATION MODE';
        hwLinkBadge.classList.remove('is-online');
      }
    }
  });

  btnUsbConnect?.addEventListener('click', async () => {
    if (!('serial' in navigator)) {
      if (hwLinkBadge) hwLinkBadge.textContent = '✕ USE CHROME/EDGE FOR USB SERIAL';
      return;
    }
    try {
      serialPort = await navigator.serial.requestPort();
      await serialPort.open({ baudRate: 115200 });
      serialWriter = serialPort.writable.getWriter();

      if (hwLinkBadge) {
        hwLinkBadge.textContent = '● USB HARDWARE LIVE';
        hwLinkBadge.classList.add('is-online');
      }

      const decoder = new TextDecoderStream();
      serialPort.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (line.startsWith('STATUS:')) {
            try {
              const snapshot = JSON.parse(line.slice(7));
              applyHardwareSnapshot(snapshot);
            } catch (_) {}
          }
        }
      }
    } catch (err) {
      console.warn('[USB] Serial closed/cancelled:', err);
    }
  });

  // Forward UI clicks to real connected ESP8266 hardware
  document.querySelectorAll('.btn-mood').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mood) sendHardwareCommand('mood', btn.dataset.mood);
    });
  });
  document.getElementById('btnViewCat')?.addEventListener('click', () => {
    stopWebcamGesture();
    sendHardwareCommand('view', 'cat');
  });
  document.getElementById('btnViewDashboard')?.addEventListener('click', () => {
    stopWebcamGesture();
    sendHardwareCommand('view', 'dashboard');
  });
  document.getElementById('btnViewGame')?.addEventListener('click', () => {
    window.simulatorApp?.setView('game');
    sendHardwareCommand('game', 'start');
  });
  document.getElementById('btnTriggerBlink')?.addEventListener('click', () => sendHardwareCommand('blink'));
  document.getElementById('btnReset')?.addEventListener('click', () => {
    stopWebcamGesture();
    sendHardwareCommand('reset');
  });
  document.getElementById('gUp')?.addEventListener('click', () => sendHardwareCommand('log'));
  document.getElementById('gLeft')?.addEventListener('click', () => {
    const app = window.simulatorApp;
    if (app?.currentView === 'game' && app.game) {
      app.game.moveLeft();
      sendHardwareCommand('game', 'left');
    } else {
      sendHardwareCommand('prevtask');
    }
  });
  document.getElementById('gRight')?.addEventListener('click', () => {
    const app = window.simulatorApp;
    if (app?.currentView === 'game' && app.game) {
      app.game.moveRight();
      sendHardwareCommand('game', 'right');
    } else {
      sendHardwareCommand('nexttask');
    }
  });
  document.getElementById('gHover')?.addEventListener('click', () => sendHardwareCommand('pet'));
  document.getElementById('gDown')?.addEventListener('click', () => sendHardwareCommand('toggle'));

  // Fish Break Mini-Game — 100% Gesture Play (APDS-9960 Hardware + Webcam Hand Motion + OLED Optical Beam)
  const gameStatusBadge = document.getElementById('gameStatusBadge');
  const gameGestureHint = document.getElementById('gameGestureHint');
  const btnWebcamGame = document.getElementById('btnWebcamGame');
  const gameCanvasEl = document.getElementById('oledCanvas');
  const gameInstance = window.simulatorApp?.game;

  let webcamStream = null;
  let webcamRaf = null;
  let prevLumaFrame = null;
  let smoothedCamX = 0.5;

  function stopWebcamGesture() {
    if (webcamRaf) {
      cancelAnimationFrame(webcamRaf);
      webcamRaf = null;
    }
    if (webcamStream) {
      webcamStream.getTracks().forEach(t => t.stop());
      webcamStream = null;
    }
    prevLumaFrame = null;
    if (btnWebcamGame) {
      btnWebcamGame.setAttribute('aria-pressed', 'false');
      btnWebcamGame.textContent = '📷 Hand Camera';
    }
    if (gameGestureHint) {
      gameGestureHint.textContent = '🖐 APDS-9960 Gesture Play · Use Webcam Hand Mode, APDS Swipes, or OLED optical beam (No manual steer buttons)';
    }
  }

  async function startWebcamGesture() {
    if (!navigator.mediaDevices?.getUserMedia) {
      if (gameGestureHint) gameGestureHint.textContent = '⚠️ Camera API unavailable — use APDS-9960 or OLED optical beam!';
      return;
    }
    try {
      webcamStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 160 }, height: { ideal: 120 } },
        audio: false
      });
      const video = document.createElement('video');
      video.playsInline = true;
      video.muted = true;
      video.srcObject = webcamStream;
      await video.play();

      const W = 48, H = 36;
      const trackCanvas = document.createElement('canvas');
      trackCanvas.width = W;
      trackCanvas.height = H;
      const tctx = trackCanvas.getContext('2d', { willReadFrequently: true });
      prevLumaFrame = null;

      if (btnWebcamGame) {
        btnWebcamGame.setAttribute('aria-pressed', 'true');
        btnWebcamGame.textContent = '📷 Stop Camera';
      }
      if (gameGestureHint) {
        gameGestureHint.textContent = '🖐 Wave / move your hand left & right in front of the webcam to steer!';
      }

      const stepCam = () => {
        const app = window.simulatorApp;
        if (!webcamStream || !app || app.currentView !== 'game' || !app.game) {
          stopWebcamGesture();
          return;
        }
        if (video.readyState >= 2 && tctx) {
          tctx.drawImage(video, 0, 0, W, H);
          const pixels = tctx.getImageData(0, 0, W, H).data;
          const curr = new Uint8Array(W * H);
          let weightedX = 0;
          let weightSum = 0;

          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              const i = y * W + x;
              const p = i * 4;
              const luma = (pixels[p] + pixels[p + 1] + pixels[p + 2]) / 3;
              curr[i] = luma;
              if (prevLumaFrame) {
                const diff = Math.abs(luma - prevLumaFrame[i]);
                if (diff > 28) {
                  // Mirror X so moving hand left moves catcher left
                  const mirroredX = 1 - (x / (W - 1));
                  weightedX += mirroredX * diff;
                  weightSum += diff;
                }
              }
            }
          }
          prevLumaFrame = curr;

          if (weightSum > 360) {
            const rawNorm = weightedX / weightSum;
            smoothedCamX = smoothedCamX * 0.65 + rawNorm * 0.35;
            app.game.setPointerX(smoothedCamX);
          }
        }
        webcamRaf = requestAnimationFrame(stepCam);
      };
      webcamRaf = requestAnimationFrame(stepCam);
    } catch (_) {
      stopWebcamGesture();
      if (gameGestureHint) gameGestureHint.textContent = '⚠️ Camera blocked — use APDS-9960 sensor or sweep OLED optical beam!';
    }
  }

  btnWebcamGame?.addEventListener('click', () => {
    if (webcamStream) stopWebcamGesture();
    else startWebcamGesture();
  });

  if (gameInstance) {
    gameInstance.onScoreChange = (score, remSec, active) => {
      if (gameStatusBadge) {
        gameStatusBadge.textContent = active
          ? `🐟 FISH: ${score} · ${remSec}s`
          : `🐟 FINAL CATCH: ${score} (+${score * 2} XP)`;
      }
      if (!active && !gameInstance.showSummary) stopWebcamGesture();
    };
  }

  document.getElementById('btnGameStop')?.addEventListener('click', () => {
    stopWebcamGesture();
    window.simulatorApp?.setView('cat');
    sendHardwareCommand('game', 'stop');
  });

  function handleCanvasGamePointer(clientX) {
    const app = window.simulatorApp;
    if (!app || app.currentView !== 'game' || !app.game || !gameCanvasEl || webcamStream) return;
    const rect = gameCanvasEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normX = (clientX - rect.left) / rect.width;
    app.game.setPointerX(normX);
  }
  gameCanvasEl?.addEventListener('mousemove', (e) => handleCanvasGamePointer(e.clientX));
  gameCanvasEl?.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) handleCanvasGamePointer(e.touches[0].clientX);
  }, { passive: true });

  // 4. Wire Interactive Component Bench to Live Simulator + Hardware
  const benchCheerBtn = document.getElementById('benchCheerBtn');
  const benchDashBtn = document.getElementById('benchDashBtn');
  const zoomSlider = document.getElementById('oledZoomSlider');
  const zoomValue = document.getElementById('zoomValue');
  const oledCanvas = document.getElementById('oledCanvas');
  const presetSelect = document.getElementById('presetSelect');
  const petNameInput = document.getElementById('petNameInput');
  const btnSayHi = document.getElementById('btnSayHi');
  const calmSwitch = document.getElementById('calmSwitch');
  const oledFrame = document.getElementById('oledFrame');
  const benchToast = document.getElementById('benchToast');

  function triggerPetIntroduction(rawName) {
    const clean = String(rawName || '').trim();
    if (!clean) return;
    const app = window.simulatorApp;
    if (app) {
      app.setView('cat');
      app.cat.introduceAs(clean, 4500);
      app.updateMoodUI();
    }
    try { localStorage.setItem('purrpal_pet_name', clean); } catch (_) {}
    if (benchToast) benchToast.textContent = `Hi! I'm ${clean}!`;
    sendHardwareCommand('intro', clean);
  }

  let nameTypeTimer = null;
  if (petNameInput) {
    try {
      const savedName = localStorage.getItem('purrpal_pet_name');
      if (savedName) {
        petNameInput.value = savedName;
        window.simulatorApp?.cat && (window.simulatorApp.cat.petName = savedName.toUpperCase().slice(0, 9));
      }
    } catch (_) {}

    petNameInput.addEventListener('input', () => {
      clearTimeout(nameTypeTimer);
      nameTypeTimer = setTimeout(() => triggerPetIntroduction(petNameInput.value), 600);
    });
    petNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(nameTypeTimer);
        triggerPetIntroduction(petNameInput.value);
      }
    });
  }

  btnSayHi?.addEventListener('click', () => {
    clearTimeout(nameTypeTimer);
    triggerPetIntroduction(petNameInput?.value || 'Mochi');
  });

  benchCheerBtn?.addEventListener('click', () => {
    window.simulatorApp?.setMood('celebrate');
    if (presetSelect) presetSelect.value = 'celebrate';
    sendHardwareCommand('treat');
  });

  benchDashBtn?.addEventListener('click', () => {
    if (!window.simulatorApp) return;
    const next = window.simulatorApp.currentView === 'cat' ? 'dashboard' : 'cat';
    window.simulatorApp.setView(next);
    sendHardwareCommand('view', next);
  });

  zoomSlider?.addEventListener('input', (e) => {
    const val = e.target.value;
    if (zoomValue) zoomValue.textContent = `${Number(val).toFixed(1)}×`;
    if (oledCanvas) oledCanvas.style.setProperty('--oled-scale', val);
  });

  const btnStartStudy = document.getElementById('btnStartStudy');
  const btnDemoStudy = document.getElementById('btnDemoStudy');
  const btnStopStudy = document.getElementById('btnStopStudy');
  const studyMinInput = document.getElementById('studyMinInput');
  const studyCountdownChip = document.getElementById('studyCountdownChip');
  let webStudyTimer = null;

  function updateStudyChip(sec) {
    if (!studyCountdownChip) return;
    if (sec <= 0) {
      studyCountdownChip.textContent = 'READY';
      return;
    }
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    studyCountdownChip.textContent = `${m}:${s}`;
  }

  function startStudySession(seconds) {
    clearInterval(webStudyTimer);
    const app = window.simulatorApp;
    if (app) {
      app.cat.studyTotalSeconds = seconds;
      app.cat.studySecondsLeft = seconds;
      app.setMood('study');
      if (presetSelect) presetSelect.value = 'study';
    }
    updateStudyChip(seconds);
    if (benchToast) benchToast.textContent = `Study Mode started (${seconds >= 60 ? Math.round(seconds / 60) + 'm' : seconds + 's'})!`;
    sendHardwareCommand('focus', String(seconds));

    webStudyTimer = setInterval(() => {
      if (!app || app.cat.studySecondsLeft <= 0) {
        clearInterval(webStudyTimer);
        updateStudyChip(0);
        return;
      }
      app.cat.studySecondsLeft--;
      updateStudyChip(app.cat.studySecondsLeft);
      if (app.cat.studySecondsLeft <= 0) {
        clearInterval(webStudyTimer);
        app.setMood('celebrate');
        playBuzzerSound('victory');
        sendHardwareCommand('buzz', 'victory');
        if (benchToast) benchToast.textContent = 'Study Sprint Complete! 🏆 Victory buzzer sounded.';
      }
    }, 1000);
  }

  function stopStudySession() {
    clearInterval(webStudyTimer);
    const app = window.simulatorApp;
    if (app) {
      app.cat.studySecondsLeft = 0;
      app.cat.studyTotalSeconds = 0;
      app.setMood('happy');
      if (presetSelect) presetSelect.value = 'happy';
    }
    updateStudyChip(0);
    if (benchToast) benchToast.textContent = 'Study Timer stopped.';
    sendHardwareCommand('focus', '0');
  }

  btnStartStudy?.addEventListener('click', () => {
    const mins = Math.max(1, Math.min(120, parseInt(studyMinInput?.value, 10) || 25));
    startStudySession(mins * 60);
  });
  btnDemoStudy?.addEventListener('click', () => startStudySession(20));
  btnStopStudy?.addEventListener('click', stopStudySession);

  presetSelect?.addEventListener('change', (e) => {
    const mode = e.target.value;
    if (mode === 'study') {
      const mins = Math.max(1, Math.min(120, parseInt(studyMinInput?.value, 10) || 25));
      startStudySession(mins * 60);
    } else {
      clearInterval(webStudyTimer);
      if (window.simulatorApp) {
        window.simulatorApp.cat.studySecondsLeft = 0;
        window.simulatorApp.cat.studyTotalSeconds = 0;
        window.simulatorApp.setMood(mode);
      }
      updateStudyChip(0);
      sendHardwareCommand('focus', '0');
      sendHardwareCommand('mood', mode);
    }
  });

  // Keep Desk Mode Preset dropdown synced when mood buttons are clicked
  document.querySelectorAll('.btn-mood').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.mood;
      if (presetSelect && m && Array.from(presetSelect.options).some(o => o.value === m)) {
        presetSelect.value = m;
      }
    });
  });

  // Web Audio Active Buzzer Synthesizer & Hardware Triggers
  let audioCtx = null;
  function playBuzzerSound(type = 'chirp') {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;

      function tone(freq, start, duration) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square'; // characteristic piezo buzzer timbre
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      }

      if (type === 'victory') {
        // 3-pulse crescendo matching firmware triggerStudySessionEndTone()
        tone(2400, now, 0.06);
        tone(2400, now + 0.11, 0.06);
        tone(2800, now + 0.22, 0.18);
      } else {
        // Quick 2400Hz buzzer chirp (25ms)
        tone(2400, now, 0.03);
      }
    } catch (e) {
      console.warn('[AUDIO] Buzzer audio error:', e);
    }
  }

  const btnTestBuzzer = document.getElementById('btnTestBuzzer');
  const btnVictoryChime = document.getElementById('btnVictoryChime');

  btnTestBuzzer?.addEventListener('click', () => {
    playBuzzerSound('chirp');
    sendHardwareCommand('buzz', 'chirp');
    if (benchToast) benchToast.textContent = '🔔 Buzzer Test: Single Chirp (Pin D8)';
  });

  btnVictoryChime?.addEventListener('click', () => {
    playBuzzerSound('victory');
    sendHardwareCommand('buzz', 'victory');
    if (benchToast) benchToast.textContent = '🏆 Study Finish Chime Sounded!';
  });

  calmSwitch?.addEventListener('change', (e) => {
    oledFrame?.classList.toggle('is-glow', !e.target.checked);
    if (benchToast) {
      benchToast.textContent = e.target.checked ? 'Calm Silent Mode ON' : 'Alert Glow ON';
    }
  });

  ['btnLove', 'btnShare', 'btnBookmark'].forEach(id => {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      if (btn.hasAttribute('aria-pressed')) {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(next));
      }
      if (id === 'btnLove') {
        window.simulatorApp?.setMood('excited');
        sendHardwareCommand('pet');
      }
      if (benchToast) {
        benchToast.textContent = id === 'btnLove' ? 'Sent ♥ to PurrPal'
          : id === 'btnShare' ? 'Spec copied!'
          : 'Mood pinned';
      }
    });
  });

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
