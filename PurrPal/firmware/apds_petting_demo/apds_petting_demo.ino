/**
 * PurrPal — Touchless Optical Petting & Gesture Demo!
 * Powered by APDS-9960 Optical Silicon Array (Shadow-Pulse Engine)
 * 
 * Hardware Connections:
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * - OLED VCC -> NodeMCU 3V3
 * - OLED GND -> NodeMCU GND
 * 
 * - APDS SCL -> NodeMCU D1
 * - APDS SDA -> NodeMCU D2
 * - APDS VCC -> NodeMCU 3V3
 * - APDS GND -> NodeMCU GND
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4 // NodeMCU D2
#define PIN_SCL 5 // NodeMCU D1
#define APDS_ADDR 0x39

#define APDS_ENABLE    0x80
#define APDS_ATIME     0x81
#define APDS_CONTROL   0x8F
#define APDS_CDATAL    0x94
#define APDS_CDATAH    0x95

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

uint16_t readClearLight();
void writeReg(uint8_t reg, uint8_t val);
void drawCatScreen(const char* status, bool happyEyes, int habitsDone, int lovePoints);

// Dynamic Ambient Calibration
uint16_t roomBaseline = 100;
int habitCount = 0;
int loveScore = 0;

unsigned long shadowStartTime = 0;
bool isHandHovering = false;

void setup() {
  Serial.begin(115200);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  // Optical Engine Init
  writeReg(APDS_ENABLE, 0x00);
  delay(10);
  writeReg(APDS_ATIME, 0xF6);   // 27ms integration
  writeReg(APDS_CONTROL, 0x01); // 4x Gain
  writeReg(APDS_ENABLE, 0x03);  // Power ON + Ambient Light Enable
  delay(50);

  // Auto-calibrate room light level
  long sum = 0;
  for (int i = 0; i < 10; i++) {
    sum += readClearLight();
    delay(30);
  }
  roomBaseline = sum / 10;
  if (roomBaseline < 30) roomBaseline = 80;

  Serial.print(F("[PURRPAL] Optical Engine Ready! Baseline: "));
  Serial.println(roomBaseline);

  drawCatScreen("READY! WAVE OR PET", false, habitCount, loveScore);
}

void loop() {
  uint16_t light = readClearLight();

  // Dynamic Threshold: A hand shadow reduces light to < 40% of baseline
  uint16_t shadowThreshold = roomBaseline * 0.40;
  if (shadowThreshold < 15) shadowThreshold = 25;

  bool handPresent = (light <= shadowThreshold);

  if (handPresent) {
    if (!isHandHovering) {
      // Hand just arrived!
      isHandHovering = true;
      shadowStartTime = millis();
    } else {
      // Hand is hovering over the cat -> PETTING!
      unsigned long duration = millis() - shadowStartTime;
      if (duration > 300) {
        loveScore += 2;
        drawCatScreen("PETTING CAT! ^.^", true, habitCount, loveScore);
        delay(120);
      }
    }
  } else {
    if (isHandHovering) {
      // Hand was just lifted! Check if it was a quick wave / swipe
      unsigned long duration = millis() - shadowStartTime;
      isHandHovering = false;

      if (duration >= 80 && duration <= 600) {
        // Quick Wave -> Habit Completed!
        habitCount++;
        drawCatScreen("SWIPE! HABIT DONE!", true, habitCount, loveScore);
        delay(600);
      }
    }

    // Resting cat (natural blink)
    static unsigned long lastBlink = 0;
    static bool blinkState = false;
    if (millis() - lastBlink > 2800) {
      lastBlink = millis();
      blinkState = !blinkState;
    }

    drawCatScreen("PURRPAL: DESK COMPANION", blinkState, habitCount, loveScore);
  }

  delay(40); // 25 FPS
}

uint16_t readClearLight() {
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(APDS_CDATAL);
  Wire.endTransmission();

  Wire.requestFrom((uint8_t)APDS_ADDR, (uint8_t)2);
  if (Wire.available() >= 2) {
    uint8_t l = Wire.read();
    uint8_t h = Wire.read();
    return (h << 8) | l;
  }
  return 0;
}

void writeReg(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

void drawCatScreen(const char* status, bool happyEyes, int habitsDone, int lovePoints) {
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Title Bar
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 5);
  display.print(status);
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Cat Ears
  display.drawPixel(45, 19, SSD1306_WHITE);
  display.drawFastHLine(44, 20, 3, SSD1306_WHITE);
  display.drawFastHLine(43, 21, 5, SSD1306_WHITE);
  display.drawFastHLine(42, 22, 7, SSD1306_WHITE);

  display.drawPixel(81, 19, SSD1306_WHITE);
  display.drawFastHLine(80, 20, 3, SSD1306_WHITE);
  display.drawFastHLine(79, 21, 5, SSD1306_WHITE);
  display.drawFastHLine(78, 22, 7, SSD1306_WHITE);

  // Head Outline
  display.drawFastHLine(49, 22, 29, SSD1306_WHITE);
  display.drawFastVLine(40, 23, 18, SSD1306_WHITE);
  display.drawFastVLine(86, 23, 18, SSD1306_WHITE);
  display.drawFastHLine(42, 41, 43, SSD1306_WHITE);

  // Eyes
  if (happyEyes) {
    // Happy Purring curved eyes ^^
    display.drawFastHLine(46, 28, 8, SSD1306_WHITE);
    display.drawPixel(44, 30, SSD1306_WHITE);
    display.drawPixel(55, 30, SSD1306_WHITE);
    display.drawFastHLine(72, 28, 8, SSD1306_WHITE);
    display.drawPixel(70, 30, SSD1306_WHITE);
    display.drawPixel(81, 30, SSD1306_WHITE);
  } else {
    // Open Cute Eyes o.o
    display.fillCircle(49, 30, 3, SSD1306_WHITE);
    display.fillCircle(77, 30, 3, SSD1306_WHITE);
  }

  // Nose & Cute Mouth :3
  display.drawPixel(63, 34, SSD1306_WHITE);
  display.drawPixel(61, 36, SSD1306_WHITE);
  display.drawPixel(65, 36, SSD1306_WHITE);
  display.drawPixel(60, 35, SSD1306_WHITE);
  display.drawPixel(66, 35, SSD1306_WHITE);

  // Whiskers
  display.drawFastHLine(30, 30, 7, SSD1306_WHITE);
  display.drawFastHLine(31, 34, 6, SSD1306_WHITE);
  display.drawFastHLine(89, 30, 7, SSD1306_WHITE);
  display.drawFastHLine(89, 34, 6, SSD1306_WHITE);

  // Bottom Scoreboard
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 52);
  display.print(F("Habits: "));
  display.print(habitsDone);
  display.print(F(" | Love: "));
  display.print(lovePoints);

  display.display();
}
