/**
 * cat.h — Procedural 8-Bit Pixel-Art Cat Graphics for SSD1306 OLED
 * 
 * Implements Loaf Cat (Happy, Sleepy), Upright Cat (Curious, Excited, Cranky, Thirsty),
 * and Celebrating Cat (Raised Paws) using Adafruit_GFX primitives.
 * Directly translated from the tested PurrPal OLED Simulator.
 */

#ifndef PURRPAL_CAT_H
#define PURRPAL_CAT_H

#include "display.h"

/**
 * 1. Loaf Cat (Happy, Sleepy)
 * Width ~62px, Height ~28px
 */
inline void drawLoafCat(int16_t baseX, int16_t baseY, bool eyesCurved, bool isBlinking) {
  if (!oledOnline) return;
  int16_t y = baseY;

  // Left Ear
  display.drawPixel(baseX + 11, y - 8, SSD1306_WHITE);
  display.drawFastHLine(baseX + 10, y - 7, 3, SSD1306_WHITE);
  display.drawFastHLine(baseX + 9, y - 6, 5, SSD1306_WHITE);
  display.drawFastHLine(baseX + 8, y - 5, 7, SSD1306_WHITE);

  // Right Ear
  display.drawPixel(baseX + 27, y - 8, SSD1306_WHITE);
  display.drawFastHLine(baseX + 26, y - 7, 3, SSD1306_WHITE);
  display.drawFastHLine(baseX + 25, y - 6, 5, SSD1306_WHITE);
  display.drawFastHLine(baseX + 24, y - 5, 7, SSD1306_WHITE);

  // Head Crown & Boundary
  display.drawFastHLine(baseX + 14, y - 4, 11, SSD1306_WHITE);
  display.drawFastHLine(baseX + 6, y - 4, 3, SSD1306_WHITE);
  display.drawFastHLine(baseX + 30, y - 4, 3, SSD1306_WHITE);
  display.drawFastVLine(baseX + 5, y - 3, 11, SSD1306_WHITE);
  display.drawFastVLine(baseX + 33, y - 3, 11, SSD1306_WHITE);

  // Eyes
  if (isBlinking) {
    display.drawFastHLine(baseX + 9, y + 1, 5, SSD1306_WHITE);
    display.drawFastHLine(baseX + 25, y + 1, 5, SSD1306_WHITE);
  } else if (eyesCurved) {
    // Happy curved arches ^^
    display.drawFastHLine(baseX + 10, y, 4, SSD1306_WHITE);
    display.drawPixel(baseX + 9, y + 1, SSD1306_WHITE);
    display.drawPixel(baseX + 14, y + 1, SSD1306_WHITE);

    display.drawFastHLine(baseX + 25, y, 4, SSD1306_WHITE);
    display.drawPixel(baseX + 24, y + 1, SSD1306_WHITE);
    display.drawPixel(baseX + 29, y + 1, SSD1306_WHITE);
  } else {
    // Sleepy flat slits --
    display.drawFastHLine(baseX + 9, y + 1, 6, SSD1306_WHITE);
    display.drawFastHLine(baseX + 24, y + 1, 6, SSD1306_WHITE);
  }

  // Nose & Whiskers
  display.drawPixel(baseX + 19, y + 2, SSD1306_WHITE);
  display.drawPixel(baseX + 18, y + 4, SSD1306_WHITE);
  display.drawPixel(baseX + 20, y + 4, SSD1306_WHITE);

  display.drawFastHLine(baseX, y + 2, 4, SSD1306_WHITE);
  display.drawFastHLine(baseX + 1, y + 5, 3, SSD1306_WHITE);
  display.drawFastHLine(baseX + 34, y + 2, 4, SSD1306_WHITE);
  display.drawFastHLine(baseX + 34, y + 5, 3, SSD1306_WHITE);

  // Body & Tail
  display.drawFastHLine(baseX + 8, y + 8, 22, SSD1306_WHITE);
  display.drawFastHLine(baseX + 30, y + 4, 25, SSD1306_WHITE);
  display.drawFastVLine(baseX + 55, y + 4, 5, SSD1306_WHITE);
  display.drawFastHLine(baseX + 12, y + 9, 44, SSD1306_WHITE);

  display.drawFastHLine(baseX + 53, y + 7, 7, SSD1306_WHITE);
  display.drawFastVLine(baseX + 60, y + 5, 3, SSD1306_WHITE);
}

/**
 * 2. Upright Sitting Cat (Curious, Excited, Cranky, Thirsty)
 * Width ~36px, Height ~36px
 */
