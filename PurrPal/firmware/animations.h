/**
 * animations.h — 7 Mood States, Organic Blinking Engine & OLED Scene Coordinator
 * 
 * Target: SSD1306 Framebuffer
 * 
 * Features:
 * - 7 Finite State Machine Moods: Happy, Curious, Excited, Cranky, Sleepy, Thirsty, Celebrate.
 * - Non-blocking organic eye blinking via pseudo-randomized millis() scheduling.
 * - Non-blocking mood timeouts (e.g. temporary celebration reverting to happy).
 * - Multi-view rendering: VIEW_CAT (with live task HUD) and VIEW_DASHBOARD.
 */

#ifndef PURRPAL_ANIMATIONS_H
#define PURRPAL_ANIMATIONS_H

#include <Arduino.h>
#include "display.h"
#include "cat.h"
#include "tasks.h"
#include "companion.h"

#ifndef A0
#define A0 17
#endif

// 7 Cat Mood States
enum CatMood {
  MOOD_HAPPY,     // Calm & cozy loaf cat (baseline state)
  MOOD_CURIOUS,   // Wide open round eyes & "!?" (motion detected / user arrived)
  MOOD_EXCITED,   // Chevrons ><, wagging tail, purrs (+1 habit logged)
  MOOD_CRANKY,    // Slanted angry brows, alert (50m active session break)
  MOOD_SLEEPY,    // Closed horizontal slits, floating z's (10m user departure)
  MOOD_THIRSTY,   // Droopy sad eyes, water droplet & glass (habit overdue)
  MOOD_CELEBRATE  // Paws up in air \O/, hearts, sparkles (daily targets reached!)
};

#define MOOD_SLEEPING MOOD_SLEEPY

// 2 Primary View Modes
enum DisplayView {
  VIEW_CAT,
  VIEW_DASHBOARD
};

#ifndef ANIMATIONS_GLOBAL_STATE_DEFINED
#define ANIMATIONS_GLOBAL_STATE_DEFINED
static CatMood currentMood = MOOD_HAPPY;
static DisplayView currentView = VIEW_CAT;
static bool isBlinking = false;
static unsigned long blinkTimer = 0;
static unsigned long nextBlinkInterval = 2500;
static unsigned long moodTimer = 0;
static bool isTemporaryMood = false;
static uint32_t animTick = 0;
#endif

// Function Prototypes
void setMood(CatMood newMood, bool temporary = false, unsigned long durationMs = 3000);
void toggleDisplayView();
void setDisplayView(DisplayView view);
void updateAnimations(unsigned long currentMillis);
void renderCurrentScene();

inline void setMood(CatMood newMood, bool temporary, unsigned long durationMs) {
  currentMood = newMood;
  isTemporaryMood = temporary;
  if (temporary) {
    moodTimer = millis() + durationMs;
  }
}

inline void toggleDisplayView() {
  currentView = (currentView == VIEW_CAT) ? VIEW_DASHBOARD : VIEW_CAT;
  Serial.print(F("[VIEW] Display switched to: "));
  Serial.println(currentView == VIEW_CAT ? F("CAT VIEW") : F("DASHBOARD VIEW"));
}

inline void setDisplayView(DisplayView view) {
  currentView = view;
}

/**
 * Non-blocking animation and organic eye-blink state machine
 */
inline void updateAnimations(unsigned long currentMillis) {
  animTick++;

  // 1. Organic Blink Machine (Blink duration 160ms, interval 2.2s - 4.7s)
  if (!isBlinking && (currentMillis - blinkTimer >= nextBlinkInterval)) {
    isBlinking = true;
    blinkTimer = currentMillis;
  } else if (isBlinking && (currentMillis - blinkTimer >= 160)) {
    isBlinking = false;
    blinkTimer = currentMillis;
    // Organic jitter using ESP8266 ADC noise
    nextBlinkInterval = 2200 + (analogRead(A0) % 2500);
  }

  // 2. Revert temporary mood states back to Happy baseline
  if (isTemporaryMood && (currentMillis >= moodTimer)) {
    isTemporaryMood = false;
    currentMood = MOOD_HAPPY;
  }
}

