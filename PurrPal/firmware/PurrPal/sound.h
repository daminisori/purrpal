/**
 * sound.h — Active Buzzer Audio Feedback Engine & Electrical Guidelines
 * 
 * Hardware: 3.3V / 5V Active Buzzer
 * Pin: D0 (GPIO16) Output
 * 
 * =============================================================================
 * ELECTRICAL SPECIFICATION & DRIVE CONSIDERATIONS:
 * =============================================================================
 * - ESP8266 GPIO pins have an absolute maximum sink/source rating of 12mA.
 * - Standard 3.3V mini active buzzers typically draw 10mA to 15mA.
 * - If using a high-output 5V active buzzer, do NOT draw >12mA directly from GPIO16.
 *   Instead, use a low-cost NPN transistor (e.g., 2N2222, BC547, or 2N3904):
 *     - Base -> 1k Ohm resistor -> GPIO 16
 *     - Collector -> Buzzer Negative (-) pin
 *     - Emitter -> GND
 *     - Buzzer Positive (+) -> 5V VIN Rail
 *   This ensures optical isolation and zero risk of over-current on the ESP8266.
 * =============================================================================
 */

#ifndef PURRPAL_SOUND_H
#define PURRPAL_SOUND_H

#include <Arduino.h>
#include "config.h"

// Non-blocking sound state
#ifndef SOUND_GLOBAL_STATE_DEFINED
#define SOUND_GLOBAL_STATE_DEFINED
static bool isSoundPlaying = false;
static unsigned long soundStartMillis = 0;
static unsigned long soundDurationMillis = 0;
#endif

// Function Prototypes
void initSound();
void updateSound(unsigned long currentMillis);
void triggerChirp();
void triggerPurr();
void triggerAlertTone();
void triggerCelebrateTone();
void triggerStudySessionEndTone();

inline void initSound() {
#if SOUND_ENABLED
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
  isSoundPlaying = false;
  Serial.print(F("[SOUND] Active buzzer initialized on GPIO"));
  Serial.print(PIN_BUZZER);
  Serial.println(F(". Study end tone active!"));
#else
  Serial.println(F("[SOUND] Buzzer muted (Calm Technology Mode)."));
#endif
}

/**
 * Non-blocking sound scheduler
 * Ensures buzzer pin is safely pulled LOW when tone duration expires
 */
inline void updateSound(unsigned long currentMillis) {
#if SOUND_ENABLED
  if (isSoundPlaying && (currentMillis - soundStartMillis >= soundDurationMillis)) {
    digitalWrite(PIN_BUZZER, LOW);
    isSoundPlaying = false;
  }
#endif
}

/**
 * Single rapid confirmation chirp (20ms non-blocking)
 */
inline void triggerChirp() {
#if SOUND_ENABLED
  digitalWrite(PIN_BUZZER, HIGH);
  soundStartMillis = millis();
  soundDurationMillis = 20;
  isSoundPlaying = true;
#endif
}

/**
 * Double alert tone for breaks and reminders
 */
inline void triggerAlertTone() {
#if SOUND_ENABLED
  digitalWrite(PIN_BUZZER, HIGH);
  delay(30);
  digitalWrite(PIN_BUZZER, LOW);
  delay(30);
  digitalWrite(PIN_BUZZER, HIGH);
  delay(30);
  digitalWrite(PIN_BUZZER, LOW);
#endif
}

/**
 * Cat Purring: Rapid microsecond clicks mimicking cat vibration
 * (Uses microsecond delays totaling only ~6ms, virtually invisible to scheduler)
 */
inline void triggerPurr() {
#if SOUND_ENABLED
  for (int p = 0; p < 8; p++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delayMicroseconds(350);
    digitalWrite(PIN_BUZZER, LOW);
    delayMicroseconds(650);
  }
#endif
}

/**
 * Cheerful triple chirp when all daily targets are achieved
 */
inline void triggerCelebrateTone() {
#if SOUND_ENABLED
  for (int i = 0; i < 3; i++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delay(25);
    digitalWrite(PIN_BUZZER, LOW);
    delay(30);
  }
#endif
}

/**
 * Distinctive Victory Chime when a Study/Focus Session finishes:
 * 3-pulse crescendo (Beep -> Beep -> Long Triumph Chime)
 */
inline void triggerStudySessionEndTone() {
#if SOUND_ENABLED
  // Beep 1
  digitalWrite(PIN_BUZZER, HIGH);
  delay(60);
  digitalWrite(PIN_BUZZER, LOW);
  delay(50);
  // Beep 2
  digitalWrite(PIN_BUZZER, HIGH);
  delay(60);
  digitalWrite(PIN_BUZZER, LOW);
  delay(50);
  // Beep 3: Extended victory pulse
  digitalWrite(PIN_BUZZER, HIGH);
  delay(180);
  digitalWrite(PIN_BUZZER, LOW);
#endif
}

#endif // PURRPAL_SOUND_H
