/**
 * display.h — SSD1306 128x64 OLED Display Driver & Graphics Utilities
 * 
 * Target: 0.96" I2C Monochrome OLED (0x3C)
 * Libraries: Adafruit_GFX and Adafruit_SSD1306
 * 
 * Key Features:
 * - Safe hardware initialization with error isolation (continues gracefully if OLED disconnected).
 * - 128x64 Framebuffer management.
 * - Hardware fast drawing primitives and pixel-art icon helpers.
 */

#ifndef PURRPAL_DISPLAY_H
#define PURRPAL_DISPLAY_H

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "config.h"

// Hardware instance and status flag
extern Adafruit_SSD1306 display;
extern bool oledOnline;

#ifndef DISPLAY_GLOBAL_VARS_DEFINED
#define DISPLAY_GLOBAL_VARS_DEFINED
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool oledOnline = false;
#endif

// Function Prototypes
bool initDisplay();
void clearDisplayBuffer();
void flushDisplay();
void drawHeader(const char* title, const char* rightStatus = nullptr);
void drawProgressBar(int16_t x, int16_t y, int16_t w, int16_t h, int current, int max);
void drawIconPaw(int16_t x, int16_t y);
void drawIconHeart(int16_t x, int16_t y);
void drawIconSparkle(int16_t x, int16_t y);
void drawIconDrop(int16_t x, int16_t y);

inline bool initDisplay() {
  Serial.print(F("[OLED] Initializing SSD1306 at I2C 0x"));
  Serial.println(OLED_I2C_ADDR, HEX);

  // Configure I2C bus pins and breadboard-safe standard clock (100 kHz)
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.setClock(100000);

  // Probe SSD1306 allocation
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_I2C_ADDR)) {
    Serial.println(F("[OLED] ERROR: SSD1306 allocation failed. Check wiring/power!"));
    oledOnline = false;
    return false;
  }

  oledOnline = true;
  display.clearDisplay();
  display.setTextWrap(false);
  display.setTextColor(SSD1306_WHITE);

  // Splash Screen
  drawHeader("PURRPAL", "BOOT");
  drawIconPaw(4, 2);
  drawIconPaw(116, 2);
  display.setTextSize(1);
  display.setCursor(14, 26);
  display.print(F("Desk Cat Companion"));
  display.setCursor(22, 40);
  display.print(F("IIIT Naya Raipur"));
  display.drawFastHLine(14, 52, 100, SSD1306_WHITE);
  display.display();
  delay(600); // Brief starter hold for splash

  display.clearDisplay();
  display.display();
  Serial.println(F("[OLED] SSD1306 display online (128x64 mono framebuffer)."));
  return true;
}

inline void clearDisplayBuffer() {
  if (!oledOnline) return;
  display.clearDisplay();
}

inline void flushDisplay() {
  if (!oledOnline) return;
  display.display();
}

inline void drawHeader(const char* title, const char* rightStatus) {
  if (!oledOnline) return;
  display.setTextSize(1);
  display.setCursor(18, 2);
  display.print(title);

  if (rightStatus != nullptr) {
    int16_t rx = SCREEN_WIDTH - (strlen(rightStatus) * 6) - 4;
    display.setCursor(rx, 2);
    display.print(rightStatus);
  }

  // Divider rule separating header from viewport
  display.drawFastHLine(0, 11, SCREEN_WIDTH, SSD1306_WHITE);
}

inline void drawProgressBar(int16_t x, int16_t y, int16_t w, int16_t h, int current, int max) {
  if (!oledOnline) return;
  display.drawRect(x, y, w, h, SSD1306_WHITE);
  int innerW = w - 4;
  int innerH = h - 4;
  int safeMax = (max > 0) ? max : 1;
  int fillW = (current >= safeMax) ? innerW : (current * innerW) / safeMax;

  if (fillW > 0 && innerH > 0) {
    display.fillRect(x + 2, y + 2, fillW, innerH, SSD1306_WHITE);
  }
}

// 5x5 Compact Pixel-Art Icons
inline void drawIconPaw(int16_t x, int16_t y) {
  if (!oledOnline) return;
  display.drawPixel(x + 1, y, SSD1306_WHITE);
  display.drawPixel(x + 4, y, SSD1306_WHITE);
  display.drawFastHLine(x, y + 1, 2, SSD1306_WHITE);
  display.drawFastHLine(x + 4, y + 1, 2, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 3, 4, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y + 4, 2, SSD1306_WHITE);
}

inline void drawIconHeart(int16_t x, int16_t y) {
  if (!oledOnline) return;
  display.drawFastHLine(x + 1, y, 2, SSD1306_WHITE);
  display.drawFastHLine(x + 4, y, 2, SSD1306_WHITE);
  display.drawFastHLine(x, y + 1, 7, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 2, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 2, y + 3, 3, SSD1306_WHITE);
  display.drawPixel(x + 3, y + 4, SSD1306_WHITE);
}

inline void drawIconSparkle(int16_t x, int16_t y) {
  if (!oledOnline) return;
  display.drawPixel(x + 2, y, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 1, 3, SSD1306_WHITE);
  display.drawFastHLine(x, y + 2, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 3, 3, SSD1306_WHITE);
  display.drawPixel(x + 2, y + 4, SSD1306_WHITE);
}

inline void drawIconDrop(int16_t x, int16_t y) {
  if (!oledOnline) return;
  display.drawPixel(x + 2, y, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 1, 3, SSD1306_WHITE);
  display.drawFastHLine(x, y + 2, 5, SSD1306_WHITE);
  display.drawFastHLine(x, y + 3, 5, SSD1306_WHITE);
  display.drawFastHLine(x + 1, y + 4, 3, SSD1306_WHITE);
}

#endif // PURRPAL_DISPLAY_H
