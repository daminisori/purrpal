/**
 * PurrPal — Touchless PIR Motion Sensor Demo
 * Supports BOTH Pin D0 and Pin D5 automatically!
 * 
 * Hardware Connections:
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * - OLED VCC -> NodeMCU 3V3 (Red Rail)
 * - OLED GND -> NodeMCU GND (Blue Rail)
 * 
 * - PIR VCC  -> NodeMCU VIN (5V from USB)
 * - PIR GND  -> NodeMCU GND (Blue Rail)
 * - PIR OUT  -> NodeMCU Pin D0 OR Pin D5!
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4   // NodeMCU D2
#define PIN_SCL 5   // NodeMCU D1

// Accept PIR on either D0 or D5!
#define PIN_PIR_D0 16 // NodeMCU D0
#define PIN_PIR_D5 14 // NodeMCU D5

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

bool wasMotionDetected = false;
unsigned long motionCount = 0;

void drawCatState(bool isHumanPresent);

void setup() {
  Serial.begin(115200);

  pinMode(PIN_PIR_D0, INPUT);
  pinMode(PIN_PIR_D5, INPUT);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  // Calibration warmup
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(14, 18);
  display.print(F("PIR SENSOR WARMUP"));
  display.drawFastHLine(10, 30, 108, SSD1306_WHITE);
  display.setCursor(16, 40);
  display.print(F("Calibrating dome..."));
  display.display();
  delay(1200);

  drawCatState(false);
}

void loop() {
  // Read both D0 and D5!
  bool motionD0 = (digitalRead(PIN_PIR_D0) == HIGH);
  bool motionD5 = (digitalRead(PIN_PIR_D5) == HIGH);
  bool motion = (motionD0 || motionD5);

  if (motion != wasMotionDetected) {
    wasMotionDetected = motion;

    if (motion) {
      motionCount++;
      Serial.println(F(">> MOTION DETECTED! Cat Waking Up!"));
    } else {
      Serial.println(F(">> IDLE: Cat going to sleep (zzz)..."));
    }

    drawCatState(motion);
  }

  delay(40);
}

void drawCatState(bool isHumanPresent) {
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Title Bar
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 5);
  if (isHumanPresent) {
    display.print(F("STATUS: HUMAN AT DESK!"));
  } else {
    display.print(F("STATUS: SLEEPING (zzz)"));
  }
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

  // Head
  display.drawFastHLine(49, 22, 29, SSD1306_WHITE);
  display.drawFastVLine(40, 23, 18, SSD1306_WHITE);
  display.drawFastVLine(86, 23, 18, SSD1306_WHITE);
  display.drawFastHLine(42, 41, 43, SSD1306_WHITE);

  // Eyes
  if (isHumanPresent) {
    // Wide Awake Alert Eyes (o.o)
    display.fillCircle(49, 30, 3, SSD1306_WHITE);
    display.fillCircle(77, 30, 3, SSD1306_WHITE);
  } else {
    // Sleeping Peaceful Eyes (--)
    display.drawFastHLine(44, 30, 12, SSD1306_WHITE);
    display.drawFastHLine(70, 30, 12, SSD1306_WHITE);
  }

  // Nose & Mouth :3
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

  // Bottom Status
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 52);
  if (isHumanPresent) {
    display.print(F("WAKING UP! MOTION: #"));
    display.print(motionCount);
  } else {
    display.print(F("Sit at desk or wave..."));
  }

  display.display();
}
