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

    const totalCurrent = this.habits.water.current + this.habits.eyeRest.current + this.habits.posture.current;
    const totalTarget = this.habits.water.target + this.habits.eyeRest.target + this.habits.posture.target;
    const pct = Math.round((totalCurrent / totalTarget) * 100);

    d.drawText(4, 2, 'TASKS');
    d.drawText(74, 2, `${totalCurrent}/${totalTarget} ${pct}%`);
    d.drawHLine(0, 11, d.width);

    d.drawText(8, 17, this.habits.water.name);
    d.drawProgressBar(64, 17, 36, 7, this.habits.water.current, this.habits.water.target);
    d.drawText(103, 17, `${this.habits.water.current}/${this.habits.water.target}`);

    d.drawText(8, 32, this.habits.eyeRest.name);
    d.drawProgressBar(64, 32, 36, 7, this.habits.eyeRest.current, this.habits.eyeRest.target);
    d.drawText(103, 32, `${this.habits.eyeRest.current}/${this.habits.eyeRest.target}`);

    d.drawText(8, 47, this.habits.posture.name);
    d.drawProgressBar(64, 47, 36, 7, this.habits.posture.current, this.habits.posture.target);
    d.drawText(103, 47, `${this.habits.posture.current}/${this.habits.posture.target}`);
  }
}

window.DashboardView = DashboardView;
