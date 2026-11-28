/**
 * gestures.h — PurrPal Optical Gesture & Proximity Engine
 * 
 * Hardware: APDS-9960 (I2C Address 0x39)
 * Features:
 * - Touchless Petting (Mid-Air Hover) -> Purrs & Love Points!
 * - Single Swipe Wave (Fast pass)     -> Habit Check-in & Wink!
 * - Double Wave (High-Five!)          -> Playful Excitement!
 * - Peek-a-Boo (Cover & Sleep)        -> Sleep & Wakeup!
 */

#ifndef PURRPAL_GESTURES_H
#define PURRPAL_GESTURES_H

#include <Arduino.h>
#include <Wire.h>
#include "config.h"

// Abstract Gesture Enumerations
#define GESTURE_NONE        0
#define GESTURE_PETTING     1
#define GESTURE_SWIPE       2
#define GESTURE_HIGH_FIVE   3
#define GESTURE_SLEEP       4
#define GESTURE_WAKEUP      5
#define GESTURE_GAME        6

// APDS-9960 Hardware Registers
#define APDS_REG_ENABLE     0x80
#define APDS_REG_ATIME      0x81
#define APDS_REG_PPULSE     0x8E
#define APDS_REG_CONTROL    0x8F
#define APDS_REG_CDATAL     0x94
#define APDS_REG_CDATAH     0x95
#define APDS_REG_PDATA      0x9C

#ifndef GESTURES_GLOBAL_STATE_DEFINED
#define GESTURES_GLOBAL_STATE_DEFINED
static bool apdsOnline = false;
static uint16_t roomBaselineLight = 100;
static uint16_t lastClearLight = 100;
static unsigned long gestureHandEntryTime = 0;
static unsigned long gestureHandExitTime = 0;
static unsigned long gestureLastWaveTime = 0;
static unsigned long lastApdsRetryTime = 0;
static uint8_t gestureWaveStreak = 0;
static bool gestureIsHandPresent = false;
static bool gestureIsSleeping = false;
static bool gesturePettingFired = false;
#endif

// Function Prototypes
bool initGestures();
int checkGesture();
bool isApdsOnline();
uint16_t getApdsLight();
uint16_t getApdsBaseline();
void recalibrateApds();
uint16_t readClearLightInternal();
uint8_t readProximityInternal();
void writeApdsRegInternal(uint8_t reg, uint8_t val);

inline void calibrateBaselineWithAutoGain() {
  // Start at 4x AGAIN + 4x PGAIN; boost AGAIN to 16x or 64x in dim rooms
  uint8_t gains[3] = { 0x01, 0x02, 0x03 };
  for (int g = 0; g < 3; g++) {
    writeApdsRegInternal(APDS_REG_CONTROL, (uint8_t)(0x08 | gains[g]));
    delay(40);
    long sum = 0;
    for (int i = 0; i < 6; i++) {
      sum += readClearLightInternal();
      delay(30);
    }
    roomBaselineLight = sum / 6;
    if (roomBaselineLight >= 45) break;
  }
  if (roomBaselineLight < 4) roomBaselineLight = 4;
}

inline void recalibrateApds() {
  if (!apdsOnline) return;
  calibrateBaselineWithAutoGain();
  Serial.print(F("[GESTURES] Recalibrated Room Light Baseline: "));
  Serial.println(roomBaselineLight);
}

inline bool initGestures() {
  Serial.print(F("[GESTURES] Initializing APDS-9960 Optical Array at 0x"));
  Serial.println(APDS9960_I2C_ADDR, HEX);

  // Probe I2C address
  Wire.beginTransmission(APDS9960_I2C_ADDR);
  if (Wire.endTransmission() != 0) {
    Serial.println(F("[GESTURES] APDS-9960 not answering on I2C bus."));
    apdsOnline = false;
    return false;
  }

  // Optical + IR Proximity Engine Init
  writeApdsRegInternal(APDS_REG_ENABLE, 0x00);
  delay(10);
  writeApdsRegInternal(APDS_REG_ATIME, 0xF6);   // 27ms integration
  writeApdsRegInternal(APDS_REG_PPULSE, 0x87);  // 8 IR pulses, 16us for proximity air play
  writeApdsRegInternal(APDS_REG_CONTROL, 0x09); // 4x PGAIN + 4x AGAIN
  writeApdsRegInternal(APDS_REG_ENABLE, 0x07);  // Power ON + ALS + Proximity Enable
  delay(50);

  // Auto-calibrate room light baseline with automatic low-light gain boost
  calibrateBaselineWithAutoGain();

  apdsOnline = true;
  Serial.print(F("[GESTURES] APDS-9960 Online! Room Light Baseline: "));
  Serial.println(roomBaselineLight);
  return true;
}

