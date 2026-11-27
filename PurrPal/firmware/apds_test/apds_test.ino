/**
 * apds_test.ino — Continuous Live APDS-9960 Proximity Radar
 * 
 * Target: ESP8266 NodeMCU
 * Fix: Enables WEN (Wait Timer) so proximity conversions repeat continuously in real-time!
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
#define APDS_WTIME     0x83
#define APDS_PPULSE    0x8E
#define APDS_CONTROL   0x8F
#define APDS_CONFIG2   0x90
#define APDS_ID        0x92
#define APDS_STATUS    0x93
#define APDS_PDATA     0x9C
#define APDS_AICLEAR   0xE7

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

bool initContinuousProximity();
void writeReg(uint8_t reg, uint8_t val);
uint8_t readReg(uint8_t reg);

int baselineOffset = 0;
int loopCounter = 0;

void setup() {
  Serial.begin(115200);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(14, 20);
  display.print(F("CALIBRATING RADAR"));
  display.drawFastHLine(6, 32, 116, SSD1306_WHITE);
  display.setCursor(10, 42);
  display.print(F("Hold hand away..."));
  display.display();

  initContinuousProximity();

  // Calibration: Measure ambient baseline for 1 second
  delay(500);
  long sum = 0;
  for (int i = 0; i < 20; i++) {
    sum += readReg(APDS_PDATA);
    delay(20);
  }
  baselineOffset = sum / 20;
  Serial.print(F("[APDS] Calibrated Room Baseline: "));
  Serial.println(baselineOffset);
}

void loop() {
  loopCounter++;

  // Read live optical proximity
  uint8_t rawProx = readReg(APDS_PDATA);

  // Subtract ambient baseline (Tare)
  int netProx = rawProx - baselineOffset;
  if (netProx < 0) netProx = 0;

  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Header with spinning heartbeat dot to prove real-time refresh
  display.setTextSize(1);
  display.setCursor(8, 6);
  display.print(F("LIVE APDS RADAR "));
  display.print((loopCounter % 2 == 0) ? F("*") : F("o"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Raw & Net distance readouts
  display.setCursor(8, 22);
  display.print(F("Raw: "));
  display.print(rawProx);
  display.print(F(" | Net: "));
  display.print(netProx);

  // Live Progress Bar (Scales with hand proximity!)
  int barWidth = map(netProx, 0, 150, 0, 112);
  if (barWidth > 112) barWidth = 112;
  display.drawRect(8, 34, 112, 10, SSD1306_WHITE);
  display.fillRect(8, 34, barWidth, 10, SSD1306_WHITE);

  // Hand Status
  display.setCursor(8, 50);
  if (netProx > 15) {
    display.print(F(">> HAND DETECTED! <<"));
  } else {
    display.print(F("Bring palm close..."));
  }

  display.display();
  delay(30);
}

bool initContinuousProximity() {
  // 1. Reset chip
  writeReg(APDS_ENABLE, 0x00);
  delay(20);

  // 2. Optical Timing: Fast integration & repeat
  writeReg(APDS_ATIME, 0xFF);    // 2.78ms
  writeReg(APDS_WTIME, 0xFF);    // 2.78ms wait time between measurements
  writeReg(APDS_PPULSE, 0x89);   // 10 pulses, 16us pulse width
  writeReg(APDS_CONTROL, 0x20);  // 100mA LED drive, 4x Prox Gain
  writeReg(APDS_CONFIG2, 0x01);  // Clear saturation

  // 3. Power ON: PON(1) + PEN(4) + WEN(8) = 0x0D (13)
  // CRITICAL: WEN (Wait Timer) MUST be set to 1 for continuous real-time cycling!
  writeReg(APDS_ENABLE, 0x0D);
  delay(20);

  Serial.println(F("[APDS] Continuous Proximity Engine Running (PON+PEN+WEN)."));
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
