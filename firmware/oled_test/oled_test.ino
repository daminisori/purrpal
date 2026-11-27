/**
 * PurrPal — OLED & Buzzer Simultaneous Live Demo
 * 
 * Hardware Connections:
 * - OLED VCC  -> NodeMCU 3V3
 * - OLED GND  -> NodeMCU GND (or GND blue rail)
 * - OLED SCL  -> NodeMCU D1 (GPIO 5)
 * - OLED SDA  -> NodeMCU D2 (GPIO 4)
 * - Buzzer RED (+)   -> NodeMCU D0 (GPIO 16)
 * - Buzzer BLACK (-) -> NodeMCU GND (or GND blue rail)
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4     // NodeMCU D2
#define PIN_SCL 5     // NodeMCU D1
#define PIN_BUZZER 16 // NodeMCU D0

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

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

  // Initialize OLED Display
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  // 1. Startup Splash Screen
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(20, 10);
  display.print(F("PurrPal Pet"));
  display.drawFastHLine(10, 24, 108, SSD1306_WHITE);
  display.setCursor(28, 35);
  display.print(F("WAKING UP!"));
  display.display();

  // 2. Simultaneous Startup Meow Chirps!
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
    drawCatFace(eyesOpen, moodIndex);

    // Subtle audio chirp when opening eyes
    if (eyesOpen) {
      playChirp(40);
    }
  }

  // 2. Every 7.5 seconds, change mood and play a friendly purr chirp!
  if (now - lastChirpTime >= 7500) {
    lastChirpTime = now;
    moodIndex = (moodIndex + 1) % 3; // Cycles: HAPPY -> AWAKE -> PURRING
    drawCatFace(true, moodIndex);

    // Double chirp
    playChirp(60);
    delay(80);
    playChirp(100);
  }
}

void playChirp(int durationMs) {
  digitalWrite(PIN_BUZZER, HIGH);
  delay(durationMs);
  digitalWrite(PIN_BUZZER, LOW);
}

// Full pixel-art drawing routine for OLED cat face...