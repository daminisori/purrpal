/**
 * PurrPal Task Workbench — workbench.js
 * 
 * Integrates:
 * 1. Live 128x64 OLED mirror canvas driven directly by TaskApp top 3 tasks
 * 2. Hand Gesture System (Touchless Pad + Keyboard Arrows + Opt-in Camera Hand-Wave Motion)
 * 3. Wi-Fi Cloud Bridge (/api/bridge), Offline Mobile Wi-Fi (192.168.4.1), and USB Web Serial
 */

document.addEventListener('DOMContentLoaded', () => {
  const app = window.purrPalTaskApp;
  if (!app || !window.PixelDisplay) return;

  const display = new window.PixelDisplay('tmOledCanvas');
  const cat = new window.CatExpressions(display);
  let oledMode = 'dash'; // 'dash' | 'cat'

  // Hardware Link State
  let cloudSync = false;
  let cloudTimer = null;
  let serialWriter = null;

  const syncBadge = document.getElementById('tmSyncBadge');
  const syncInfo = document.getElementById('tmSyncInfo');
  const oledStatusChip = document.getElementById('tmOledStatus');
  const gestureBadge = document.getElementById('gestureFeedback');

  function formatTop3Compact(tasks) {
    const top = tasks.slice(0, 3);
    while (top.length < 3) {
      top.push({ text: 'EMPTY', current: 0, target: 1 });
    }
    return top.map(t => {
      const clean = String(t.text || 'TASK').toUpperCase().replace(/[|;]/g, ' ').slice(0, 9);
      const cur = Math.min(99, Math.max(0, Number(t.current || 0)));
      const tar = Math.min(99, Math.max(1, Number(t.target || 1)));
      return `${clean}|${cur}|${tar}`;
    }).join(';');
  }

  async function pushTasksToHardware(showBanner = true) {
    const encoded = formatTop3Compact(app.tasks);
    const habitsPayload = app.tasks.slice(0, 3).map(t => ({
      name: String(t.text || 'TASK').toUpperCase().slice(0, 9),
      current: Number(t.current || 0),
      target: Number(t.target || 1)
    }));

    if (serialWriter) {
      try {
        await serialWriter.write(new TextEncoder().encode(`CMD:settasks:${encoded}\n`));
        if (showBanner && syncInfo) syncInfo.textContent = 'Synced edited tasks to OLED via USB!';
      } catch (_) {}
    }

    if (cloudSync) {
      try {
        await fetch('/api/bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: 'web',
            habits: habitsPayload,
            cmd: { type: 'settasks', value: encoded }
          })
        });
        if (showBanner && syncInfo) syncInfo.textContent = 'Synced edited tasks to ESP8266 via Cloud Wi-Fi!';
      } catch (_) {}
    }
  }

  async function sendCmd(type, value = '') {
    if (serialWriter) {
      try {
        const line = value ? `CMD:${type}:${value}\n` : `CMD:${type}\n`;
        await serialWriter.write(new TextEncoder().encode(line));
      } catch (_) {}
    }
    if (cloudSync) {
      try {
        await fetch('/api/bridge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: 'web', cmd: { type, value } })
        });
      } catch (_) {}
    }
  }

  app.onChangeCallback = () => {
    pushTasksToHardware(true);
  };

  // 1. Live 128x64 OLED Renderer
  function renderOledTasks() {
    display.clear();
    if (oledMode === 'cat') {
      cat.render();
      return;
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    display.drawText(4, 3, 'HABIT DASHBOARD');
    display.drawText(94, 3, `${hh}:${mm}`);
    display.drawHLine(0, 12, 128);

    const top3 = app.tasks.slice(0, 3);
    let totalDone = 0;
    let totalTarget = 0;

    top3.forEach((t, i) => {
      const y = 16 + i * 11;
      const cur = Number(t.current || 0);
      const tar = Math.max(1, Number(t.target || 1));
      totalDone += cur;
      totalTarget += tar;

      if (i === app.selectedIndex) {
        display.setPixel(2, y + 1);
        display.setPixel(3, y + 2);
        display.setPixel(4, y + 3);
        display.setPixel(3, y + 4);
        display.setPixel(2, y + 5);
      }

      const label = String(t.text || 'TASK').toUpperCase().slice(0, 9);
      display.drawText(8, y, label);
      display.drawProgressBar(64, y, 34, 7, cur, tar);
      display.drawText(101, y, `${cur}/${tar}`);
    });

    display.drawHLine(0, 51, 128);
    const pct = totalTarget > 0 ? Math.round((totalDone / totalTarget) * 100) : 0;
    display.drawText(4, 55, `DONE:${totalDone}/${totalTarget}(${pct}%)`);
    display.drawText(96, 55, '[LIVE]');
  }

  function animLoop() {
    renderOledTasks();
    requestAnimationFrame(animLoop);
  }
  requestAnimationFrame(animLoop);

  const btnDash = document.getElementById('tmViewDashBtn');
  const btnCat = document.getElementById('tmViewCatBtn');
  btnDash?.addEventListener('click', () => {
    oledMode = 'dash';
    btnDash.classList.add('active');
    btnCat?.classList.remove('active');
    sendCmd('view', 'dashboard');
  });
  btnCat?.addEventListener('click', () => {
    oledMode = 'cat';
    btnCat.classList.add('active');
    btnDash?.classList.remove('active');
    sendCmd('view', 'cat');
  });

  // 2. Sync Controls
  document.getElementById('tmPushNowBtn')?.addEventListener('click', () => {
    pushTasksToHardware(true);
    if (oledStatusChip) oledStatusChip.textContent = 'SYNCED';
  });

  document.getElementById('tmOfflinePushBtn')?.addEventListener('click', async () => {
    const encoded = formatTop3Compact(app.tasks);
    try {
      const res = await fetch(`http://192.168.4.1/api/settasks?data=${encodeURIComponent(encoded)}`);
      if (res.ok && syncBadge && syncInfo) {
        syncBadge.textContent = '● OFFLINE WI-FI (192.168.4.1)';
        syncBadge.classList.add('is-online');
        syncInfo.textContent = 'Tasks updated straight onto ESP8266 OLED!';
        return;
      }
    } catch (_) {}
    window.open('http://192.168.4.1', '_blank', 'noopener');
  });

  const btnCloud = document.getElementById('tmCloudSyncBtn');
  async function pollCloud() {
    if (!cloudSync) return;
    try {
      const res = await fetch('/api/bridge', { cache: 'no-store' });
      const d = await res.json();
      if (syncBadge) {
        if (d.hardwareOnline) {
          syncBadge.textContent = '● ESP8266 WI-FI LIVE';
          syncBadge.classList.add('is-online');
        } else {
          syncBadge.textContent = '◌ CLOUD BRIDGE WAITING...';
          syncBadge.classList.remove('is-online');
        }
      }
      if (oledStatusChip) oledStatusChip.textContent = d.pir ? 'PIR!' : (d.mood || 'ACTIVE').toUpperCase();
    } catch (_) {}
  }

  btnCloud?.addEventListener('click', () => {
    cloudSync = !cloudSync;
    btnCloud.setAttribute('aria-pressed', String(cloudSync));
    if (cloudSync) {
      pollCloud();
      pushTasksToHardware(true);
      cloudTimer = setInterval(pollCloud, 1500);
    } else {
      clearInterval(cloudTimer);
      if (syncBadge) {
        syncBadge.textContent = '○ LOCAL BROWSER ONLY';
        syncBadge.classList.remove('is-online');
      }
    }
  });

  document.getElementById('tmUsbBtn')?.addEventListener('click', async () => {
    if (!('serial' in navigator)) {
      if (syncInfo) syncInfo.textContent = 'Use Chrome or Edge for USB Web Serial.';
      return;
    }
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      serialWriter = port.writable.getWriter();
      if (syncBadge) {
        syncBadge.textContent = '● USB OLED LIVE';
        syncBadge.classList.add('is-online');
      }
      await pushTasksToHardware(true);
    } catch (_) {}
  });

  // 3. Hand Gesture Actions (Touchless Pad + Keyboard + Opt-in Camera Wave)
  function triggerGestureAction(kind) {
    const active = app.tasks[app.selectedIndex];
    if (kind === 'prev') {
      app.selectPrev();
      cat.setMood('curious');
      if (gestureBadge) gestureBadge.textContent = '◀ PREV';
      sendCmd('prevtask');
    } else if (kind === 'next') {
      app.selectNext();
      cat.setMood('curious');
      if (gestureBadge) gestureBadge.textContent = '▶ NEXT';
      sendCmd('nexttask');
    } else if (kind === 'log') {
      if (active) {
        const hit = app.incrementTask(active.id);
        cat.setMood(hit ? 'celebrate' : 'excited');
      }
      if (gestureBadge) gestureBadge.textContent = '▲ LOG +1';
    } else if (kind === 'complete') {
      if (active) app.toggleTask(active.id);
      cat.setMood('celebrate');
      if (gestureBadge) gestureBadge.textContent = '✓ DONE';
    } else if (kind === 'pet') {
      cat.setMood('excited');
      if (gestureBadge) gestureBadge.textContent = '🐾 PET';
      sendCmd('pet');
    }
  }

  document.getElementById('tmGestPrev')?.addEventListener('click', () => triggerGestureAction('prev'));
  document.getElementById('tmGestNext')?.addEventListener('click', () => triggerGestureAction('next'));
  document.getElementById('tmGestLog')?.addEventListener('click', () => triggerGestureAction('log'));
  document.getElementById('tmGestDone')?.addEventListener('click', () => triggerGestureAction('complete'));
  document.getElementById('tmGestPet')?.addEventListener('click', () => triggerGestureAction('pet'));

  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowLeft') triggerGestureAction('prev');
    else if (e.key === 'ArrowRight') triggerGestureAction('next');
    else if (e.key === 'ArrowUp') { e.preventDefault(); triggerGestureAction('log'); }
  });

  // Opt-In Local Camera Hand-Wave Zone Detector (0 dependencies, 0 uploads)
  const btnCam = document.getElementById('btnToggleCam');
  const camWrap = document.getElementById('camPreviewWrap');
  const camVideo = document.getElementById('gestureVideo');
  const camStatus = document.getElementById('camStatusText');
  let camStream = null;
  let camLoopId = null;
  let prevFrame = null;
  let lastCamTrigger = 0;

  const offCanvas = document.createElement('canvas');
  offCanvas.width = 48;
  offCanvas.height = 27;
  const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

  function processCameraMotion() {
    if (!camStream || !camVideo || camVideo.readyState < 2) {
      camLoopId = requestAnimationFrame(processCameraMotion);
      return;
    }

    offCtx.save();
    offCtx.scale(-1, 1);
    offCtx.drawImage(camVideo, -48, 0, 48, 27);
    offCtx.restore();

    const frame = offCtx.getImageData(0, 0, 48, 27).data;
    if (prevFrame) {
      let leftEnergy = 0, midEnergy = 0, rightEnergy = 0;
      for (let y = 0; y < 27; y++) {
        for (let x = 0; x < 48; x++) {
          const i = (y * 48 + x) * 4;
          const diff = Math.abs(frame[i] - prevFrame[i]) + Math.abs(frame[i + 1] - prevFrame[i + 1]);
          if (diff > 55) {
            if (x < 16) leftEnergy++;
            else if (x < 32) midEnergy++;
            else rightEnergy++;
          }
        }
      }

      const now = Date.now();
      if (now - lastCamTrigger > 1100) {
        const thresh = 28;
        if (midEnergy > thresh && midEnergy >= leftEnergy && midEnergy >= rightEnergy) {
          lastCamTrigger = now;
          triggerGestureAction('log');
        } else if (leftEnergy > thresh && leftEnergy > rightEnergy * 1.4) {
          lastCamTrigger = now;
          triggerGestureAction('prev');
        } else if (rightEnergy > thresh && rightEnergy > leftEnergy * 1.4) {
          lastCamTrigger = now;
          triggerGestureAction('next');
        }
      }
    }
    prevFrame = new Uint8ClampedArray(frame);
    camLoopId = requestAnimationFrame(processCameraMotion);
  }

  btnCam?.addEventListener('click', async () => {
    if (camStream) {
      camStream.getTracks().forEach(t => t.stop());
      camStream = null;
      cancelAnimationFrame(camLoopId);
      prevFrame = null;
      if (camWrap) camWrap.hidden = true;
      btnCam.textContent = 'Start';
      btnCam.setAttribute('aria-pressed', 'false');
      if (camStatus) camStatus.textContent = '100% local in browser RAM (zero upload)';
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      if (camStatus) camStatus.textContent = 'Camera unavailable in this browser.';
      return;
    }

    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 180 }, audio: false });
      camVideo.srcObject = camStream;
      if (camWrap) camWrap.hidden = false;
      btnCam.textContent = 'Stop';
      btnCam.setAttribute('aria-pressed', 'true');
      if (camStatus) camStatus.textContent = 'Wave Left / Center (+1) / Right!';
      camLoopId = requestAnimationFrame(processCameraMotion);
    } catch (_) {
      if (camStatus) camStatus.textContent = 'Camera permission denied.';
    }
  });
});