inline void drawUprightCat(int16_t x, int16_t y, const char* expr, bool isBlinking, int16_t tailSwing = 0) {
  if (!oledOnline) return;

  // Ears
  display.drawPixel(x + 5, y - 10, SSD1306_WHITE);
  display.drawFastHLine(x + 4, y - 9, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 3, y - 8, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y - 7, 7, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y - 6, 9, SSD1306_WHITE);

  display.drawPixel(x + 23, y - 10, SSD1306_WHITE);
  display.drawFastHLine(x + 22, y - 9, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 21, y - 8, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 20, y - 7, 7, SSD1306_WHITE);
  display.drawFastHLine(x + 19, y - 6, 9, SSD1306_WHITE);

  // Head Contour
  display.drawFastHLine(x + 9, y - 6, 11, SSD1306_WHITE);
  display.drawFastVLine(x, y - 5, 12, SSD1306_WHITE);
  display.drawFastVLine(x + 28, y - 5, 12, SSD1306_WHITE);
  display.drawFastHLine(x + 5, y + 7, 19, SSD1306_WHITE); // Chin

  // Whiskers & Nose
  display.drawFastHLine(x - 4, y + 1, 4, SSD1306_WHITE);
  display.drawFastHLine(x - 3, y + 4, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 29, y + 1, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 29, y + 4, 3, SSD1306_WHITE);
  display.drawPixel(x + 14, y + 1, SSD1306_WHITE);

  // Body & Front Paws
  display.drawFastVLine(x + 4, y + 8, 12, SSD1306_WHITE);
  display.drawFastVLine(x + 24, y + 8, 12, SSD1306_WHITE);
  display.drawFastHLine(x + 4, y + 20, 21, SSD1306_WHITE); // Seat line

  display.drawFastVLine(x + 11, y + 11, 9, SSD1306_WHITE);
  display.drawFastVLine(x + 17, y + 11, 9, SSD1306_WHITE);
  display.drawFastHLine(x + 9, y + 19, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 16, y + 19, 4, SSD1306_WHITE);

  // Tail
  display.drawFastVLine(x + 26 + tailSwing, y + 9, 9, SSD1306_WHITE);
  display.drawFastHLine(x + 26 + tailSwing, y + 8, 4, SSD1306_WHITE);

  // Facial Expressions
  if (strcmp(expr, "curious") == 0) {
    if (isBlinking) {
      display.drawFastHLine(x + 5, y - 1, 6, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y - 1, 6, SSD1306_WHITE);
    } else {
      // Big round eyes
      display.drawRect(x + 5, y - 3, 6, 6, SSD1306_WHITE);
      display.drawPixel(x + 7, y - 2, SSD1306_WHITE);
      display.drawPixel(x + 8, y - 1, SSD1306_WHITE);

      display.drawRect(x + 18, y - 3, 6, 6, SSD1306_WHITE);
      display.drawPixel(x + 20, y - 2, SSD1306_WHITE);
      display.drawPixel(x + 21, y - 1, SSD1306_WHITE);
    }
    display.drawPixel(x + 13, y + 3, SSD1306_WHITE);
    display.drawPixel(x + 15, y + 3, SSD1306_WHITE);
  } else if (strcmp(expr, "excited") == 0) {
    if (isBlinking) {
      display.drawFastHLine(x + 6, y - 1, 5, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y - 1, 5, SSD1306_WHITE);
    } else {
      // Chevrons ><
      display.drawPixel(x + 6, y - 3, SSD1306_WHITE);
      display.drawPixel(x + 7, y - 2, SSD1306_WHITE);
      display.drawPixel(x + 8, y - 1, SSD1306_WHITE);
      display.drawPixel(x + 7, y, SSD1306_WHITE);
      display.drawPixel(x + 6, y + 1, SSD1306_WHITE);

      display.drawPixel(x + 22, y - 3, SSD1306_WHITE);
      display.drawPixel(x + 21, y - 2, SSD1306_WHITE);
      display.drawPixel(x + 20, y - 1, SSD1306_WHITE);
      display.drawPixel(x + 21, y, SSD1306_WHITE);
      display.drawPixel(x + 22, y + 1, SSD1306_WHITE);
    }
    display.drawFastHLine(x + 12, y + 3, 5, SSD1306_WHITE);
    display.drawFastHLine(x + 13, y + 4, 3, SSD1306_WHITE);
  } else if (strcmp(expr, "cranky") == 0) {
    if (isBlinking) {
      display.drawFastHLine(x + 6, y, 6, SSD1306_WHITE);
      display.drawFastHLine(x + 17, y, 6, SSD1306_WHITE);
    } else {
      // Slanted angry brows \ /
      display.drawPixel(x + 6, y - 3, SSD1306_WHITE);
      display.drawPixel(x + 7, y - 2, SSD1306_WHITE);
      display.drawFastHLine(x + 8, y - 1, 3, SSD1306_WHITE);
      display.drawFastHLine(x + 7, y, 4, SSD1306_WHITE);

      display.drawPixel(x + 22, y - 3, SSD1306_WHITE);
      display.drawPixel(x + 21, y - 2, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y - 1, 3, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y, 4, SSD1306_WHITE);
    }
    display.drawFastHLine(x + 12, y + 4, 5, SSD1306_WHITE);
  } else if (strcmp(expr, "thirsty") == 0) {
    if (isBlinking) {
      display.drawFastHLine(x + 6, y, 5, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y, 5, SSD1306_WHITE);
    } else {
      // Droopy eyes
      display.drawFastHLine(x + 6, y - 2, 5, SSD1306_WHITE);
      display.drawPixel(x + 9, y, SSD1306_WHITE);
      display.drawFastHLine(x + 18, y - 2, 5, SSD1306_WHITE);
      display.drawPixel(x + 19, y, SSD1306_WHITE);
    }
    display.drawPixel(x + 13, y + 4, SSD1306_WHITE);
    display.drawPixel(x + 14, y + 3, SSD1306_WHITE);
    display.drawPixel(x + 15, y + 4, SSD1306_WHITE);
  }
}

