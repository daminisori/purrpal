/**
 * game.h — "Catch the Treat" Break Reward Mini-Game (128x64 OLED + APDS Mid-Air Control)
 * 
 * Controls:
 * - APDS-9960 Mid-Air Theremin: Lowering palm smoothly slides the cat across the screen!
 * - Also supports remote Left / Right steering from 192.168.4.1 or purrpal-studio.vercel.app.
 */

#ifndef PURRPAL_GAME_H
#define PURRPAL_GAME_H

#include <Arduino.h>
#include "display.h"
#include "companion.h"
#include "gestures.h"

#define GAME_DURATION_MS 20000UL
#define TREAT_SLOTS 3

struct FallingTreat {
  float x;
  float y;
  float speed;
  uint8_t kind; // 0 = Fish (+1), 1 = Star (+3)
  bool active;
};

#ifndef GAME_GLOBAL_STATE_DEFINED
#define GAME_GLOBAL_STATE_DEFINED
static bool gameActive = false;
static bool gameShowSummary = false;
static unsigned long gameEndMillis = 0;
static unsigned long gameSummaryUntil = 0;
static int gameScore = 0;
static int catPlayerX = 55;
static unsigned long lastRemoteSteerTime = 0;
static unsigned long gameCoverStartTime = 0;
static unsigned long gameLastFrame = 0;
static uint8_t catchFlashFrames = 0;
static FallingTreat treats[TREAT_SLOTS];
#endif

inline void spawnTreat(int slot, float initialY = 11.0f) {
  treats[slot].x = (float)(10 + ((millis() * 37 + slot * 41) % 98));
  treats[slot].y = initialY;
  treats[slot].speed = 0.75f + ((slot % 3) * 0.28f);
  treats[slot].kind = ((millis() + slot) % 5 == 0) ? 1 : 0;
  treats[slot].active = true;
}

inline void startCatchGame() {
  gameActive = true;
  gameShowSummary = false;
  gameScore = 0;
  catPlayerX = 55;
  catchFlashFrames = 0;
  gameCoverStartTime = 0;
  gameEndMillis = millis() + GAME_DURATION_MS;
  gameLastFrame = millis();
  for (int i = 0; i < TREAT_SLOTS; i++) {
    spawnTreat(i, 10.0f - (i * 15.0f));
  }
  Serial.println(F("[GAME] Started Catch the Treat (20s)!"));
}

inline void stopCatchGame() {
  gameActive = false;
  gameShowSummary = false;
  gameCoverStartTime = 0;
}

inline void steerGameLeft() {
  lastRemoteSteerTime = millis();
  catPlayerX -= 16;
  if (catPlayerX < 6) catPlayerX = 6;
}

inline void steerGameRight() {
  lastRemoteSteerTime = millis();
  catPlayerX += 16;
  if (catPlayerX > 104) catPlayerX = 104;
}

inline void updateGameSteerFromApds() {
  if (!gameActive || !isApdsOnline()) return;

  unsigned long now = millis();
  uint16_t light = readClearLightInternal();
  uint8_t prox = readProximityInternal();
  uint16_t base = getApdsBaseline();
  if (base < 10) base = 10;

  // Hands-free Exit Gesture: hold palm directly over APDS sensor for 1.5s
  uint16_t fullCoverLight = base / 8;
  if (fullCoverLight < 2) fullCoverLight = 2;
  if (prox >= 215 || light <= fullCoverLight) {
    if (gameCoverStartTime == 0) gameCoverStartTime = now;
    else if (now - gameCoverStartTime >= 1500UL) {
      stopCatchGame();
      Serial.println(F("[GAME] Exited cleanly via 1.5s hand cover gesture."));
      return;
    }
  } else {
    gameCoverStartTime = 0;
  }

  if (now - lastRemoteSteerTime < 450UL) return;

  int targetX = -1;
  // Priority 1: IR Proximity air-height tracking (20..195 -> x = 6..104)
  if (prox >= 20) {
    long num = (long)(prox - 20) * 98L;
    targetX = 6 + (int)(num / 175L);
  }
  // Priority 2: Optical Clear-Light shadow height fallback
  else if (light < (base * 88) / 100) {
    long num = (long)(base - light) * 98L;
    long den = (long)((base * 75) / 100);
    if (den < 4) den = 4;
    targetX = 6 + (int)(num / den);
  }

  if (targetX >= 0) {
    if (targetX < 6) targetX = 6;
    if (targetX > 104) targetX = 104;
    catPlayerX = (catPlayerX * 2 + targetX) / 3; // Smooth exponential glide
  }
}

inline void drawFishSprite(int16_t x, int16_t y) {
  // Cute 9x5 pixel fish
  display.drawFastHLine(x + 2, y, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 1, 6, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y + 2, 4, SSD1306_WHITE);
  display.drawPixel(x + 5, y + 1, SSD1306_BLACK); // Eye
  display.drawFastVLine(x, y, 3, SSD1306_WHITE);     // Tail fin
}

