/**
 * PurrPal — Visual I2C Scanner (Outputs directly onto OLED Screen!)
 * 
 * Pins:
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * - OLED VCC -> NodeMCU 3V3
 * - OLED GND -> NodeMCU GND
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4 // NodeMCU D2
#define PIN_SCL 5 // NodeMCU D1

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

void setup() {
  Serial.begin(115200);

  // Initialize I2C Bus
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);

  // Initialize OLED Display
  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("[OLED] Init failed!"));
    return;
  }

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(14, 15);
  display.print(F("I2C BUS SCANNER"));
  display.drawFastHLine(10, 28, 108, SSD1306_WHITE);
  display.setCursor(20, 38);
  display.print(F("Scanning wires..."));
  display.display();
  delay(1200);
}

void loop() {
  byte error, address;
  int nDevices = 0;
  bool foundOLED = false;
  bool foundAPDS = false;

  // Scan bus
  for (address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    error = Wire.endTransmission();

    if (error == 0) {
      if (address == 0x3C || address == 0x3D) foundOLED = true;
      if (address == 0x39) foundAPDS = true;
      nDevices++;
    }
  }

  // Draw Live Results on OLED Screen!
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Header
  display.setTextSize(1);
  display.setCursor(8, 6);
  display.print(F("LIVE I2C SCANNER"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Line 1: OLED Status
  display.setCursor(8, 22);
  display.print(F("0x3C OLED: "));
  if (foundOLED) {
    display.print(F("[ONLINE]"));
  } else {
    display.print(F("[OFFLINE]"));
  }

  // Line 2: APDS-9960 Status
  display.setCursor(8, 34);
  display.print(F("0x39 APDS: "));
  if (foundAPDS) {
    display.print(F("[FOUND!!]"));
  } else {
    display.print(F("[NO SIGNAL]"));
  }

  // Line 3: Total Count
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 51);
  display.print(F("Total Devices: "));
  display.print(nDevices);

  display.display();

  delay(1500); // Rescan every 1.5 seconds
}
