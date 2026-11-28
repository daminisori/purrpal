/**
 * PurrPal Simulator — motionSimulator.js
 * Simulates PIR Human Body Heat Motion & Sitting Duration.
 */

class MotionSimulator {
  constructor(catExpressions) {
    this.cat = catExpressions;
    this.isSitting = true;
    this.sittingSeconds = 0;
    this.idleSeconds = 0;
    this.sedentaryThreshold = 50 * 60; // 50 mins
    this.sleepThreshold = 10 * 60;     // 10 mins

    this.timer = setInterval(() => this.tick(), 1000);
  }

  tick() {
    if (this.isSitting) {
      this.sittingSeconds++;
      this.idleSeconds = 0;
      if (this.sittingSeconds >= this.sedentaryThreshold) {
        this.cat.setMood('cranky');
      }
    } else {
      this.idleSeconds++;
      this.sittingSeconds = 0;
      if (this.idleSeconds >= this.sleepThreshold) {
        this.cat.setMood('sleepy');
      }
    }
    this.updateUI();
  }

  personArrived() {
    this.isSitting = true;
    this.idleSeconds = 0;
    if (this.cat.studySecondsLeft > 0) {
      this.cat.setMood('study');
    } else if (this.cat.mood === 'sleepy') {
      this.cat.setMood('curious');
    }
    window.simulatorApp?.updateMoodUI?.();
    this.updateUI();
  }

  personLeft() {
    this.isSitting = false;
    this.sittingSeconds = 0;
    if (this.cat.studySecondsLeft > 0) {
      this.cat.setMood('cranky');
      window.simulatorApp?.updateMoodUI?.();
    }
    this.updateUI();
  }

  fastForward50m() {
    this.isSitting = true;
    this.sittingSeconds = this.sedentaryThreshold;
    this.cat.setMood('cranky');
    this.updateUI();
  }

  fastForward10m() {
    this.isSitting = false;
    this.idleSeconds = this.sleepThreshold;
    this.cat.setMood('sleepy');
    this.updateUI();
  }

  updateUI() {
    const sitEl = document.getElementById('sittingTime');
    const idleEl = document.getElementById('idleTime');
    const statusEl = document.getElementById('pirStatus');

    if (sitEl) {
      const m = Math.floor(this.sittingSeconds / 60);
      const s = this.sittingSeconds % 60;
      sitEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (idleEl) {
      const m = Math.floor(this.idleSeconds / 60);
      const s = this.idleSeconds % 60;
      idleEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    if (statusEl) {
      statusEl.textContent = this.isSitting ? 'DETECTED' : 'AWAY';
      statusEl.className = this.isSitting ? 'badge-green' : 'badge-gray';
    }
  }
}

window.MotionSimulator = MotionSimulator;
