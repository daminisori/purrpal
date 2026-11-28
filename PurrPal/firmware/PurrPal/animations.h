/**
 * animations.h — 10 Mood States, Organic Blinking & Clean OLED Scene Coordinator
 * 
 * Target: SSD1306 Framebuffer (128x64)
 * Structured 2-Zone Layout (Zero clutter, zero unwanted text):
 *   - Zone 1 (y = 0..50): Spacious Animated Expressive Cat
 *   - Zone 2 (y = 52..63): Clean Task Progress Strip (or Focus Countdown)
 */

#ifndef PURRPAL_ANIMATIONS_H
#define PURRPAL_ANIMATIONS_H

#include <Arduino.h>
#include "display.h"
#include "cat.h"
#include "tasks.h"
#include "companion.h"
#include "game.h"

#ifndef A0
#define A0 17
#endif

// 10 Expressive Cat Mood States
enum CatMood {
  MOOD_HAPPY,     // 0: Breathing cozy kitty with glancing shiny eyes & tail sway
  MOOD_CURIOUS,   // 1: Wide alert eyes + bobbing !?
  MOOD_EXCITED,   // 2: Joyful chevrons ><, wagging tail, bouncing paws
  MOOD_CRANKY,    // 3: Slanted angry brows, tapping paw, throbbing anger mark
  MOOD_SLEEPY,    // 4: Cozy nap loaf, nose bubble, staggered z Z Z
  MOOD_THIRSTY,   // 5: Droopy eyes + dripping water cup
  MOOD_CELEBRATE, // 6: Jumping cat \O/, confetti sparkles
  MOOD_LOVE,      // 7: Heart eyes, blush, purr shake, floating hearts
  MOOD_WINK,      // 8: Playful wink + rising +1
  MOOD_STUDY,     // 9: Round focus glasses + desk book
  MOOD_INTRO      // 10: Waving self-introduction ("HI! I'M <NAME>!")
};

#define MOOD_SLEEPING MOOD_SLEEPY

enum DisplayView {
  VIEW_CAT,
  VIEW_DASHBOARD,
  VIEW_GAME
};

#ifndef ANIMATIONS_GLOBAL_STATE_DEFINED
#define ANIMATIONS_GLOBAL_STATE_DEFINED
static CatMood currentMood = MOOD_HAPPY;
static DisplayView currentView = VIEW_CAT;
static bool isBlinking = false;
static unsigned long blinkTimer = 0;
static unsigned long nextBlinkInterval = 2400;
static unsigned long moodTimer = 0;
static bool isTemporaryMood = false;
static uint32_t animTick = 0;
#endif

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
}

inline void setDisplayView(DisplayView view) {
  currentView = view;
}

inline void updateAnimations(unsigned long currentMillis) {
  animTick++;

  // Organic Blink Machine (160ms closed, 2.0s - 4.5s interval)
  if (!isBlinking && (currentMillis - blinkTimer >= nextBlinkInterval)) {
    isBlinking = true;
    blinkTimer = currentMillis;
  } else if (isBlinking && (currentMillis - blinkTimer >= 160)) {
    isBlinking = false;
    blinkTimer = currentMillis;
    nextBlinkInterval = 2000 + (analogRead(A0) % 2500);
  }

  // Revert temporary mood states back to baseline (Study if timer running, else Happy)
  if (isTemporaryMood && (currentMillis >= moodTimer)) {
    isTemporaryMood = false;
    currentMood = isFocusRunning() ? MOOD_STUDY : MOOD_HAPPY;
  }
}

inline void renderCurrentScene() {
  if (!oledOnline) return;

  clearDisplayBuffer();

  // Route 0: Catch the Treat Mini-Game View
  if (currentView == VIEW_GAME) {
    if (!renderAndStepGame(millis())) {
      currentView = VIEW_CAT;
      setMood(MOOD_CELEBRATE, true, 3000);
    } else {
      flushDisplay();
      return;
    }
  }

  // Route 1: Clean Habits Dashboard View
  if (currentView == VIEW_DASHBOARD) {
    renderHabitsDashboard();
    flushDisplay();
    return;
  }

  // Route 2: Clean Expressive Cat Stage (y = 0..50, zero unwanted top text!)
  CatMood effectiveMood = currentMood;
  if (!isTemporaryMood && isFocusRunning() && currentMood == MOOD_HAPPY) {
    effectiveMood = MOOD_STUDY;
  }

  switch (effectiveMood) {
    case MOOD_HAPPY:     drawExpressiveCat("happy", isBlinking, animTick); break;
    case MOOD_CURIOUS:   drawExpressiveCat("curious", isBlinking, animTick); break;
    case MOOD_EXCITED:   drawExpressiveCat("excited", isBlinking, animTick); break;
    case MOOD_CRANKY:    drawExpressiveCat("cranky", isBlinking, animTick); break;
    case MOOD_SLEEPY:    drawExpressiveCat("sleepy", isBlinking, animTick); break;
    case MOOD_THIRSTY:   drawExpressiveCat("thirsty", isBlinking, animTick); break;
    case MOOD_CELEBRATE: drawExpressiveCat("celebrate", isBlinking, animTick); break;
    case MOOD_LOVE:      drawExpressiveCat("love", isBlinking, animTick); break;
    case MOOD_WINK:      drawExpressiveCat("wink", isBlinking, animTick); break;
    case MOOD_STUDY:     drawExpressiveCat("study", isBlinking, animTick); break;
    case MOOD_INTRO:     drawExpressiveCat("intro", isBlinking, animTick, savedPetName); break;
  }

  // Zone 2 (y = 52..63): Clean Task Progress Strip (zero mood/PIR clutter)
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

    int elapsed = (focusTotalSec > rem) ? (int)(focusTotalSec - rem) : 0;
    drawProgressBar(74, 55, 52, 7, elapsed, (int)(focusTotalSec > 0 ? focusTotalSec : 1));
  } else {
    display.print(F("> "));
    display.print(getSelectedTaskName());

    drawProgressBar(70, 55, 32, 7, getSelectedTaskCurrent(), getSelectedTaskTarget());

    display.setCursor(105, 55);
    display.print(getSelectedTaskCurrent());
    display.print(F("/"));
    display.print(getSelectedTaskTarget());
  }

  flushDisplay();
}

#endif // PURRPAL_ANIMATIONS_H
