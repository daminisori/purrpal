/**
 * companion.h — EEPROM Persistence, Wi-Fi Credentials, Bond XP & Pomodoro Timer
 * 
 * Target: ESP8266 NodeMCU
 * Features:
 * - Non-volatile Flash EEPROM storage (custom habit names, targets, counts, Bond XP & Wi-Fi STA)
 * - Bond XP & Companion Leveling System
 * - Non-blocking Pomodoro Focus Sprint Timer (25m Study / 20s Demo)
 */

#ifndef PURRPAL_COMPANION_H
#define PURRPAL_COMPANION_H

#include <Arduino.h>
#include <EEPROM.h>
#include "tasks.h"

#define EEPROM_MAGIC 0x5055

struct PurrPalSaveData {
  uint16_t magic;
  int counts[HABIT_COUNT];
  int targets[HABIT_COUNT];
  char names[HABIT_COUNT][12];
  int xp;
  char petName[12];
  char wifiSsid[33];
  char wifiPass[65];
};

#ifndef COMPANION_GLOBAL_STATE_DEFINED
#define COMPANION_GLOBAL_STATE_DEFINED
static int bondXP = 15;
static char savedPetName[12] = "MOCHI";
static char savedWifiSsid[33] = "";
static char savedWifiPass[65] = "";
static bool focusRunning = false;
static unsigned long focusEndMillis = 0;
static unsigned long focusTotalSec = 0;
#endif

inline void saveCompanionState() {
  PurrPalSaveData data;
  memset(&data, 0, sizeof(data));
  data.magic = EEPROM_MAGIC;
  for (int i = 0; i < HABIT_COUNT; i++) {
    data.counts[i] = habitList[i].current;
    data.targets[i] = habitList[i].target;
    strncpy(data.names[i], habitList[i].name, 11);
  }
  data.xp = bondXP;
  strncpy(data.petName, savedPetName, 11);
  strncpy(data.wifiSsid, savedWifiSsid, 32);
  strncpy(data.wifiPass, savedWifiPass, 64);
  EEPROM.put(0, data);
  EEPROM.commit();
}

inline void setPetName(const String& rawName) {
  String clean = rawName;
  int paren = clean.indexOf('(');
  if (paren > 0) clean = clean.substring(0, paren);
  clean.trim();
  clean.toUpperCase();
  if (clean.length() == 0) clean = "MOCHI";
  if (clean.length() > 8) clean = clean.substring(0, 8);
  memset(savedPetName, 0, sizeof(savedPetName));
  clean.toCharArray(savedPetName, 9);
  saveCompanionState();
}

inline void saveWifiCredentials(const String& ssid, const String& pass) {
  memset(savedWifiSsid, 0, sizeof(savedWifiSsid));
  memset(savedWifiPass, 0, sizeof(savedWifiPass));
  ssid.toCharArray(savedWifiSsid, 32);
  pass.toCharArray(savedWifiPass, 64);
  saveCompanionState();
  Serial.print(F("[EEPROM] Saved Wi-Fi STA SSID: "));
  Serial.println(savedWifiSsid);
}

inline void initCompanionStorage() {
  EEPROM.begin(512);
  PurrPalSaveData data;
  EEPROM.get(0, data);

  if (data.magic == EEPROM_MAGIC) {
    for (int i = 0; i < HABIT_COUNT; i++) {
      data.names[i][11] = '\0';
      int t = (data.targets[i] >= 1 && data.targets[i] <= 99) ? data.targets[i] : habitList[i].target;
      int c = (data.counts[i] >= 0 && data.counts[i] <= t) ? data.counts[i] : 0;
      if (strlen(data.names[i]) > 0) {
        setHabitSlot(i, String(data.names[i]), c, t);
      } else {
        habitList[i].target = t;
        habitList[i].current = c;
        habitList[i].isCompleted = (c >= t);
      }
    }
    if (data.xp >= 0 && data.xp < 100000) {
      bondXP = data.xp;
    }
    data.petName[11] = '\0';
    if (strlen(data.petName) > 0) {
      strncpy(savedPetName, data.petName, 11);
    }
    data.wifiSsid[32] = '\0';
    data.wifiPass[64] = '\0';
    strncpy(savedWifiSsid, data.wifiSsid, 32);
    strncpy(savedWifiPass, data.wifiPass, 64);
    Serial.print(F("[EEPROM] Restored custom habits & Bond XP: "));
    Serial.println(bondXP);
  } else {
    saveCompanionState();
    Serial.println(F("[EEPROM] Initialized fresh non-volatile storage."));
  }
}

inline void resetCompanionDay() {
  for (int i = 0; i < HABIT_COUNT; i++) {
    habitList[i].current = 0;
    habitList[i].isCompleted = false;
  }
  saveCompanionState();
  Serial.println(F("[EEPROM] Daily habit counters reset to 0."));
}

inline void addBondXP(int amount) {
  bondXP += amount;
  saveCompanionState();
}

inline int getBondLevel() {
  return 1 + (bondXP / 50);
}

inline const char* getBondTitle() {
  int lvl = getBondLevel();
  if (lvl <= 1) return "Shy Kitten";
  if (lvl == 2) return "Desk Buddy";
  if (lvl == 3) return "Cozy Scholar";
  if (lvl == 4) return "Focus Ninja";
  return "Zen Master";
}

inline void startFocusTimer(unsigned long seconds) {
  focusRunning = true;
  focusTotalSec = seconds;
  focusEndMillis = millis() + (seconds * 1000UL);
}

inline void stopFocusTimer() {
  focusRunning = false;
}

inline bool isFocusRunning() {
  return focusRunning;
}

inline unsigned long getFocusRemainingSec() {
  if (!focusRunning) return 0;
  long rem = (long)(focusEndMillis - millis());
  if (rem <= 0) return 0;
  return (unsigned long)(rem + 999) / 1000UL;
}

inline bool checkFocusCompleted(unsigned long now) {
  if (focusRunning && (long)(now - focusEndMillis) >= 0) {
    focusRunning = false;
    addBondXP(25);
    return true;
  }
  return false;
}

#endif // PURRPAL_COMPANION_H