inline void renderCurrentScene() {
  if (!oledOnline) return;

  clearDisplayBuffer();

  // Route 1: Dashboard View
  if (currentView == VIEW_DASHBOARD) {
    renderHabitsDashboard();
    flushDisplay();
    return;
  }

  // Route 2: Cat View with Selected Task HUD
  drawIconPaw(4, 2);
  bool pirLive = (digitalRead(PIN_PIR_OUT) == HIGH) || (digitalRead(14) == HIGH);
  drawHeader("PURRPAL", pirLive ? "PIR!" : (isBlinking ? "BLINK" : "ACTIVE"));
  drawIconPaw(116, 2);

  switch (currentMood) {
    case MOOD_HAPPY:
      drawLoafCat(32, 36, true, isBlinking);
      drawIconSparkle(16, 18);
      drawIconHeart(86, 20);
      drawIconSparkle(76, 28);
      break;

    case MOOD_CURIOUS:
      drawUprightCat(48, 28, "curious", isBlinking);
      drawIconSparkle(18, 18);
      display.setCursor(86, 18); display.print(F("!?"));
      break;

    case MOOD_EXCITED: {
      int16_t tail = (animTick % 4 < 2) ? 2 : -2;
      drawUprightCat(48, 26, "excited", isBlinking, tail);
      display.drawFastHLine(58, 14, 3, SSD1306_WHITE);
      display.drawPixel(53, 16, SSD1306_WHITE);
      display.drawPixel(65, 16, SSD1306_WHITE);
      drawIconSparkle(18, 22);
      drawIconSparkle(92, 22);
      break;
    }

    case MOOD_CRANKY:
      drawUprightCat(48, 28, "cranky", isBlinking);
      // Anime anger vein mark 💢
      display.drawFastHLine(88, 18, 7, SSD1306_WHITE);
      display.drawFastHLine(88, 21, 7, SSD1306_WHITE);
      display.drawFastVLine(90, 16, 7, SSD1306_WHITE);
      display.drawFastVLine(93, 16, 7, SSD1306_WHITE);
      break;

    case MOOD_SLEEPY: {
      drawLoafCat(32, 36, false, isBlinking);
      drawIconSparkle(16, 18);
      int16_t zRising = (animTick % 8);
      display.setCursor(74, 30 - zRising); display.print(F("z"));
      display.setCursor(84, 23 - zRising); display.print(F("Z"));
      break;
    }

    case MOOD_THIRSTY:
      drawUprightCat(42, 28, "thirsty", isBlinking);
      drawIconDrop(88, 16);
      display.drawRect(86, 34, 10, 13, SSD1306_WHITE);
      display.drawFastHLine(88, 41, 6, SSD1306_WHITE);
      display.drawFastHLine(88, 42, 6, SSD1306_WHITE);
      break;

    case MOOD_CELEBRATE: {
      int16_t bounce = (animTick % 6 < 3) ? 1 : 0;
      drawCelebratingCat(48, 28, isBlinking, bounce);
      drawIconHeart(92, 16);
      drawIconSparkle(18, 20);
      break;
    }
  }

  // Bottom Interactive Task HUD: Displays Focus Timer (if active) or Selected Task & Progress
  display.drawFastHLine(0, 52, SCREEN_WIDTH, SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(2, 55);
  if (isFocusRunning()) {
    unsigned long rem = getFocusRemainingSec();
    unsigned long mins = rem / 60;
    unsigned long secs = rem % 60;
    display.print(F("FOCUS "));
    if (mins < 10) display.print(F("0"));
    display.print(mins);
    display.print(F(":"));
    if (secs < 10) display.print(F("0"));
    display.print(secs);
  } else {
    display.print(F("> "));
    display.print(getSelectedTaskName());
    display.print(F(": "));
    display.print(getSelectedTaskCurrent());
    display.print(F("/"));
    display.print(getSelectedTaskTarget());
  }

  // Right-aligned status indicator
  display.setCursor(104, 55);
  switch (currentMood) {
    case MOOD_HAPPY:     display.print(F("COZY")); break;
    case MOOD_CURIOUS:   display.print(F("WAKE")); break;
    case MOOD_EXCITED:   display.print(F("GOOD")); break;
    case MOOD_CRANKY:    display.print(F("REST")); break;
    case MOOD_SLEEPY:    display.print(F("ZZZZ")); break;
    case MOOD_THIRSTY:   display.print(F("DRNK")); break;
    case MOOD_CELEBRATE: display.print(F("GOAL")); break;
  }

  flushDisplay();
}

#endif // PURRPAL_ANIMATIONS_H
