/**
 * PurrPal — Automatic Pin Finder Tool
 * Touch your jumper wire to 3V3, and this sketch tells you which pin it is on!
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

// Map of NodeMCU pins to check
const int pinList[] = { 16, 0, 2, 14, 12, 13, 15 };
const char* pinNames[] = { "D0", "D3", "D4", "D5", "D6", "D7", "D8" };
const int numPins = 7;

void setup() {
  Serial.begin(115200);

  // Configure all test pins as INPUT
  for (int i = 0; i < numPins; i++) {
    pinMode(pinList[i], INPUT);
  }

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  int detectedIndex = -1;

  // Scan which pin reads HIGH (3.3V)
  for (int i = 0; i < numPins; i++) {
    if (digitalRead(pinList[i]) == HIGH) {
      detectedIndex = i;
      break;
    }
  }

  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Header
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 6);
  display.print(F("AUTO PIN FINDER"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  display.setCursor(8, 22);
  display.print(F("Touch wire to 3V3:"));

  display.drawFastHLine(4, 34, SCREEN_WIDTH - 8, SSD1306_WHITE);

  if (detectedIndex != -1) {
    // Found it!
    display.setTextSize(2);
    display.setCursor(12, 42);
    display.print(F("FOUND: "));
    display.print(pinNames[detectedIndex]);
  } else {
    // Waiting
    display.setTextSize(1);
    display.setCursor(8, 44);
    display.print(F("No wire on 3V3 yet..."));
    display.setCursor(8, 54);
    display.print(F("Waiting for touch..."));
  }

  display.display();
  delay(50);
}
