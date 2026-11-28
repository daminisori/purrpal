/**
 * PurrPal Simulator — simulator.js
 * 
 * Application Controller coordinating:
 *   - Framebuffer Display (128x64)
 *   - 7 Cat Expressions & Blinking
 *   - Dashboard View
 *   - View Switching & Reset
 *   - Motion & Gesture Simulation
 */

class SimulatorApp {
  constructor() {
    this.display = new window.PixelDisplay('oledCanvas');
    this.cat = new window.CatExpressions(this.display);
    this.dashboard = new window.DashboardView(this.display);
    this.game = window.FishGame
      ? new window.FishGame(this.display, () => this.setMood('celebrate'))
      : null;

    this.currentView = 'cat'; // 'cat' | 'dashboard' | 'game'

    // Retain motion and gesture rigs
    if (window.MotionSimulator) {
      this.motion = new window.MotionSimulator(this.cat);
    }
    if (window.GestureController) {
      this.gestures = new window.GestureController(this.cat, () => {
        this.dashboard.incrementHabit('water');
      });
    }

    this.initUI();
    this.startLoop();
  }

  setView(viewName) {
    if (viewName === 'cat' || viewName === 'dashboard' || viewName === 'game') {
      if (viewName === 'game' && this.game) {
        if (!this.game.active && !this.game.showSummary) {
          this.game.start();
        }
      } else if (this.currentView === 'game' && this.game) {
        this.game.stop();
      }
      this.currentView = viewName;
      this.updateViewUI();
    }
  }

  setMood(moodName) {
    this.setView('cat');
    this.cat.setMood(moodName);
    this.updateMoodUI();
  }

  resetAll() {
    this.currentView = 'cat';
    this.cat.setMood('happy');
    this.cat.isBlinking = false;
    this.dashboard.reset();
    this.game?.stop();
    if (this.motion) {
      this.motion.isSitting = true;
      this.motion.sittingSeconds = 0;
      this.motion.idleSeconds = 0;
      this.motion.updateUI();
    }
    this.updateViewUI();
    this.updateMoodUI();
  }

  initUI() {
    // 1. View Control Buttons
    const btnCat = document.getElementById('btnViewCat');
    const btnDash = document.getElementById('btnViewDashboard');
    const btnReset = document.getElementById('btnReset');

    if (btnCat) btnCat.addEventListener('click', () => this.setView('cat'));
    if (btnDash) btnDash.addEventListener('click', () => this.setView('dashboard'));
    if (btnReset) btnReset.addEventListener('click', () => this.resetAll());

    // 2. Expression Buttons
    document.querySelectorAll('.btn-mood').forEach(btn => {
      btn.addEventListener('click', () => {
        const mood = btn.dataset.mood;
        if (mood) this.setMood(mood);
      });
    });

    // 3. Optional Manual Blink Trigger Button
    const btnBlink = document.getElementById('btnTriggerBlink');
    if (btnBlink) {
      btnBlink.addEventListener('click', () => {
        this.setView('cat');
        this.cat.triggerBlink();
      });
    }

    // 4. Motion Simulator Buttons
    const btnArrive = document.getElementById('btnArrive');
    const btnLeave = document.getElementById('btnLeave');
    const btnFast50m = document.getElementById('btnFast50m');
    const btnFast10m = document.getElementById('btnFast10m');

    if (btnArrive && this.motion) btnArrive.onclick = () => this.motion.personArrived();
    if (btnLeave && this.motion) btnLeave.onclick = () => this.motion.personLeft();
    if (btnFast50m && this.motion) btnFast50m.onclick = () => this.motion.fastForward50m();
    if (btnFast10m && this.motion) btnFast10m.onclick = () => this.motion.fastForward10m();

    // 5. APDS-9960 Gesture Controls
    const gUp = document.getElementById('gUp');
    const gDown = document.getElementById('gDown');
    const gLeft = document.getElementById('gLeft');
    const gRight = document.getElementById('gRight');
    const gHover = document.getElementById('gHover');

    if (this.gestures) {
      if (gUp) gUp.onclick = () => this.gestures.swipeUp();
      if (gDown) gDown.onclick = () => this.gestures.swipeDown();
      if (gLeft) gLeft.onclick = () => this.gestures.swipeLeft();
      if (gRight) gRight.onclick = () => this.gestures.swipeRight();
      if (gHover) gHover.onclick = () => this.gestures.hover();
    }

    this.updateViewUI();
    this.updateMoodUI();
  }

  updateViewUI() {
    const btnCat = document.getElementById('btnViewCat');
    const btnDash = document.getElementById('btnViewDashboard');
    const btnGame = document.getElementById('btnViewGame');
    const viewBadge = document.getElementById('currentViewBadge');
    const gameBar = document.getElementById('gameControlsBar');

    if (btnCat) btnCat.classList.toggle('active', this.currentView === 'cat');
    if (btnDash) btnDash.classList.toggle('active', this.currentView === 'dashboard');
    if (btnGame) btnGame.classList.toggle('active', this.currentView === 'game');
    if (gameBar) gameBar.hidden = this.currentView !== 'game';
    if (viewBadge) {
      viewBadge.textContent = this.currentView === 'cat'
        ? 'CAT VIEW'
        : this.currentView === 'game'
          ? 'FISH GAME'
          : 'DASHBOARD VIEW';
    }
  }

  updateMoodUI() {
    document.querySelectorAll('.btn-mood').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mood === this.cat.mood);
    });

    const moodBadge = document.getElementById('activeMoodBadge');
    if (moodBadge) {
      moodBadge.textContent = this.cat.mood.toUpperCase();
    }
  }

  startLoop() {
    const raf = window.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
    const loop = () => {
      this.display.clear();

      if (this.currentView === 'cat') {
        this.cat.render();
      } else if (this.currentView === 'dashboard') {
        this.dashboard.render();
      } else if (this.currentView === 'game' && this.game) {
        this.game.render();
      }

      raf(loop);
    };

    raf(loop);
  }
}

// Attach to window and bootstrap
window.SimulatorApp = SimulatorApp;
document.addEventListener('DOMContentLoaded', () => {
  window.simulatorApp = new SimulatorApp();
});
