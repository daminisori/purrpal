/**
 * PurrPal — Tactile Pushbutton Smoke Test & Cat Reaction
 * 
 * Hardware Connections:
 * - OLED SCL -> NodeMCU D1
 * - OLED SDA -> NodeMCU D2
 * - OLED VCC -> NodeMCU 3V3
 * - OLED GND -> NodeMCU GND
 * 
 * - Pushbutton Leg 1 -> NodeMCU D7 (GPIO 13)
 * - Pushbutton Leg 2 -> NodeMCU GND (or Blue Rail)
 * 
 * Uses ESP8266 internal silicon INPUT_PULLUP (No external resistors needed!)
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4    // NodeMCU D2
#define PIN_SCL 5    // NodeMCU D1
#define PIN_BUTTON 13 // NodeMCU D7

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

int clickCount = 0;
bool lastButtonState = HIGH;

void drawPetCat(bool isClicked, int count);

void setup() {
  Serial.begin(115200);

  // Button uses internal silicon pull-up: reads HIGH normally, LOW when pressed!
  pinMode(PIN_BUTTON, INPUT_PULLUP);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  drawPetCat(false, 0);
}

void loop() {
  bool currentState = digitalRead(PIN_BUTTON);

  // Detect button press (Active-LOW: HIGH -> LOW)
  if (lastButtonState == HIGH && currentState == LOW) {
    clickCount++;
    Serial.print(F(">> BUTTON CLICKED! Total: "));
    Serial.println(clickCount);

    // Show Happy Cat reaction!
    drawPetCat(true, clickCount);
    delay(200); // Debounce
  } 
  else if (lastButtonState == LOW && currentState == HIGH) {
    // Button released
    drawPetCat(false, clickCount);
  }

  lastButtonState = currentState;
  delay(10);
}

void drawPetCat(bool isClicked, int count) {
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Title Bar
  display.setTextSize(1);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(8, 5);
  if (isClicked) {
    display.print(F("PETTING CAT! ^.^"));
  } else {
    display.print(F("PURRPAL: READY"));
  }
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Cat Ears
  display.drawPixel(45, 20, SSD1306_WHITE);
  display.drawFastHLine(44, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(43, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(42, 23, 7, SSD1306_WHITE);

  display.drawPixel(81, 20, SSD1306_WHITE);
  display.drawFastHLine(80, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(79, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(78, 23, 7, SSD1306_WHITE);

  // Head
  display.drawFastHLine(49, 23, 29, SSD1306_WHITE);
  display.drawFastVLine(40, 24, 18, SSD1306_WHITE);
  display.drawFastVLine(86, 24, 18, SSD1306_WHITE);
  display.drawFastHLine(42, 42, 43, SSD1306_WHITE);

  // Eyes: Joyful ^.^ when clicked, Open o.o when resting
  if (isClicked) {
    // Happy Purring curved eyes ^^
    display.drawFastHLine(46, 29, 8, SSD1306_WHITE);
    display.drawPixel(44, 31, SSD1306_WHITE);
    display.drawPixel(55, 31, SSD1306_WHITE);
    display.drawFastHLine(72, 29, 8, SSD1306_WHITE);
    display.drawPixel(70, 31, SSD1306_WHITE);
    display.drawPixel(81, 31, SSD1306_WHITE);
  } else {
    // Cute Round Open Eyes o.o
    display.fillCircle(49, 31, 3, SSD1306_WHITE);
    display.fillCircle(77, 31, 3, SSD1306_WHITE);
  }

  // Nose & Cute Mouth
  display.drawPixel(63, 35, SSD1306_WHITE);
  display.drawPixel(61, 37, SSD1306_WHITE);
  display.drawPixel(65, 37, SSD1306_WHITE);
  display.drawPixel(60, 36, SSD1306_WHITE);
  display.drawPixel(66, 36, SSD1306_WHITE);

  // Whiskers
  display.drawFastHLine(30, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(31, 35, 6, SSD1306_WHITE);
  display.drawFastHLine(89, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(89, 35, 6, SSD1306_WHITE);

  // Bottom Click Counter
  display.drawFastHLine(4, 46, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 52);
  display.print(F("Habits Done: "));
  display.print(count);

  display.display();
}
