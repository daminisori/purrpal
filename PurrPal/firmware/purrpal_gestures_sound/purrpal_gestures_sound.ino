/**
 * PurrPal — Touchless Gesture + Sound Master Live Demo!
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
 * 
 * - Buzzer (+) -> NodeMCU D0 (GPIO 16) [or D5]
 * - Buzzer (-) -> NodeMCU GND
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4     // NodeMCU D2
#define PIN_SCL 5     // NodeMCU D1
#define PIN_BUZZER 16 // NodeMCU D0 (GPIO 16)
#define APDS_ADDR 0x39

#define APDS_ENABLE    0x80
#define APDS_ATIME     0x81
#define APDS_CONTROL   0x8F
#define APDS_CDATAL    0x94
#define APDS_CDATAH    0x95

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

uint16_t readClearLight();
void writeReg(uint8_t reg, uint8_t val);
void drawCatFrame(const char* gestureLabel, int eyeType, int habits, int love);

// Sound functions
void playChirp();
void playPurr();
void playCelebrateFanfare();

uint16_t roomBaseline = 100;
int habitCount = 0;
int lovePoints = 0;

unsigned long handEntryTime = 0;
unsigned long handExitTime = 0;
unsigned long lastWaveTime = 0;
bool isHandPresent = false;
bool isSleeping = false;

void setup() {
  Serial.begin(115200);

  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(14, 18);
  display.print(F("PURRPAL SOUND+OPTIC"));
  display.drawFastHLine(6, 30, 116, SSD1306_WHITE);
  display.setCursor(12, 42);
  display.print(F("Booting subsystems..."));
  display.display();

  // Optical Engine Init
  writeReg(APDS_ENABLE, 0x00);
  delay(10);
  writeReg(APDS_ATIME, 0xF6);   // 27ms integration
  writeReg(APDS_CONTROL, 0x01); // 4x Gain
  writeReg(APDS_ENABLE, 0x03);  // Power ON + ALS Enable
  delay(50);

  // Auto-calibrate room baseline light
  long sum = 0;
  for (int i = 0; i < 10; i++) {
    sum += readClearLight();
    delay(25);
  }
  roomBaseline = sum / 10;
  if (roomBaseline < 30) roomBaseline = 80;

  // Welcome audio confirmation!
  playChirp();
  delay(80);
  playChirp();

  drawCatFrame("GESTURES + AUDIO ON!", 0, habitCount, lovePoints);
}

void loop() {
  uint16_t light = readClearLight();

  uint16_t shadowThreshold = roomBaseline * 0.40;
  if (shadowThreshold < 15) shadowThreshold = 25;

  bool handDetectedNow = (light <= shadowThreshold);
  unsigned long now = millis();

  if (handDetectedNow) {
    if (!isHandPresent) {
      if (now - handExitTime >= 220) {
        isHandPresent = true;
        handEntryTime = now;
      }
    } else {
      unsigned long hoverDuration = now - handEntryTime;

      if (hoverDuration > 2500) {
        // GESTURE 4: SLEEP
        isSleeping = true;
        drawCatFrame("CAT SLEEPING... (zzz)", 3, habitCount, lovePoints);
        delay(80);
      } else if (hoverDuration > 400) {
        // GESTURE 1: TOUCHLESS PETTING -> PURRS WITH SOUND!
        isSleeping = false;
        lovePoints += 1;
        drawCatFrame("PETTING! LOVE +1 <3", 1, habitCount, lovePoints);
        playPurr(); // Real acoustic cat purr!
        delay(60);
      }
    }
  } else {
    if (isHandPresent) {
      unsigned long waveDuration = now - handEntryTime;
      isHandPresent = false;
      handExitTime = now;

      if (isSleeping) {
        isSleeping = false;
        drawCatFrame("WAKING UP! STRETCH!", 2, habitCount, lovePoints);
        playChirp();
        delay(600);
      } else if (waveDuration >= 80 && waveDuration <= 600) {
        if (now - lastWaveTime <= 1200 && (now - lastWaveTime >= 300)) {
          // GESTURE 3: DOUBLE WAVE HIGH-FIVE!
          lovePoints += 5;
          drawCatFrame("HIGH-FIVE! (O.O)", 2, habitCount, lovePoints);
          playCelebrateFanfare(); // Triple celebratory chirp!
          delay(800);
        } else {
          // GESTURE 2: SINGLE SWIPE
          habitCount++;
          lastWaveTime = now;
          drawCatFrame("SWIPE! HABIT +1! (^.o)", 4, habitCount, lovePoints);
          playChirp(); // Confirm chirp!
          delay(500);
        }
      }
    }

    // Default Idle State: Natural Blink
    static unsigned long lastBlink = 0;
    static bool blinkState = false;
    if (now - lastBlink > 2800) {
      lastBlink = now;
      blinkState = !blinkState;
    }

    drawCatFrame("PURRPAL: DESK BUDDY", blinkState ? 1 : 0, habitCount, lovePoints);
  }

  delay(25);
}

void playChirp() {
  digitalWrite(PIN_BUZZER, HIGH);
  delay(25);
  digitalWrite(PIN_BUZZER, LOW);
}

void playPurr() {
  for (int p = 0; p < 6; p++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delayMicroseconds(350);
    digitalWrite(PIN_BUZZER, LOW);
    delayMicroseconds(650);
  }
}

void playCelebrateFanfare() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delay(30);
    digitalWrite(PIN_BUZZER, LOW);
    delay(40);
  }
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
  Wire.endTransmission();
}

void drawCatFrame(const char* gestureLabel, int eyeType, int habits, int love) {
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 5);
  display.print(gestureLabel);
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

  // Animated Eyes
  if (eyeType == 1) {
    // Happy / Petting (^.^)
    display.drawFastHLine(46, 28, 8, SSD1306_WHITE);
    display.drawPixel(44, 30, SSD1306_WHITE);
    display.drawPixel(55, 30, SSD1306_WHITE);
    display.drawFastHLine(72, 28, 8, SSD1306_WHITE);
    display.drawPixel(70, 30, SSD1306_WHITE);
    display.drawPixel(81, 30, SSD1306_WHITE);
  } else if (eyeType == 2) {
    // Excited / High-Five (O.O)
    display.fillCircle(49, 30, 4, SSD1306_WHITE);
    display.fillCircle(77, 30, 4, SSD1306_WHITE);
  } else if (eyeType == 3) {
    // Sleeping (--)
    display.drawFastHLine(44, 30, 12, SSD1306_WHITE);
    display.drawFastHLine(70, 30, 12, SSD1306_WHITE);
  } else if (eyeType == 4) {
    // Wink (^.o)
    display.drawFastHLine(46, 28, 8, SSD1306_WHITE);
    display.drawPixel(44, 30, SSD1306_WHITE);
    display.drawPixel(55, 30, SSD1306_WHITE);
    display.fillCircle(77, 30, 3, SSD1306_WHITE);
  } else {
    // Alert (o.o)
    display.fillCircle(49, 30, 3, SSD1306_WHITE);
    display.fillCircle(77, 30, 3, SSD1306_WHITE);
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

  // Bottom Scoreboard
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 52);
  display.print(F("Habits: "));
  display.print(habits);
  display.print(F(" | Love: "));
  display.print(love);

  display.display();
}