inline bool isApdsOnline() {
  return apdsOnline;
}

inline uint16_t getApdsLight() {
  return lastClearLight;
}

inline uint16_t getApdsBaseline() {
  return roomBaselineLight;
}

/**
 * Non-blocking gesture state machine
 * Returns GESTURE_NONE, GESTURE_PETTING, GESTURE_SWIPE, GESTURE_HIGH_FIVE, or GESTURE_SLEEP
 */
inline int checkGesture() {
  unsigned long now = millis();
  if (!apdsOnline) {
    if (now - lastApdsRetryTime >= 3000UL) {
      lastApdsRetryTime = now;
      initGestures();
    }
    return GESTURE_NONE;
  }

  uint16_t light = readClearLightInternal();
  lastClearLight = light;
  uint16_t shadowThreshold = (roomBaselineLight * 50) / 100;
  if (shadowThreshold < 2) shadowThreshold = 2;

  bool handDetectedNow = (light <= shadowThreshold);

  if (handDetectedNow) {
    if (!gestureIsHandPresent) {
      if (now - gestureHandExitTime >= 220) {
        gestureIsHandPresent = true;
        gesturePettingFired = false;
        gestureHandEntryTime = now;
      }
    } else {
      unsigned long hoverDuration = now - gestureHandEntryTime;
      if (hoverDuration > 1800) {
        if (!gestureIsSleeping) {
          gestureIsSleeping = true;
          return GESTURE_SLEEP;
        }
      } else if (hoverDuration > 650 && !gesturePettingFired) {
        gesturePettingFired = true;
        if (gestureIsSleeping) {
          gestureIsSleeping = false;
          return GESTURE_WAKEUP;
        }
        return GESTURE_PETTING;
      }
    }
  } else {
    if (gestureIsHandPresent) {
      unsigned long waveDuration = now - gestureHandEntryTime;
      gestureIsHandPresent = false;
      gesturePettingFired = false;
      gestureHandExitTime = now;

      if (waveDuration >= 60 && waveDuration <= 600) {
        if (gestureIsSleeping) {
          gestureIsSleeping = false;
          gestureWaveStreak = 0;
          return GESTURE_WAKEUP;
        }
        if (gestureLastWaveTime > 0 && (now - gestureLastWaveTime) >= 240 && (now - gestureLastWaveTime) <= 1150) {
          gestureWaveStreak++;
        } else {
          gestureWaveStreak = 1;
        }
        gestureLastWaveTime = now;

        if (gestureWaveStreak >= 3) {
          gestureWaveStreak = 0;
          gestureLastWaveTime = 0;
          return GESTURE_GAME;
        } else if (gestureWaveStreak == 2) {
          return GESTURE_HIGH_FIVE;
        } else {
          return GESTURE_SWIPE;
        }
      }
    }
  }

  return GESTURE_NONE;
}

inline uint8_t readProximityInternal() {
  Wire.beginTransmission(APDS9960_I2C_ADDR);
  Wire.write(APDS_REG_PDATA);
  Wire.endTransmission();
  Wire.requestFrom((uint8_t)APDS9960_I2C_ADDR, (uint8_t)1);
  if (Wire.available() >= 1) {
    return Wire.read();
  }
  return 0;
}

inline uint16_t readClearLightInternal() {
  Wire.beginTransmission(APDS9960_I2C_ADDR);
  Wire.write(APDS_REG_CDATAL);
  Wire.endTransmission();
  Wire.requestFrom((uint8_t)APDS9960_I2C_ADDR, (uint8_t)2);
  if (Wire.available() >= 2) {
    uint8_t l = Wire.read();
    uint8_t h = Wire.read();
    return (h << 8) | l;
  }
  return 0;
}

inline void writeApdsRegInternal(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(APDS9960_I2C_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

#endif // PURRPAL_GESTURES_H
