/**
 * PurrPal — 4-Directional Optical Gesture Engine (UP, DOWN, LEFT, RIGHT)
 * Powered by APDS-9960 4-Quadrant Photodiode Array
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
 * - APDS INT -> NodeMCU D6 (Optional)
 * - APDS VL  -> NodeMCU VIN (5V)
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

// Hardware Registers
#define APDS_ENABLE    0x80
#define APDS_ATIME     0x81
#define APDS_WTIME     0x83
#define APDS_PPULSE    0x8E
#define APDS_CONTROL   0x8F
#define APDS_CONFIG2   0x90
#define APDS_ID        0x92
#define APDS_STATUS    0x93
#define APDS_CDATAL    0x94
#define APDS_CDATAH    0x95
#define APDS_PDATA     0x9C
#define APDS_GCONF1    0xA0
#define APDS_GCONF2    0xA2
#define APDS_GPULSE    0xA9
#define APDS_GCONF4    0xAB
#define APDS_GFLVL     0xAE
#define APDS_GSTATUS   0xAF
#define APDS_GFIFO_U   0xFC
#define APDS_AICLEAR   0xE7

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

bool init4WayGestureEngine();
void writeReg(uint8_t reg, uint8_t val);
uint8_t readReg(uint8_t reg);
uint16_t readAmbientLight();
int decode4WayGesture();
void drawCatGesture(const char* gestureTitle, int eyeOffsetX, int eyeOffsetY, char arrow);

uint16_t ambientFloor = 100;
unsigned long lastGestureTime = 0;
int lastDetectedGesture = 0; // 0=None, 1=UP, 2=DOWN, 3=LEFT, 4=RIGHT

void setup() {
  Serial.begin(115200);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(10, 20);
  display.print(F("4-WAY GESTURE LAB"));
  display.drawFastHLine(6, 32, 116, SSD1306_WHITE);
  display.setCursor(14, 42);
  display.print(F("Starting Engine..."));
  display.display();
  delay(800);

  init4WayGestureEngine();

  // Measure ambient light
  long sum = 0;
  for (int i = 0; i < 10; i++) {
    sum += readAmbientLight();
    delay(20);
  }
  ambientFloor = sum / 10;

  drawCatGesture("SWIPE: ^ v < >", 0, 0, ' ');
}

void loop() {
  // Check for 4-way gesture motion
  int gesture = decode4WayGesture();

  if (gesture != 0) {
    lastDetectedGesture = gesture;
    lastGestureTime = millis();

    if (gesture == 1) {
      Serial.println(F(">>> GESTURE DETECTED: [ UP ] ^^"));
      drawCatGesture("SWIPE UP! ^^", 0, -3, '^');
    } else if (gesture == 2) {
      Serial.println(F(">>> GESTURE DETECTED: [ DOWN ] vv"));
      drawCatGesture("SWIPE DOWN! vv", 0, 3, 'v');
    } else if (gesture == 3) {
      Serial.println(F(">>> GESTURE DETECTED: [ LEFT ] <<"));
      drawCatGesture("SWIPE LEFT! <<", -4, 0, '<');
    } else if (gesture == 4) {
      Serial.println(F(">>> GESTURE DETECTED: [ RIGHT ] >>"));
      drawCatGesture("SWIPE RIGHT! >>", 4, 0, '>');
    }
    delay(450); // Debounce between swipes
  } else {
    // If no gesture for 1.8 seconds, return cat to resting center
    if (millis() - lastGestureTime > 1800) {
      static unsigned long lastBlink = 0;
      static bool blink = false;
      if (millis() - lastBlink > 2500) {
        lastBlink = millis();
        blink = !blink;
      }
      drawCatGesture("SWIPE: ^ v < >", 0, 0, ' ');
    }
  }

  delay(20); // 50 updates per second!
}

/**
 * High-Speed FIFO Gesture Decoder
 * Analyzes differential entry/exit vectors of U, D, L, R optical channels
 */
