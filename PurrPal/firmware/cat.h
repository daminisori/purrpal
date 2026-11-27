/**
 * cat.h — Structured 128x64 Expressive Pixel-Art Cat Engine
 * 
 * Features:
 * - Spacious 51px vertical canvas (y = 0..50) with zero top-bar clutter
 * - Continuous procedural life: sinusoidal breathing, eye saccades (gaze),
 *   ear twitches, double blinks, animated tail sway, paw animation & particles
 * - 10 rich expressions: Happy, Curious, Excited, Love, Wink, Study,
 *   Cranky, Sleepy, Thirsty, Celebrate
 */

#ifndef PURRPAL_CAT_H
#define PURRPAL_CAT_H

#include "display.h"

// Helper: Draw mini filled heart (7x6)
inline void drawMiniHeart(int16_t x, int16_t y) {
  display.drawFastHLine(x + 1, y, 2, SSD1306_WHITE);
  display.drawFastHLine(x + 4, y, 2, SSD1306_WHITE);
  display.drawFastHLine(x, y + 1, 7, SSD1306_WHITE);
  display.drawFastHLine(x, y + 2, 7, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 3, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y + 4, 3, SSD1306_WHITE);
  display.drawPixel(x + 3, y + 5, SSD1306_WHITE);
}

// Helper: Draw 5x5 star sparkle
inline void drawMiniSparkle(int16_t x, int16_t y, bool big = true) {
  if (big) {
    display.drawFastVLine(x, y - 2, 5, SSD1306_WHITE);
    display.drawFastHLine(x - 2, y, 5, SSD1306_WHITE);
  } else {
    display.drawPixel(x, y - 1, SSD1306_WHITE);
    display.drawPixel(x, y + 1, SSD1306_WHITE);
    display.drawPixel(x - 1, y, SSD1306_WHITE);
    display.drawPixel(x + 1, y, SSD1306_WHITE);
  }
}

// Helper: Draw animated wavy cat tail curving upward on right side
inline void drawAnimatedTail(int16_t baseX, int16_t baseY, uint32_t tick, uint8_t speedDiv = 4) {
  int16_t sway = ((tick / speedDiv) % 4 == 0) ? -2 : (((tick / speedDiv) % 4 == 2) ? 2 : 0);
  display.drawFastHLine(baseX, baseY, 6, SSD1306_WHITE);
  display.drawFastHLine(baseX + 5, baseY - 1, 4, SSD1306_WHITE);
  display.drawFastVLine(baseX + 8 + (sway / 2), baseY - 7, 6, SSD1306_WHITE);
  display.drawFastHLine(baseX + 7 + sway, baseY - 9, 4, SSD1306_WHITE);
  display.drawPixel(baseX + 10 + sway, baseY - 8, SSD1306_WHITE);
}

// Helper: Draw rounded kawaii cat head + animated ears (44px wide, centered around cx)
inline void drawKawaiiHead(int16_t cx, int16_t cy, uint8_t earTwitch, int16_t purrShiftX = 0) {
  int16_t x = cx + purrShiftX;
  int16_t y = cy;

  // Left Ear (folds 2px down when earTwitch == 1)
  int16_t lFold = (earTwitch == 1) ? 2 : 0;
  display.drawFastHLine(x - 17, y - 17 + lFold, 2, SSD1306_WHITE);
  display.drawFastHLine(x - 18, y - 16 + lFold, 4, SSD1306_WHITE);
  display.drawFastHLine(x - 19, y - 15 + lFold, 6, SSD1306_WHITE);
  display.drawFastHLine(x - 19, y - 14 + (lFold / 2), 7, SSD1306_WHITE);
  display.drawFastHLine(x - 20, y - 13, 9, SSD1306_WHITE);
  display.drawFastHLine(x - 20, y - 12, 10, SSD1306_WHITE);

  // Right Ear (folds 2px down when earTwitch == 2)
  int16_t rFold = (earTwitch == 2) ? 2 : 0;
  display.drawFastHLine(x + 15, y - 17 + rFold, 2, SSD1306_WHITE);
  display.drawFastHLine(x + 14, y - 16 + rFold, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 13, y - 15 + rFold, 6, SSD1306_WHITE);
  display.drawFastHLine(x + 12, y - 14 + (rFold / 2), 7, SSD1306_WHITE);
  display.drawFastHLine(x + 11, y - 13, 9, SSD1306_WHITE);
  display.drawFastHLine(x + 10, y - 12, 10, SSD1306_WHITE);

  // Rounded Crown & Cheeks
  display.drawFastHLine(x - 10, y - 11, 21, SSD1306_WHITE);
  display.drawFastVLine(x - 21, y - 11, 14, SSD1306_WHITE);
  display.drawFastVLine(x + 21, y - 11, 14, SSD1306_WHITE);
  display.drawPixel(x - 20, y + 3, SSD1306_WHITE);
  display.drawPixel(x + 20, y + 3, SSD1306_WHITE);
  display.drawFastHLine(x - 19, y + 4, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 17, y + 4, 3, SSD1306_WHITE);
  display.drawFastHLine(x - 16, y + 5, 33, SSD1306_WHITE);

  // Whiskers
  display.drawFastHLine(x - 26, y - 2, 4, SSD1306_WHITE);
  display.drawFastHLine(x - 25, y + 1, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 23, y - 2, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 23, y + 1, 3, SSD1306_WHITE);
}

