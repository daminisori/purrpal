/**
 * PurrPal Simulator — dashboard.js
 * 
 * Compact 128x64 OLED Dashboard View.
 * Displays:
 *   - Water Intake: 3/8
 *   - Eye Rest Breaks: 2/6
 *   - Posture Stretches: 1/4
 *   - Visual progress bars & aggregate completion
 */

class DashboardView {
  constructor(display) {
    this.d = display;
    this.reset();
  }

  reset() {
    this.habits = {
      water: { name: 'WATER', current: 3, target: 8 },
      eyeRest: { name: 'EYE REST', current: 2, target: 6 },
      posture: { name: 'POSTURE', current: 1, target: 4 }
    };
    this.timeStr = '14:20';
  }

  incrementHabit(key) {
    if (this.habits[key]) {
      this.habits[key].current = Math.min(this.habits[key].target, this.habits[key].current + 1);
    }
  }

  render() {
    const d = this.d;

    // Header Bar with Title & Clock
    d.drawText(4, 3, 'PURRPAL HABITS');
    d.drawText(94, 3, this.timeStr);
    d.drawHLine(0, 12, d.width);

    // Indicator 1: WATER (3/8)
    d.drawText(4, 16, 'WATER');
    d.drawProgressBar(56, 16, 42, 7, this.habits.water.current, this.habits.water.target);
    d.drawText(102, 16, `${this.habits.water.current}/${this.habits.water.target}`);

    // Indicator 2: EYE REST (2/6)
    d.drawText(4, 28, 'EYE REST');
    d.drawProgressBar(56, 28, 42, 7, this.habits.eyeRest.current, this.habits.eyeRest.target);
    d.drawText(102, 28, `${this.habits.eyeRest.current}/${this.habits.eyeRest.target}`);

    // Indicator 3: POSTURE (1/4)
    d.drawText(4, 40, 'POSTURE');
    d.drawProgressBar(56, 40, 42, 7, this.habits.posture.current, this.habits.posture.target);
    d.drawText(102, 40, `${this.habits.posture.current}/${this.habits.posture.target}`);

    // Footer Summary Bar
    d.drawHLine(0, 50, d.width);
    const totalCurrent = this.habits.water.current + this.habits.eyeRest.current + this.habits.posture.current;
    const totalTarget = this.habits.water.target + this.habits.eyeRest.target + this.habits.posture.target;
    const pct = Math.round((totalCurrent / totalTarget) * 100);

    d.drawText(4, 54, `DONE: ${totalCurrent}/${totalTarget} (${pct}%)`);
    d.drawText(98, 54, 'ACTIVE');
  }
}

window.DashboardView = DashboardView;