inline void drawStarSprite(int16_t x, int16_t y) {
  display.drawFastVLine(x + 2, y, 5, SSD1306_WHITE);
  display.drawFastHLine(x, y + 2, 5, SSD1306_WHITE);
  display.drawPixel(x + 1, y + 1, SSD1306_WHITE);
  display.drawPixel(x + 3, y + 1, SSD1306_WHITE);
  display.drawPixel(x + 1, y + 3, SSD1306_WHITE);
  display.drawPixel(x + 3, y + 3, SSD1306_WHITE);
}

inline void drawMiniCatcherCat(int16_t x, bool happyCatch) {
  int16_t y = 50;
  // Ears
  display.drawPixel(x + 3, y, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y + 1, 3, SSD1306_WHITE);
  display.drawPixel(x + 13, y, SSD1306_WHITE);
  display.drawFastHLine(x + 12, y + 1, 3, SSD1306_WHITE);
  // Head & Body
  display.drawRect(x + 2, y + 2, 13, 10, SSD1306_WHITE);
  // Open catcher paws \ /
  display.drawLine(x + 2, y + 7, x - 2, y + 3, SSD1306_WHITE);
  display.drawLine(x + 14, y + 7, x + 18, y + 3, SSD1306_WHITE);
  // Eyes
  if (happyCatch) {
    display.drawFastHLine(x + 4, y + 5, 3, SSD1306_WHITE);
    display.drawFastHLine(x + 10, y + 5, 3, SSD1306_WHITE);
  } else {
    display.fillRect(x + 5, y + 5, 2, 2, SSD1306_WHITE);
    display.fillRect(x + 10, y + 5, 2, 2, SSD1306_WHITE);
  }
  display.drawFastHLine(x + 7, y + 8, 3, SSD1306_WHITE);
}

// Returns true while game or summary screen owns the display
inline bool renderAndStepGame(unsigned long now) {
  if (!gameActive && !gameShowSummary) return false;

  if (gameShowSummary) {
    if ((long)(now - gameSummaryUntil) >= 0) {
      gameShowSummary = false;
      return false;
    }
    display.drawRoundRect(8, 8, 112, 48, 6, SSD1306_WHITE);
    display.setTextSize(1);
    display.setTextColor(SSD1306_WHITE);
    display.setCursor(28, 16);
    display.print(F("BREAK OVER!"));
    display.setCursor(26, 30);
    display.print(F("CAUGHT: "));
    display.print(gameScore);
    display.setCursor(28, 42);
    display.print(F("+"));
    display.print(gameScore * 2);
    display.print(F(" BOND XP"));
    return true;
  }

  // Check end of 20s round
  if ((long)(now - gameEndMillis) >= 0) {
    gameActive = false;
    gameShowSummary = true;
    gameSummaryUntil = now + 3200UL;
    if (gameScore > 0) addBondXP(gameScore * 2);
    Serial.print(F("[GAME] Over! Score: "));
    Serial.println(gameScore);
    return true;
  }

  unsigned long remSec = (unsigned long)((long)(gameEndMillis - now + 999) / 1000);

  // Header: FISH: XX   TIME: XXs
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(2, 1);
  display.print(F("FISH:"));
  display.print(gameScore);
  display.setCursor(86, 1);
  if (remSec < 10) display.print(F(" "));
  display.print(remSec);
  display.print(F("s"));
  display.drawFastHLine(0, 10, 128, SSD1306_WHITE);

  // Physics step (~30 FPS)
  if (now - gameLastFrame >= 28UL) {
    gameLastFrame = now;
    if (catchFlashFrames > 0) catchFlashFrames--;

    for (int i = 0; i < TREAT_SLOTS; i++) {
      if (!treats[i].active) continue;
      treats[i].y += treats[i].speed;

      // Catch collision at cat catcher zone (y = 48..60)
      if (treats[i].y >= 47.0f && treats[i].y <= 60.0f) {
        if (treats[i].x >= (catPlayerX - 5) && treats[i].x <= (catPlayerX + 19)) {
          gameScore += (treats[i].kind == 1) ? 3 : 1;
          catchFlashFrames = 6;
          spawnTreat(i, 10.0f);
          continue;
        }
      }

      if (treats[i].y > 62.0f) {
        spawnTreat(i, 10.0f);
      }
    }
  }

  // Draw falling treats
  for (int i = 0; i < TREAT_SLOTS; i++) {
    if (treats[i].active && treats[i].y >= 11.0f) {
      if (treats[i].kind == 1) drawStarSprite((int16_t)treats[i].x, (int16_t)treats[i].y);
      else drawFishSprite((int16_t)treats[i].x, (int16_t)treats[i].y);
    }
  }

  // Draw player cat
  drawMiniCatcherCat(catPlayerX, catchFlashFrames > 0);
  return true;
}

#endif // PURRPAL_GAME_H