// Helper: Draw shiny 8x8 animated eye with looking pupil
inline void drawShinyEye(int16_t ex, int16_t ey, int8_t gazeX, int8_t gazeY, bool wide = false) {
  int16_t sz = wide ? 9 : 8;
  display.fillRoundRect(ex, ey, sz, sz, 2, SSD1306_WHITE);
  // Highlight pupil cutout (black pixel cluster moving with gaze)
  int16_t px = ex + 3 + gazeX;
  int16_t py = ey + 3 + gazeY;
  display.fillRect(px, py, 2, 2, SSD1306_BLACK);
  // Tiny glint dot in upper-left
  display.drawPixel(ex + 2, ey + 2, SSD1306_BLACK);
}

// Helper: Draw cute :3 mouth & tiny nose
inline void drawCatMouth(int16_t x, int16_t y, uint8_t style = 0) {
  display.drawPixel(x, y - 1, SSD1306_WHITE); // Nose
  if (style == 0) {
    // Classic :3 w-mouth
    display.drawPixel(x - 3, y + 1, SSD1306_WHITE);
    display.drawPixel(x - 2, y + 2, SSD1306_WHITE);
    display.drawPixel(x - 1, y + 2, SSD1306_WHITE);
    display.drawPixel(x, y + 1, SSD1306_WHITE);
    display.drawPixel(x + 1, y + 2, SSD1306_WHITE);
    display.drawPixel(x + 2, y + 2, SSD1306_WHITE);
    display.drawPixel(x + 3, y + 1, SSD1306_WHITE);
  } else if (style == 1) {
    // Open happy :D smile
    display.drawFastHLine(x - 3, y + 1, 7, SSD1306_WHITE);
    display.drawFastHLine(x - 2, y + 2, 5, SSD1306_WHITE);
    display.drawPixel(x, y + 3, SSD1306_WHITE);
  } else if (style == 2) {
    // Surprised small 'o'
    display.drawRect(x - 1, y + 1, 3, 3, SSD1306_WHITE);
  } else {
    // Stern / grumpy flat line
    display.drawFastHLine(x - 3, y + 2, 7, SSD1306_WHITE);
  }
}

// Helper: Draw torso + front paws tucked/standing on bottom bar
inline void drawCatBodyAndPaws(int16_t cx, int16_t bodyTopY, int16_t lPawLift = 0, int16_t rPawLift = 0) {
  display.drawFastVLine(cx - 14, bodyTopY, 49 - bodyTopY, SSD1306_WHITE);
  display.drawFastVLine(cx + 14, bodyTopY, 49 - bodyTopY, SSD1306_WHITE);
  // Left paw
  display.fillRoundRect(cx - 11, 43 - lPawLift, 7, 6, 2, SSD1306_WHITE);
  // Right paw
  display.fillRoundRect(cx + 4, 43 - rPawLift, 7, 6, 2, SSD1306_WHITE);
}

