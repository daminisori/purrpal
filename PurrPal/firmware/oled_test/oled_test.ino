/**
 * oled_test.ino — Standalone 0.96" SSD1306 OLED Smoke Test
 * 
 * Hardware Connections:
 * - OLED GND -> NodeMCU GND (or Breadboard Blue Rail)
 * - OLED VCC -> NodeMCU 3V3 (or Breadboard Red Rail)
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * 
 * Target Board: NodeMCU 1.0 (ESP-12E Module)
 * Serial Monitor: 115200 baud
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4 // NodeMCU D2
#define PIN_SCL 5 // NodeMCU D1

// Primary I2C address for SSD1306 is 0x3C (some clones use 0x3D)
#define I2C_ADDR_PRIMARY   0x3C
#define I2C_ADDR_SECONDARY 0x3D

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

void drawCuteCatFace();

void setup() {
  Serial.begin(115200);
  delay(500); // Allow power rails to stabilize

  Serial.println(F("\n=========================================="));
  Serial.println(F("🐾 PURRPAL — OLED HARDWARE SMOKE TEST 🐾"));
  Serial.println(F("=========================================="));

  // 1. Initialize Wire on ESP8266 pins D2 (SDA) and D1 (SCL)
  Serial.println(F("[I2C] Initializing Wire on D2 (SDA) and D1 (SCL)..."));
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000); // 400kHz Fast Mode

  // 2. I2C Bus Scanner to confirm address
  Serial.println(F("[I2C] Scanning I2C bus for OLED acknowledgment..."));
  byte error;
  uint8_t targetAddr = I2C_ADDR_PRIMARY;

  Wire.beginTransmission(I2C_ADDR_PRIMARY);
  error = Wire.endTransmission();

  if (error == 0) {
    Serial.println(F("[I2C] SUCCESS! Found OLED at address 0x3C (ACK received)."));
    targetAddr = I2C_ADDR_PRIMARY;
  } else {
    Serial.print(F("[I2C] No response at 0x3C. Testing secondary address 0x3D... (Error: "));
    Serial.print(error);
    Serial.println(F(")"));

    Wire.beginTransmission(I2C_ADDR_SECONDARY);
    error = Wire.endTransmission();
    if (error == 0) {
      Serial.println(F("[I2C] SUCCESS! Found OLED at secondary address 0x3D."));
      targetAddr = I2C_ADDR_SECONDARY;
    } else {
      Serial.println(F("\n[ERROR] OLED NOT DETECTED ON I2C BUS!"));
      Serial.println(F("Troubleshooting Checklist:"));
      Serial.println(F(" 1. Check if SCL is on D1 and SDA is on D2 (try swapping them)."));
      Serial.println(F(" 2. Confirm VCC is on 3V3 (3.3V) and GND is firmly seated."));
      Serial.println(F(" 3. Inspect loose DuPont jumper wires."));
      return;
    }
  }

  // 3. Initialize Adafruit SSD1306 Driver
  if (!display.begin(SSD1306_SWITCHCAPVCC, targetAddr)) {
    Serial.println(F("[OLED] Allocation failed! Not enough RAM."));
    return;
  }

  Serial.println(F("[OLED] Display initialized! Rendering test graphics..."));

  // 4. Initial Test Frame
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextWrap(false);

  // Border frame
  display.drawRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, SSD1306_WHITE);

  // Header Title
  display.setTextSize(1);
  display.setCursor(18, 5);
  display.print(F("PURRPAL TEST OK"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Draw Pixel Cat Face in center
  drawCuteCatFace();

  // Bottom Status
  display.setCursor(8, 52);
  display.print(F("128x64 OLED ONLINE!"));

  // Push buffer to display
  display.display();
  Serial.println(F("[OLED] Test frame sent to display. You should see the cat face now!\n"));
}

void loop() {
  static unsigned long lastBlink = 0;
  static bool eyesOpen = true;

  // Simple organic blink every 2.5 seconds to show dynamic refresh
  if (millis() - lastBlink >= 2500) {
    lastBlink = millis();
    eyesOpen = !eyesOpen;

    // Redraw eye area
    if (eyesOpen) {
      // Open curved eyes ^^
      display.fillRect(40, 26, 48, 12, SSD1306_BLACK); // Clear eye box
      display.drawFastHLine(46, 28, 8, SSD1306_WHITE);
      display.drawPixel(44, 30, SSD1306_WHITE);
      display.drawPixel(55, 30, SSD1306_WHITE);

      display.drawFastHLine(72, 28, 8, SSD1306_WHITE);
      display.drawPixel(70, 30, SSD1306_WHITE);
      display.drawPixel(81, 30, SSD1306_WHITE);
    } else {
      // Closed blinking eyes --
      display.fillRect(40, 26, 48, 12, SSD1306_BLACK); // Clear eye box
      display.drawFastHLine(44, 30, 12, SSD1306_WHITE);
      display.drawFastHLine(70, 30, 12, SSD1306_WHITE);
    }

    display.display();
  }
}

/**
 * Draws a neat 8-bit pixel-art cat face in the center
 */
void drawCuteCatFace() {
  // Left Ear
  display.drawPixel(45, 20, SSD1306_WHITE);
  display.drawFastHLine(44, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(43, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(42, 23, 7, SSD1306_WHITE);

  // Right Ear
  display.drawPixel(81, 20, SSD1306_WHITE);
  display.drawFastHLine(80, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(79, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(78, 23, 7, SSD1306_WHITE);

  // Crown
  display.drawFastHLine(49, 23, 29, SSD1306_WHITE);

  // Cheeks
  display.drawFastVLine(40, 24, 18, SSD1306_WHITE);
  display.drawFastVLine(86, 24, 18, SSD1306_WHITE);
  display.drawFastHLine(42, 42, 43, SSD1306_WHITE); // Chin

  // Open curved eyes ^^
  display.drawFastHLine(46, 28, 8, SSD1306_WHITE);
  display.drawPixel(44, 30, SSD1306_WHITE);
  display.drawPixel(55, 30, SSD1306_WHITE);

  display.drawFastHLine(72, 28, 8, SSD1306_WHITE);
  display.drawPixel(70, 30, SSD1306_WHITE);
  display.drawPixel(81, 30, SSD1306_WHITE);

  // Nose
  display.drawPixel(63, 34, SSD1306_WHITE);

  // Cute mouth :3
  display.drawPixel(61, 36, SSD1306_WHITE);
  display.drawPixel(65, 36, SSD1306_WHITE);
  display.drawPixel(60, 35, SSD1306_WHITE);
  display.drawPixel(66, 35, SSD1306_WHITE);

  // Whiskers Left
  display.drawFastHLine(32, 30, 6, SSD1306_WHITE);
  display.drawFastHLine(33, 34, 5, SSD1306_WHITE);

  // Whiskers Right
  display.drawFastHLine(88, 30, 6, SSD1306_WHITE);
  display.drawFastHLine(88, 34, 5, SSD1306_WHITE);
}
