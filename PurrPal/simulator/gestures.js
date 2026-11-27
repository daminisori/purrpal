/**
 * PurrPal Simulator — gestures.js
 * APDS-9960 Optical Gesture D-Pad Simulation.
 */

class GestureController {
  constructor(catExpressions, onLogTask) {
    this.cat = catExpressions;
    this.onLogTask = onLogTask;
  }

  swipeUp() {
    this.cat.setMood('excited');
    if (this.onLogTask) this.onLogTask();
    console.log('[GESTURE] SWIPE UP -> +1 Done');
  }

  swipeDown() {
    this.cat.setMood('happy');
    console.log('[GESTURE] SWIPE DOWN -> Reset view');
  }

  swipeRight() {
    this.cat.setMood('curious');
    console.log('[GESTURE] SWIPE RIGHT -> Next habit');
  }

  swipeLeft() {
    this.cat.setMood('curious');
    console.log('[GESTURE] SWIPE LEFT -> Prev habit');
  }

  hover() {
    this.cat.setMood('excited');
    console.log('[GESTURE] HOVER -> Petting cat / purr');
  }
}

window.GestureController = GestureController;
