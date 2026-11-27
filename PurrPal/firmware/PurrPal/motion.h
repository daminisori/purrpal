/**
 * motion.h — PIR Motion Sensing & Activity Sleep Machine
 * 
 * Hardware: HC-SR501 / AM312 Passive Infrared Sensor
 * Pin: D5 (GPIO14) Digital Input
 * 
 * =============================================================================
 * SENSOR REALITIES & HONEST ENGINEERING DOCUMENTATION:
 * =============================================================================
 * - PIR sensors detect DIFFERENTIAL infrared changes (motion of warm bodies across
 *   pyroelectric sensor quadrants).
 * - PIR CANNOT reliably detect a completely motionless human sitting still at a desk.
 *   If a student sits quietly reading or coding without significant arm/body movement,
 *   the PIR output will naturally drop LOW after its hardware trigger time.
 * - THEREFORE, PurrPal uses PIR as an "Activity & Absence Tracker":
 *     1. Wakes the companion upon initial motion arrival (transitions to Curious/Happy).
 *     2. Enters sleep mode when NO motion pings occur for >10 minutes (user left desk).
 *     3. Tracks active study duration based on periodic activity pings, rather than
 *        claiming infallible continuous static seat detection.
 * =============================================================================
 */

#ifndef PURRPAL_MOTION_H
#define PURRPAL_MOTION_H

#include <Arduino.h>
#include "config.h"
#include "animations.h"

#ifndef MOTION_GLOBAL_STATE_DEFINED
#define MOTION_GLOBAL_STATE_DEFINED
static bool userActiveAtDesk = false;
static unsigned long sessionStartTime = 0;
static unsigned long lastMotionSeenTime = 0;
static bool sedentaryAlertGiven = false;
static bool pirPinHighNow = false;
static bool lastPirPinHigh = false;
#endif

// Function Prototypes
void initMotion();
void updateMotion(unsigned long currentMillis);
bool isUserActive();
bool isPirPinHigh();
unsigned long getSessionMinutes();
unsigned long getIdleMinutes();

inline void initMotion() {
  pinMode(PIN_PIR_OUT, INPUT);
  pinMode(14, INPUT); // NodeMCU D5 dual-pin safety
  sessionStartTime = millis();
  lastMotionSeenTime = millis();
  userActiveAtDesk = true;
  sedentaryAlertGiven = false;
  pirPinHighNow = false;
  lastPirPinHigh = false;
  Serial.println(F("[PIR] Motion sensor initialized (active on D0 and D5)."));
}

inline void updateMotion(unsigned long currentMillis) {
  // Support both D0 (GPIO16) and D5 (GPIO14)
  pirPinHighNow = (digitalRead(PIN_PIR_OUT) == HIGH) || (digitalRead(14) == HIGH);

  if (pirPinHighNow) {
    lastMotionSeenTime = currentMillis;

    // Fresh rising edge (LOW -> HIGH)
    bool risingEdge = !lastPirPinHigh;

    // Transition from Inactive/Sleep to Active, or perk up on fresh motion
    if (!userActiveAtDesk || currentMood == MOOD_SLEEPY) {
      userActiveAtDesk = true;
      sessionStartTime = currentMillis;
      sedentaryAlertGiven = false;
      Serial.println(F("[PIR] Motion detected! Waking companion from sleep."));
      setMood(MOOD_CURIOUS, true, 3500);
    } else if (risingEdge && currentMood == MOOD_HAPPY) {
      Serial.println(F("[PIR] Fresh motion pulse -> Curious (!?)"));
      setMood(MOOD_CURIOUS, true, 2200);
    }

    // Check 50-minute continuous session threshold
    if (!sedentaryAlertGiven && (currentMillis - sessionStartTime >= SEDENTARY_ALERT_MS)) {
      sedentaryAlertGiven = true;
      Serial.println(F("[PIR] 50-minute active study session milestone reached. Suggesting break."));
      setMood(MOOD_CRANKY);
    }
  } else {
    // Pin is LOW (No active motion right now)
    // Check if inactivity has exceeded departure limit
    if (userActiveAtDesk && (currentMillis - lastMotionSeenTime >= INACTIVITY_SLEEP_MS)) {
      userActiveAtDesk = false;
      sedentaryAlertGiven = false;
      Serial.println(F("[PIR] Inactivity timeout: Companion going to sleep."));
      setMood(MOOD_SLEEPY);
    }
  }

  lastPirPinHigh = pirPinHighNow;
}

inline bool isUserActive() {
  return userActiveAtDesk;
}

inline bool isPirPinHigh() {
  return pirPinHighNow;
}

inline unsigned long getSessionMinutes() {
  if (!userActiveAtDesk) return 0;
  return (millis() - sessionStartTime) / 60000UL;
}

inline unsigned long getIdleMinutes() {
  if (userActiveAtDesk) return 0;
  return (millis() - lastMotionSeenTime) / 60000UL;
}

#endif // PURRPAL_MOTION_H
