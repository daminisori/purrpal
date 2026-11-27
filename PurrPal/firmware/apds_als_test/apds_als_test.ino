/**
 * PurrPal — APDS-9960 Ambient Light & Shadow Sensor Test
 * Does NOT need the IR LED! Measures natural room light & hand shadows!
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
#define APDS_STATUS    0x93
#define APDS_CDATAL    0x94
#define APDS_CDATAH    0x95

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

uint16_t readClearLight();
void writeReg(uint8_t reg, uint8_t val);
uint8_t readReg(uint8_t reg);

uint16_t baselineLight = 100;

void setup() {
  Serial.begin(115200);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(10, 20);
  display.print(F("LIGHT SENSOR INIT"));
  display.display();

  // Enable Ambient Light Sensing: PON(1) + AEN(2) = 0x03
  writeReg(APDS_ENABLE, 0x00);
  delay(10);
  writeReg(APDS_ATIME, 0xF6);   // 27ms integration
  writeReg(APDS_CONTROL, 0x01); // 4x ALS Gain
  writeReg(APDS_ENABLE, 0x03);  // Power ON + ALS Enable!
  delay(50);

  baselineLight = readClearLight();
}

void loop() {
  uint16_t light = readClearLight();

  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Header
  display.setTextSize(1);
  display.setCursor(8, 6);
  display.print(F("OPTICAL LIGHT SENSOR"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Live Light Level
  display.setCursor(8, 22);
  display.print(F("Room Light: "));
  display.setTextSize(2);
  display.setCursor(8, 34);
  display.print(light);

  // Reaction
  display.setTextSize(1);
  display.setCursor(8, 52);
  if (light < 30) {
    display.print(F("HAND OVER SENSOR! ^.^"));
  } else if (light > 800) {
    display.print(F("BRIGHT LIGHT!"));
  } else {
    display.print(F("Cover with hand..."));
  }

  display.display();
  delay(50);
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

uint8_t readReg(uint8_t reg) {
  Wire.beginTransmission(APDS_ADDR);
  Wire.write(reg);
  Wire.endTransmission();
  Wire.requestFrom((uint8_t)APDS_ADDR, (uint8_t)1);
  return Wire.available() ? Wire.read() : 0;
}
