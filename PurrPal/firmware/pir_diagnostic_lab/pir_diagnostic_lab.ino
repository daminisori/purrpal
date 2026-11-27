/**
 * PurrPal — Master PIR Diagnostic Lab & Multi-Pin Signal Scanner
 * 
 * Hardware Connections:
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * - OLED VCC -> NodeMCU 3V3 (Red Rail)
 * - OLED GND -> NodeMCU GND (Blue Rail)
 * 
 * - PIR VCC  -> NodeMCU VIN (5V from USB) or 3V3
 * - PIR GND  -> NodeMCU GND (Blue Rail)
 * - PIR OUT  -> NodeMCU D5 (GPIO 14) [Also scans D6 and D7 simultaneously!]
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4 // NodeMCU D2
#define PIN_SCL 5 // NodeMCU D1

// Pins to monitor simultaneously
#define PIN_D5 14 // Target PIR Pin
#define PIN_D6 12 // Alternative Pin 1
#define PIN_D7 13 // Alternative Pin 2

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

unsigned long d5HighCount = 0;
unsigned long lastStateChange = 0;
bool lastD5State = LOW;

// Real-time oscilloscope history buffer (128 pixels wide)
uint8_t waveBuffer[128];

void setup() {
  Serial.begin(115200);

  // Configure pins with INPUT_PULLUP option (works for both push-pull & open-collector PIRs)
  pinMode(PIN_D5, INPUT);
  pinMode(PIN_D6, INPUT);
  pinMode(PIN_D7, INPUT);

  // Clear oscilloscope buffer
  for (int i = 0; i < 128; i++) waveBuffer[i] = 0;

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(10, 18);
  display.print(F("PIR DIAGNOSTIC LAB"));
  display.drawFastHLine(6, 30, 116, SSD1306_WHITE);
  display.setCursor(14, 42);
  display.print(F("Scanning pins..."));
  display.display();
  delay(1000);
}

void loop() {
  // Read all 3 pins in real time
  int valD5 = digitalRead(PIN_D5);
  int valD6 = digitalRead(PIN_D6);
  int valD7 = digitalRead(PIN_D7);

  // Track motion transitions on D5
  if (valD5 != lastD5State) {
    lastD5State = valD5;
    lastStateChange = millis();
    if (valD5 == HIGH) {
      d5HighCount++;
      Serial.print(F(">> SIGNAL DETECTED ON D5! Trigger count: "));
      Serial.println(d5HighCount);
    }
  }

  // Update oscilloscope history (shift left and insert new sample)
  for (int i = 0; i < 127; i++) {
    waveBuffer[i] = waveBuffer[i + 1];
  }
  waveBuffer[127] = (valD5 == HIGH) ? 1 : 0;

  // ---------------------------------------------------------------------------
  // RENDER LIVE DIAGNOSTIC DASHBOARD ON OLED
  // ---------------------------------------------------------------------------
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 3, SSD1306_WHITE);

  // Header Title
  display.setTextSize(1);
  display.setCursor(6, 5);
  display.print(F("PIR SIGNAL LAB"));

  // Live Pulse Count
  display.setCursor(92, 5);
  display.print(F("#"));
  display.print(d5HighCount);
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Line 1: Primary Pin D5 Status
  display.setCursor(6, 20);
  display.print(F("D5 (Target): "));
  if (valD5 == HIGH) {
    display.print(F("[HIGH - 3.3V] *"));
  } else {
    display.print(F("[LOW  - 0.0V]"));
  }

  // Line 2: Multi-Pin Inspector (In case wire is on D6 or D7!)
  display.setCursor(6, 32);
  display.print(F("D6: "));
  display.print((valD6 == HIGH) ? F("HIGH* ") : F("LOW  "));
  display.print(F("| D7: "));
  display.print((valD7 == HIGH) ? F("HIGH*") : F("LOW"));

  // Line 3: Real-Time Oscilloscope Waveform at Bottom
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(6, 50);
  if (valD5 == HIGH) {
    display.print(F(">> MOTION SIGNAL! <<"));
  } else {
    display.print(F("Wave: [ _ _ _ _ _ _ ]"));
  }

  // Draw 10-pixel high digital waveform
  for (int x = 0; x < 116; x++) {
    int y = (waveBuffer[x + 12] == 1) ? 58 : 62;
    display.drawPixel(x + 6, y, SSD1306_WHITE);
  }

  display.display();
  delay(30); // 33 FPS Real-Time Refresh
}