int decode4WayGesture() {
  uint8_t fifo_level = readReg(APDS_GFLVL);
  if (fifo_level < 4) return 0; // Not enough datasets yet

  // Read FIFO datasets
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(APDS_GFIFO_U);
  Wire.endTransmission();

  int count = min((int)fifo_level, 16);
  Wire.requestFrom((uint8_t)APDS_ADDR, (uint8_t)(count * 4));

  int firstU = 0, firstD = 0, firstL = 0, firstR = 0;
  int lastU = 0, lastD = 0, lastL = 0, lastR = 0;

  for (int i = 0; i < count; i++) {
    if (Wire.available() >= 4) {
      uint8_t u = Wire.read();
      uint8_t d = Wire.read();
      uint8_t l = Wire.read();
      uint8_t r = Wire.read();

      if (i == 0) {
        firstU = u; firstD = d; firstL = l; firstR = r;
      }
      lastU = u; lastD = d; lastL = l; lastR = r;
    }
  }

  // Calculate entry/exit spatial vectors
  int ud_delta = (lastU - firstU) - (lastD - firstD);
  int lr_delta = (lastL - firstL) - (lastR - firstR);

  // Clear FIFO residual data
  writeReg(APDS_AICLEAR, 0x00);

  // Direction Decision Logic
  if (abs(lr_delta) > abs(ud_delta) && abs(lr_delta) > 8) {
    return (lr_delta > 0) ? 3 : 4; // 3 = LEFT, 4 = RIGHT
  } else if (abs(ud_delta) > 8) {
    return (ud_delta > 0) ? 1 : 2;  // 1 = UP, 2 = DOWN
  }

  return 0;
}

bool init4WayGestureEngine() {
  // 1. Reset
  writeReg(APDS_ENABLE, 0x00);
  delay(15);

  // 2. Optical Timing
  writeReg(APDS_ATIME, 0xFF);    // 2.78ms
  writeReg(APDS_WTIME, 0xFF);    // 2.78ms
  writeReg(APDS_PPULSE, 0x89);   // 10 pulses, 16us length
  writeReg(APDS_CONTROL, 0x31);  // 100mA LED drive, 8x Gain
  writeReg(APDS_CONFIG2, 0x01);  // Clear saturation

  // 3. Gesture Engine Setup
  writeReg(APDS_GCONF1, 0x00);   // All exit masks active, 1 dataset threshold
  writeReg(APDS_GCONF2, 0x41);   // 4x gesture gain, 100mA LED drive
  writeReg(APDS_GPULSE, 0xC9);   // 10 gesture pulses of 32us (Strong signal)
  writeReg(APDS_GCONF4, 0x01);   // GMODE: 1 (Force Gesture Engine Active!)

  // 4. Power ON: PON(1) + PEN(4) + WEN(8) + GEN(64) = 0x4D (77)
  writeReg(APDS_ENABLE, 0x4D);
  delay(20);

  Serial.println(F("[GESTURES] 4-Way Optical FIFO Engine Online (UP/DOWN/LEFT/RIGHT)!"));
  return true;
}

void writeReg(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

uint8_t readReg(uint8_t reg) {
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(reg);
  Wire.endTransmission();
  Wire.requestFrom((uint8_t)APDS_ADDR, (uint8_t)1);
  return Wire.available() ? Wire.read() : 0;
}

uint16_t readAmbientLight() {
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

/**
 * Draws the reactive Cat that tracks the hand direction
 */
void drawCatGesture(const char* gestureTitle, int eyeOffsetX, int eyeOffsetY, char arrow) {
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Header
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 5);
  display.print(gestureTitle);
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Directional Indicator Box (Right corner)
  if (arrow != ' ') {
    display.drawRect(106, 20, 16, 16, SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(111, 24);
    display.print(arrow);
  }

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

  // Dynamic Eyes tracking your hand!
  int leftEyeX  = 49 + eyeOffsetX;
  int leftEyeY  = 30 + eyeOffsetY;
  int rightEyeX = 77 + eyeOffsetX;
  int rightEyeY = 30 + eyeOffsetY;

  display.fillCircle(leftEyeX, leftEyeY, 3, SSD1306_WHITE);
  display.fillCircle(rightEyeX, rightEyeY, 3, SSD1306_WHITE);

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

  // Bottom Footer
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(14, 52);
  display.print(F("4-WAY TOUCHLESS"));

  display.display();
}