/**
 * Unified Expressive Scene Renderer (y = 0..50)
 */
inline void drawExpressiveCat(const char* expr, bool isBlinking, uint32_t tick, const char* petName = "MOCHI") {
  if (!oledOnline) return;

  // Continuous organic micro-motion derived from tick (~30 FPS)
  int16_t breathY = ((tick / 14) % 4 == 1 || (tick / 14) % 4 == 2) ? 1 : 0;
  uint8_t earPhase = (tick % 110);
  uint8_t earTwitch = (earPhase < 5) ? 1 : ((earPhase >= 55 && earPhase < 60) ? 2 : 0);

  // Smooth eye gaze cycle: center -> left -> center -> right -> up
  int8_t gazeX = 0;
  int8_t gazeY = 0;
  uint8_t gPhase = (tick / 24) % 5;
  if (gPhase == 1) gazeX = -1;
  else if (gPhase == 3) gazeX = 1;
  else if (gPhase == 4) gazeY = -1;

  int16_t cx = 64;

  // -------------------------------------------------------------------------
  // 1. SLEEPY (Curled loaf nap + dream ear twitch + breathing + tail + z Z Z)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "sleepy") == 0) {
    uint8_t br = (tick / 10) % 4;
    int16_t breath = (br == 1 || br == 2) ? 1 : 0;
    int16_t y = 34 + breath;
    int16_t lx = 48;

    // Ears with occasional dream twitch
    int16_t dFold = (tick % 90 < 6) ? 1 : 0;
    display.drawFastHLine(lx - 13, y - 13 + dFold, 4, SSD1306_WHITE);
    display.drawFastHLine(lx - 14, y - 12 + dFold, 6, SSD1306_WHITE);
    display.drawFastHLine(lx + 9, y - 13, 4, SSD1306_WHITE);
    display.drawFastHLine(lx + 8, y - 12, 6, SSD1306_WHITE);

    // Head + Curled Loaf Body (rises smoothly with breathing)
    display.drawFastHLine(lx - 8, y - 11, 17, SSD1306_WHITE);
    display.drawFastVLine(lx - 16, y - 10, 15 - breath, SSD1306_WHITE);
    display.drawFastVLine(lx + 16, y - 10, 7, SSD1306_WHITE);
    display.drawFastHLine(lx + 16, y - 3, 24, SSD1306_WHITE);
    display.drawFastVLine(lx + 40, y - 3, 8 - breath, SSD1306_WHITE);
    display.drawFastHLine(lx - 15, 40, 56, SSD1306_WHITE); // Resting floor line

    // Gentle dreaming tail wag behind loaf
    int16_t tSway = ((tick / 8) % 2 == 0) ? 0 : 1;
    display.drawFastHLine(lx + 38, 38, 6, SSD1306_WHITE);
    display.drawFastVLine(lx + 44, 34 - tSway, 4 + tSway, SSD1306_WHITE);

    // Peaceful curved sleeping eyes (u u)
    display.drawFastHLine(lx - 11, y - 4, 5, SSD1306_WHITE);
    display.drawPixel(lx - 12, y - 5, SSD1306_WHITE);
    display.drawPixel(lx - 6, y - 5, SSD1306_WHITE);
    display.drawFastHLine(lx + 6, y - 4, 5, SSD1306_WHITE);
    display.drawPixel(lx + 5, y - 5, SSD1306_WHITE);
    display.drawPixel(lx + 11, y - 5, SSD1306_WHITE);

    // Tiny pulsing dream bubble on mouth
    uint8_t bRad = ((tick / 10) % 3 == 0) ? 1 : (((tick / 10) % 3 == 1) ? 2 : 3);
    display.drawCircle(lx + 1, y + 1, bRad, SSD1306_WHITE);

    // Smooth rising z -> Z -> Z
    int16_t z1 = (tick / 3) % 12;
    int16_t z2 = (z1 + 4) % 12;
    int16_t z3 = (z1 + 8) % 12;
    display.setTextSize(1);
    display.setCursor(92, 30 - z1); display.print(F("z"));
    display.setCursor(101, 24 - z2); display.print(F("Z"));
    display.setCursor(111, 18 - z3); display.print(F("Z"));
    return;
  }

  // -------------------------------------------------------------------------
  // 2. CELEBRATE (Jumping kitty \O/ + alternating raised paws + confetti)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "celebrate") == 0) {
    int16_t jump = ((tick / 4) % 2 == 0) ? -2 : 1;
    int16_t cy = 22 + jump;
    drawKawaiiHead(cx, cy, (tick % 6 < 3) ? 1 : 2);

    if (isBlinking) {
      display.drawFastHLine(cx - 13, cy - 4, 7, SSD1306_WHITE);
      display.drawFastHLine(cx + 6, cy - 4, 7, SSD1306_WHITE);
    } else {
      // Joy arches ^ ^
      display.drawFastHLine(cx - 12, cy - 6, 5, SSD1306_WHITE);
      display.drawPixel(cx - 13, cy - 5, SSD1306_WHITE);
      display.drawPixel(cx - 7, cy - 5, SSD1306_WHITE);

      display.drawFastHLine(cx + 7, cy - 6, 5, SSD1306_WHITE);
      display.drawPixel(cx + 6, cy - 5, SSD1306_WHITE);
      display.drawPixel(cx + 12, cy - 5, SSD1306_WHITE);
    }
    drawCatMouth(cx, cy, 1);

    // Body + waving raised arms
    display.drawFastVLine(cx - 13, cy + 6, 49 - (cy + 6), SSD1306_WHITE);
    display.drawFastVLine(cx + 13, cy + 6, 49 - (cy + 6), SSD1306_WHITE);
    int16_t wave = ((tick / 3) % 2 == 0) ? 2 : -1;
    display.fillRoundRect(cx - 24, cy + 1 - wave, 8, 5, 2, SSD1306_WHITE);
    display.fillRoundRect(cx + 16, cy + 1 + wave, 8, 5, 2, SSD1306_WHITE);

    // Twinkling confetti sparkles
    bool spBig = ((tick / 4) % 2 == 0);
    drawMiniSparkle(22, 14, spBig);
    drawMiniSparkle(106, 16, !spBig);
    drawMiniSparkle(30, 36, !spBig);
    drawMiniSparkle(98, 36, spBig);
    return;
  }

  // -------------------------------------------------------------------------
  // 3. LOVE / PURR (Heart Eyes + Blush + Floating Hearts + Purr micro-shake)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "love") == 0) {
    int16_t purrX = ((tick % 4) < 2) ? -1 : 1;
    int16_t cy = 23 + breathY;
    drawKawaiiHead(cx, cy, earTwitch, purrX);

    if (isBlinking) {
      display.drawFastHLine(cx - 13 + purrX, cy - 4, 7, SSD1306_WHITE);
      display.drawFastHLine(cx + 6 + purrX, cy - 4, 7, SSD1306_WHITE);
    } else {
      drawMiniHeart(cx - 13 + purrX, cy - 7);
      drawMiniHeart(cx + 6 + purrX, cy - 7);
    }
    // Rosy pixel blush marks ///
    display.drawPixel(cx - 16 + purrX, cy + 1, SSD1306_WHITE);
    display.drawPixel(cx - 14 + purrX, cy + 1, SSD1306_WHITE);
    display.drawPixel(cx + 14 + purrX, cy + 1, SSD1306_WHITE);
    display.drawPixel(cx + 16 + purrX, cy + 1, SSD1306_WHITE);

    drawCatMouth(cx + purrX, cy, 0);
    drawCatBodyAndPaws(cx + purrX, cy + 6, 1, 1);
    drawAnimatedTail(cx + 15 + purrX, 42, tick, 3);

    int16_t hFloat = (tick / 3) % 10;
    drawMiniHeart(18, 22 - hFloat);
    drawMiniHeart(102, 26 - ((hFloat + 5) % 10));
    return;
  }

  // -------------------------------------------------------------------------
  // 4. WINK (One shiny eye + playful wink > + rising +1 badge)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "wink") == 0) {
    int16_t cy = 23 + breathY;
    drawKawaiiHead(cx, cy, 2);
    if (isBlinking) {
      display.drawFastHLine(cx - 13, cy - 4, 7, SSD1306_WHITE);
    } else {
      drawShinyEye(cx - 14, cy - 8, 1, 0, false);
    }
    // Cute '>' wink on right eye
    display.drawPixel(cx + 6, cy - 6, SSD1306_WHITE);
    display.drawPixel(cx + 8, cy - 5, SSD1306_WHITE);
    display.drawPixel(cx + 10, cy - 4, SSD1306_WHITE);
    display.drawPixel(cx + 8, cy - 3, SSD1306_WHITE);
    display.drawPixel(cx + 6, cy - 2, SSD1306_WHITE);

    drawCatMouth(cx, cy, 0);
    drawCatBodyAndPaws(cx, cy + 6, 2, 0);
    drawAnimatedTail(cx + 15, 42, tick, 3);

    int16_t pFloat = (tick / 3) % 6;
    drawMiniSparkle(24, 18, (tick % 8 < 4));
    display.setTextSize(1);
    display.setCursor(98, 16 - pFloat);
    display.print(F("+1"));
    return;
  }

  // -------------------------------------------------------------------------
  // 5. STUDY / FOCUS (Pixel Round Glasses + Lens Glint + Open Book)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "study") == 0) {
    int16_t cy = 22 + breathY;
    drawKawaiiHead(cx, cy, earTwitch);

    // Round glasses frames O-O
    display.drawCircle(cx - 9, cy - 4, 5, SSD1306_WHITE);
    display.drawCircle(cx + 9, cy - 4, 5, SSD1306_WHITE);
    display.drawFastHLine(cx - 4, cy - 4, 9, SSD1306_WHITE); // Bridge

    if (isBlinking) {
      display.drawFastHLine(cx - 12, cy - 4, 6, SSD1306_WHITE);
      display.drawFastHLine(cx + 6, cy - 4, 6, SSD1306_WHITE);
    } else {
      // Focused eyes inside glasses + moving lens glint
      display.fillRect(cx - 10 + gazeX, cy - 5, 3, 3, SSD1306_WHITE);
      display.fillRect(cx + 8 + gazeX, cy - 5, 3, 3, SSD1306_WHITE);
      if ((tick / 6) % 6 == 0) {
        display.drawFastHLine(cx - 12, cy - 6, 2, SSD1306_WHITE);
        display.drawFastHLine(cx + 6, cy - 6, 2, SSD1306_WHITE);
      }
    }

    drawCatMouth(cx, cy, 0);
    drawCatBodyAndPaws(cx, cy + 6);
    drawAnimatedTail(cx + 15, 42, tick, 6);

    // Tiny open study book on left desk side
    display.drawRect(14, 38, 18, 10, SSD1306_WHITE);
    display.drawFastVLine(23, 38, 10, SSD1306_WHITE);
    display.drawFastHLine(16, 41, 5, SSD1306_WHITE);
    display.drawFastHLine(25, 41, 5, SSD1306_WHITE);
    display.drawFastHLine(16, 44, 4, SSD1306_WHITE);
    return;
  }

  // -------------------------------------------------------------------------
  // 5B. INTRO (Waving paw + speech bubble: "HI! I'M <NAME>!")
  // -------------------------------------------------------------------------
  if (strcmp(expr, "intro") == 0) {
    int16_t icx = 34;
    int16_t jump = ((tick / 6) % 2 == 0) ? 0 : 1;
    int16_t cy = 23 + jump;
    drawKawaiiHead(icx, cy, (tick % 10 < 5) ? 2 : 0);
    if (isBlinking) {
      display.drawFastHLine(icx - 14, cy - 4, 8, SSD1306_WHITE);
      display.drawFastHLine(icx + 6, cy - 4, 8, SSD1306_WHITE);
    } else {
      drawShinyEye(icx - 14, cy - 8, 1, 0, false);
      drawShinyEye(icx + 6, cy - 8, 1, 0, false);
    }
    drawCatMouth(icx, cy, 1);

    display.drawFastVLine(icx - 14, cy + 6, 49 - (cy + 6), SSD1306_WHITE);
    display.drawFastVLine(icx + 14, cy + 6, 49 - (cy + 6), SSD1306_WHITE);
    display.fillRoundRect(icx - 11, 43, 7, 6, 2, SSD1306_WHITE);
    int16_t waveShift = ((tick / 4) % 2 == 0) ? -2 : 2;
    display.drawLine(icx + 14, cy + 11, icx + 21 + waveShift, cy + 3, SSD1306_WHITE);
    display.fillRoundRect(icx + 18 + waveShift, cy - 1, 6, 6, 2, SSD1306_WHITE);

    display.drawRect(64, 6, 60, 26, SSD1306_WHITE);
    display.drawLine(64, 22, 58, 25, SSD1306_WHITE);
    display.drawLine(64, 26, 58, 25, SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(70, 10); display.print(F("HI! I'M"));
    display.setCursor(70, 20); display.print(petName); display.print(F("!"));
    drawMiniSparkle(114, 40, (tick % 8 < 4));
    return;
  }

  // -------------------------------------------------------------------------
  // 6. CURIOUS (Wide glowing 9x9 eyes looking around + bobbing !?)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "curious") == 0) {
    int16_t cy = 22 + breathY;
    drawKawaiiHead(cx, cy, 0);
    if (isBlinking) {
      display.drawFastHLine(cx - 14, cy - 4, 8, SSD1306_WHITE);
      display.drawFastHLine(cx + 6, cy - 4, 8, SSD1306_WHITE);
    } else {
      drawShinyEye(cx - 14, cy - 9, gazeX, gazeY, true);
      drawShinyEye(cx + 5, cy - 9, gazeX, gazeY, true);
    }
    drawCatMouth(cx, cy, 2);
    drawCatBodyAndPaws(cx, cy + 6);
    drawAnimatedTail(cx + 15, 42, tick, 4);

    int16_t bob = ((tick / 5) % 2 == 0) ? -1 : 1;
    display.setTextSize(1);
    display.setCursor(98, 14 + bob);
    display.print(F("!?"));
    drawMiniSparkle(24, 18, true);
    return;
  }

  // -------------------------------------------------------------------------
  // 7. EXCITED (Joy chevrons >< + wagging tail + bouncing paws + sparkles)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "excited") == 0) {
    int16_t cy = 21 + ((tick / 4) % 2);
    drawKawaiiHead(cx, cy, earTwitch);
    if (isBlinking) {
      display.drawFastHLine(cx - 13, cy - 4, 7, SSD1306_WHITE);
      display.drawFastHLine(cx + 6, cy - 4, 7, SSD1306_WHITE);
    } else {
      // > < joyful chevrons
      display.drawPixel(cx - 13, cy - 6, SSD1306_WHITE);
      display.drawPixel(cx - 11, cy - 5, SSD1306_WHITE);
      display.drawPixel(cx - 9, cy - 4, SSD1306_WHITE);
      display.drawPixel(cx - 11, cy - 3, SSD1306_WHITE);
      display.drawPixel(cx - 13, cy - 2, SSD1306_WHITE);

      display.drawPixel(cx + 13, cy - 6, SSD1306_WHITE);
      display.drawPixel(cx + 11, cy - 5, SSD1306_WHITE);
      display.drawPixel(cx + 9, cy - 4, SSD1306_WHITE);
      display.drawPixel(cx + 11, cy - 3, SSD1306_WHITE);
      display.drawPixel(cx + 13, cy - 2, SSD1306_WHITE);
    }
    drawCatMouth(cx, cy, 1);
    int16_t pAlt = ((tick / 3) % 2 == 0) ? 2 : 0;
    drawCatBodyAndPaws(cx, cy + 6, pAlt, 2 - pAlt);
    drawAnimatedTail(cx + 15, 42, tick, 2);

    drawMiniSparkle(22, 18, (tick % 6 < 3));
    drawMiniSparkle(104, 16, (tick % 6 >= 3));
    return;
  }

  // -------------------------------------------------------------------------
  // 8. CRANKY (Slanted angry brows + throbbing anger mark + tapping paw)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "cranky") == 0) {
    int16_t cy = 23 + breathY;
    drawKawaiiHead(cx, cy, 0);
    if (isBlinking) {
      display.drawFastHLine(cx - 13, cy - 4, 7, SSD1306_WHITE);
      display.drawFastHLine(cx + 6, cy - 4, 7, SSD1306_WHITE);
    } else {
      // Slanted brows \ / + glaring pupils
      display.drawLine(cx - 14, cy - 7, cx - 7, cy - 4, SSD1306_WHITE);
      display.fillRect(cx - 11, cy - 4, 4, 3, SSD1306_WHITE);

      display.drawLine(cx + 14, cy - 7, cx + 7, cy - 4, SSD1306_WHITE);
      display.fillRect(cx + 7, cy - 4, 4, 3, SSD1306_WHITE);
    }
    drawCatMouth(cx, cy, 3);
    int16_t tap = ((tick / 3) % 2 == 0) ? 2 : 0;
    drawCatBodyAndPaws(cx, cy + 6, 0, tap);
    drawAnimatedTail(cx + 15, 42, tick, 2);

    // Throbbing anime anger mark
    int16_t ax = 96 + ((tick / 4) % 2);
    display.drawFastHLine(ax, 14, 7, SSD1306_WHITE);
    display.drawFastHLine(ax, 17, 7, SSD1306_WHITE);
    display.drawFastVLine(ax + 2, 12, 7, SSD1306_WHITE);
    display.drawFastVLine(ax + 5, 12, 7, SSD1306_WHITE);
    return;
  }

  // -------------------------------------------------------------------------
  // 9. THIRSTY (Droopy sad eyes + dripping water droplet into cup)
  // -------------------------------------------------------------------------
  if (strcmp(expr, "thirsty") == 0) {
    int16_t cy = 23 + breathY;
    drawKawaiiHead(cx - 6, cy, 1);
    if (isBlinking) {
      display.drawFastHLine(cx - 19, cy - 4, 7, SSD1306_WHITE);
      display.drawFastHLine(cx, cy - 4, 7, SSD1306_WHITE);
    } else {
      display.drawLine(cx - 20, cy - 3, cx - 13, cy - 6, SSD1306_WHITE);
      display.fillRect(cx - 17, cy - 3, 3, 2, SSD1306_WHITE);
      display.drawLine(cx + 7, cy - 3, cx, cy - 6, SSD1306_WHITE);
      display.fillRect(cx + 2, cy - 3, 3, 2, SSD1306_WHITE);
    }
    drawCatMouth(cx - 6, cy, 3);
    drawCatBodyAndPaws(cx - 6, cy + 6);

    // Animated water drop falling into glass cup on right
    int16_t dropY = 12 + ((tick / 2) % 14);
    display.drawPixel(104, dropY, SSD1306_WHITE);
    display.fillRect(103, dropY + 1, 3, 3, SSD1306_WHITE);
    display.drawRect(98, 30, 13, 16, SSD1306_WHITE);
    display.fillRect(100, 38, 9, 6, SSD1306_WHITE);
    return;
  }

  // -------------------------------------------------------------------------
  // 10. HAPPY (Default: Breathing kawaii kitty, looking eyes, blush, tail)
  // -------------------------------------------------------------------------
  int16_t cy = 23 + breathY;
  drawKawaiiHead(cx, cy, earTwitch);
  if (isBlinking) {
    display.drawFastHLine(cx - 14, cy - 4, 8, SSD1306_WHITE);
    display.drawFastHLine(cx + 6, cy - 4, 8, SSD1306_WHITE);
  } else {
    drawShinyEye(cx - 14, cy - 8, gazeX, gazeY, false);
    drawShinyEye(cx + 6, cy - 8, gazeX, gazeY, false);
  }
  // Cheek blush ticks
  display.drawPixel(cx - 16, cy + 1, SSD1306_WHITE);
  display.drawPixel(cx + 16, cy + 1, SSD1306_WHITE);
  drawCatMouth(cx, cy, 0);
  drawCatBodyAndPaws(cx, cy + 6);
  drawAnimatedTail(cx + 15, 42, tick, 5);
  drawMiniSparkle(22, 18, (tick % 16 < 8));
}

#endif // PURRPAL_CAT_H
