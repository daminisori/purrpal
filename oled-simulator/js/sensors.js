/**
 * PurrPal Module 3: Motion Sensor & Gesture Simulator
 * Simulates PIR Human Body Heat Presence & APDS-9960 Optical 4-Way Gestures.
 */

class MotionSensorSimulator {
  constructor() {
    this.pirState = 'DETECTED'; // 'DETECTED' (at desk) or 'IDLE' (away)
    this.sittingSeconds = 0;    // Continuous time sitting at desk
    this.idleSeconds = 0;       // Time since user stepped away
    this.sedentaryThreshold = 50 * 60; // 50 minutes in seconds
    this.idleSleepThreshold = 10 * 60; // 10 minutes in seconds
    
    this.clockTimer = null;
    this.startHardwareSimulation();
  }

  startHardwareSimulation() {
    this.clockTimer = setInterval(() => {
      if (this.pirState === 'DETECTED') {
        this.sittingSeconds++;
        this.idleSeconds = 0;

        // Check 50-minute ergonomic sedentary limit
        if (this.sittingSeconds === this.sedentaryThreshold) {
          window.PurrBus.emit('SENSOR_SEDENTARY_ALERT');
          window.PurrBus.emit('UI_LOG', '[PIR] Sedentary Warning: Seated > 50 mins! Time to stretch (=ಠ_ಠ=)');
        }
      } else {
        this.idleSeconds++;
        this.sittingSeconds = 0;

        // Check 10-minute away auto-sleep limit
        if (this.idleSeconds === this.idleSleepThreshold) {
          window.PurrBus.emit('SENSOR_IDLE_TIMEOUT');
          window.PurrBus.emit('UI_LOG', '[PIR] Inactivity Timeout (> 10m away): PurrPal going to sleep (= - . - =)..zZ');
        }
      }
      this.broadcastTelemetry();
    }, 1000);
  }

  // --- PIR Actions ---
  triggerPersonArrived() {
    this.pirState = 'DETECTED';
    this.idleSeconds = 0;
    window.PurrBus.emit('SENSOR_MOTION_DETECTED');
    window.PurrBus.emit('UI_LOG', '[PIR OUT: HIGH] Human body heat motion detected at desk.');
    this.broadcastTelemetry();
  }

  triggerPersonLeft() {
    this.pirState = 'IDLE';
    this.sittingSeconds = 0;
    window.PurrBus.emit('SENSOR_PERSON_LEFT');
    window.PurrBus.emit('UI_LOG', '[PIR OUT: LOW] No human movement. Inactivity timer running.');
    this.broadcastTelemetry();
  }

  fastForwardSitting50m() {
    this.pirState = 'DETECTED';
    this.sittingSeconds = this.sedentaryThreshold;
    window.PurrBus.emit('SENSOR_SEDENTARY_ALERT');
    window.PurrBus.emit('UI_LOG', '[SIMULATION] Fast-Forwarded sitting time to 50:00 (Posture Alert Triggered)');
    this.broadcastTelemetry();
  }

  fastForwardIdle10m() {
    this.pirState = 'IDLE';
    this.idleSeconds = this.idleSleepThreshold;
    this.sittingSeconds = 0;
    window.PurrBus.emit('SENSOR_IDLE_TIMEOUT');
    window.PurrBus.emit('UI_LOG', '[SIMULATION] Fast-Forwarded away time to 10:00 (Sleep Mode Triggered)');
    this.broadcastTelemetry();
  }

  resetTimers() {
    this.sittingSeconds = 0;
    this.idleSeconds = 0;
    this.broadcastTelemetry();
  }

  // --- APDS-9960 Optical Gestures ---
  sendGesture(gestureType) {
    // Types: 'SWIPE_UP', 'SWIPE_DOWN', 'SWIPE_LEFT', 'SWIPE_RIGHT', 'HOVER'
    window.PurrBus.emit('SENSOR_GESTURE', gestureType);
    window.PurrBus.emit('UI_LOG', `[APDS-9960 INT: LOW] Hardware Gesture Decoded: ${gestureType}`);
  }

  broadcastTelemetry() {
    window.PurrBus.emit('SENSOR_TELEMETRY', {
      pirState: this.pirState,
      sittingSeconds: this.sittingSeconds,
      idleSeconds: this.idleSeconds
    });
  }
}

window.MotionSensorSimulator = MotionSensorSimulator;
