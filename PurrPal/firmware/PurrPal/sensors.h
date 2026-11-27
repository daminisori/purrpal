/**
 * sensors.h — PIR Motion Sensor, Ergonomic Sitting Timers & Buzzer Tones
 */

#ifndef PURRPAL_SENSORS_H
#define PURRPAL_SENSORS_H

#include <Arduino.h>

int pirPin = 14;
int buzzerPin = 16;
int buttonPin = 13;

bool isUserPresent = false;
unsigned long sittingStartMillis = 0;
unsigned long lastMotionMillis = 0;

const unsigned long SEDENTARY_LIMIT = 50UL * 60UL * 1000UL; // 50 minutes
const unsigned long AWAY_SLEEP_LIMIT = 10UL * 60UL * 1000UL; // 10 minutes

void initSensors(int pir, int buzzer, int button) {
  pirPin = pir;
  buzzerPin = buzzer;
  buttonPin = button;

  pinMode(pirPin, INPUT);
  pinMode(buzzerPin, OUTPUT);
  pinMode(buttonPin, INPUT_PULLUP);
  digitalWrite(buzzerPin, LOW);

  sittingStartMillis = millis();
  lastMotionMillis = millis();
}

void triggerPurr() {
  // Rapid low-frequency buzzer clicks simulating a cat purr
  for (int i = 0; i < 4; i++) {
    digitalWrite(buzzerPin, HIGH);
    delayMicroseconds(400);
    digitalWrite(buzzerPin, LOW);
    delayMicroseconds(600);
  }
}

void updateSensors(unsigned long currentMillis) {
  int pirVal = digitalRead(pirPin);

  if (pirVal == HIGH) {
    if (!isUserPresent) {
      isUserPresent = true;
      sittingStartMillis = currentMillis;
      Serial.println(F("[PIR] User arrived at desk."));
    }
    lastMotionMillis = currentMillis;

    // Check 50-minute sitting limit
    if (currentMillis - sittingStartMillis >= SEDENTARY_LIMIT) {
      Serial.println(F("[PIR] Sedentary warning: Seated > 50 mins!"));
      // Trigger cranky alert
    }
  } else {
    // No motion: Check 10-minute away sleep limit
    if (isUserPresent && (currentMillis - lastMotionMillis >= AWAY_SLEEP_LIMIT)) {
      isUserPresent = false;
      Serial.println(F("[PIR] Inactivity timeout: Going to sleep..."));
    }
  }
}

#endif // PURRPAL_SENSORS_H
