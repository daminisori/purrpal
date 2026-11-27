/**
 * PurrPal — OLED & Buzzer Simultaneous Live Demo
 * 
 * Hardware Connections:
 * - OLED VCC -> NodeMCU 3V3 (or 3.3V rail)
 * - OLED GND -> NodeMCU GND (or GND blue rail)
 * - OLED SCL -> NodeMCU D1 (GPIO 5)
 * - OLED SDA -> NodeMCU D2 (GPIO 4)
 * - Buzzer RED (+)   -> NodeMCU D0 (GPIO 16) via breadboard row
 * - Buzzer BLACK (-) -> NodeMCU GND (or GND blue rail)
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4 // NodeMCU D2
#define PIN_SCL 5 // NodeMCU D1
#define PIN_BUZZER 16 // NodeMCU D0

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// Non-blocking timing variables
unsigned long lastBlinkTime = 0;
unsigned long lastChirpTime = 0;
bool eyesOpen = true;
int moodIndex = 0; // 0 = Happy, 1 = Awake, 2 = Purring

void drawCatFace(bool open, int mood);
void playChirp(int durationMs);

void setup() {
  Serial.begin(115200);

  // Setup Buzzer pin
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  // Initialize I2C for OLED
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);

  if (!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("[OLED] Init failed!"));
    return;
  }

  // Initial Startup Greeting
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(20, 10);
  display.print(F("PurrPal Pet"));
  display.drawFastHLine(10, 24, 108, SSD1306_WHITE);
  display.setCursor(28, 35);
  display.print(F("WAKING UP!"));
  display.display();

  // Simultaneous Wakeup Chirp
  playChirp(80);
  delay(100);
  playChirp(120);
  delay(1000);

  // Draw initial happy cat face
  drawCatFace(true, 0);
}

void loop() {
  unsigned long now = millis();

  // 1. Cat Blinks every 2.5 seconds
  if (now - lastBlinkTime >= 2500) {
    lastBlinkTime = now;
    eyesOpen = !eyesOpen;

    // Redraw face with new eye state
    drawCatFace(eyesOpen, moodIndex);

    // When the cat opens its eyes, it gives a tiny soft chirp!
    if (eyesOpen) {
      playChirp(40);
    }
  }

  // 2. Every 7.5 seconds, cycle the mood and purr
  if (now - lastChirpTime >= 7500) {
    lastChirpTime = now;
    moodIndex = (moodIndex + 1) % 3;

    // Draw updated mood
    drawCatFace(true, moodIndex);

    // Play a friendly two-tone "meow-meow"
    playChirp(60);
    delay(80);
    playChirp(100);
  }
}

/**
 * Quick synchronized chirp helper
 */
void playChirp(int durationMs) {
  digitalWrite(PIN_BUZZER, HIGH);
  delay(durationMs);
  digitalWrite(PIN_BUZZER, LOW);
}

/**
 * Draws the cute animated cat on the OLED
 */
void drawCatFace(bool open, int mood) {
  display.clearDisplay();

  // Outer Decorative Rounded Border
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Status Bar
  display.setTextSize(1);
  display.setCursor(8, 5);
  if (mood == 0)      display.print(F("PURRPAL: HAPPY ^.^"));
  else if (mood == 1) display.print(F("PURRPAL: AWAKE o.o"));
  else                display.print(F("PURRPAL: PURRING ~.~"));
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Cat Ears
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

  // Head Outline
  display.drawFastHLine(49, 23, 29, SSD1306_WHITE);  // Forehead
  display.drawFastVLine(40, 24, 18, SSD1306_WHITE);  // Left Cheek
  display.drawFastVLine(86, 24, 18, SSD1306_WHITE);  // Right Cheek
  display.drawFastHLine(42, 42, 43, SSD1306_WHITE);  // Chin

  // Eyes
  if (open) {
    if (mood == 1) {
      // Wide Awake Round Eyes
      display.fillCircle(49, 31, 3, SSD1306_WHITE);
      display.fillCircle(77, 31, 3, SSD1306_WHITE);
    } else {
      // Curved Happy Eyes ^^
      display.drawFastHLine(46, 29, 8, SSD1306_WHITE);
      display.drawPixel(44, 31, SSD1306_WHITE);
      display.drawPixel(55, 31, SSD1306_WHITE);

      display.drawFastHLine(72, 29, 8, SSD1306_WHITE);
      display.drawPixel(70, 31, SSD1306_WHITE);
      display.drawPixel(81, 31, SSD1306_WHITE);
    }
  } else {
    // Blinking / Sleeping Closed Eyes --
    display.drawFastHLine(44, 31, 12, SSD1306_WHITE);
    display.drawFastHLine(70, 31, 12, SSD1306_WHITE);
  }

  // Nose
  display.drawPixel(63, 35, SSD1306_WHITE);

  // Mouth :3
  display.drawPixel(61, 37, SSD1306_WHITE);
  display.drawPixel(65, 37, SSD1306_WHITE);
  display.drawPixel(60, 36, SSD1306_WHITE);
  display.drawPixel(66, 36, SSD1306_WHITE);

  // Whiskers Left
  display.drawFastHLine(30, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(31, 35, 6, SSD1306_WHITE);

  // Whiskers Right
  display.drawFastHLine(89, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(89, 35, 6, SSD1306_WHITE);

  // Bottom Footer
  display.setCursor(18, 52);
  display.print(F("SOUND + SCREEN ON"));

  // Send to physical OLED
  display.display();
}