/**
 * 3. Celebrating Cat (Paws in the Air \O/)
 */
inline void drawCelebratingCat(int16_t x, int16_t y, bool isBlinking, int16_t bounce = 0) {
  if (!oledOnline) return;
  int16_t curY = y + bounce;

  // Ears
  display.drawPixel(x + 5, curY - 10, SSD1306_WHITE);
  display.drawFastHLine(x + 4, curY - 9, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 3, curY - 8, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 2, curY - 7, 7, SSD1306_WHITE);

  display.drawPixel(x + 23, curY - 10, SSD1306_WHITE);
  display.drawFastHLine(x + 22, curY - 9, 3, SSD1306_WHITE);
  display.drawFastHLine(x + 21, curY - 8, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 20, curY - 7, 7, SSD1306_WHITE);

  // Head Crown & Boundary
  display.drawFastHLine(x + 9, curY - 6, 11, SSD1306_WHITE);
  display.drawFastVLine(x, curY - 5, 11, SSD1306_WHITE);
  display.drawFastVLine(x + 28, curY - 5, 11, SSD1306_WHITE);
  display.drawFastHLine(x + 4, curY + 6, 21, SSD1306_WHITE);

  // Eyes
  if (isBlinking) {
    display.drawFastHLine(x + 6, curY - 1, 5, SSD1306_WHITE);
    display.drawFastHLine(x + 18, curY - 1, 5, SSD1306_WHITE);
  } else {
    display.drawFastHLine(x + 6, curY - 2, 4, SSD1306_WHITE);
    display.drawPixel(x + 5, curY - 1, SSD1306_WHITE);
    display.drawPixel(x + 10, curY - 1, SSD1306_WHITE);

    display.drawFastHLine(x + 19, curY - 2, 4, SSD1306_WHITE);
    display.drawPixel(x + 18, curY - 1, SSD1306_WHITE);
    display.drawPixel(x + 23, curY - 1, SSD1306_WHITE);
  }

  // Smile
  display.drawPixel(x + 14, curY + 1, SSD1306_WHITE);
  display.drawFastHLine(x + 12, curY + 3, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 13, curY + 4, 3, SSD1306_WHITE);

  // Body
  display.drawFastVLine(x + 6, curY + 7, 14, SSD1306_WHITE);
  display.drawFastVLine(x + 22, curY + 7, 14, SSD1306_WHITE);
  display.drawFastHLine(x + 6, curY + 21, 17, SSD1306_WHITE);

  // Raised Paws \ O /
  display.drawFastHLine(x - 5, curY - 2, 4, SSD1306_WHITE);
  display.drawFastVLine(x - 2, curY - 2, 9, SSD1306_WHITE);
  display.drawFastHLine(x - 6, curY - 3, 4, SSD1306_WHITE);

  display.drawFastHLine(x + 29, curY - 2, 4, SSD1306_WHITE);
  display.drawFastVLine(x + 30, curY - 2, 9, SSD1306_WHITE);
  display.drawFastHLine(x + 30, curY - 3, 4, SSD1306_WHITE);
}

#endif // PURRPAL_CAT_H
