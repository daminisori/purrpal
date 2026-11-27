/**
 * PurrPal — Singing Cat Concert! (OLED + Song Melody)
 * 
 * Hardware Connections:
 * - OLED VCC  -> NodeMCU 3V3
 * - OLED GND  -> NodeMCU GND
 * - OLED SCL  -> NodeMCU D1 (GPIO 5)
 * - OLED SDA  -> NodeMCU D2 (GPIO 4)
 * - Buzzer RED (+)   -> NodeMCU D0 (GPIO 16)
 * - Buzzer BLACK (-) -> NodeMCU GND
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

// Musical Pitch Frequencies (Hz)
#define NOTE_C4  262
#define NOTE_D4  294
#define NOTE_E4  330
#define NOTE_F4  349
#define NOTE_G4  392
#define NOTE_A4  440
#define NOTE_B4  494
#define NOTE_C5  523
#define NOTE_D5  587
#define NOTE_E5  659
#define NOTE_G5  784
#define REST     0

// Song: Super Mario Bros Classic Theme Hook
int melody[] = {
  NOTE_E5, NOTE_E5, REST, NOTE_E5, REST, NOTE_C5, NOTE_E5, REST, NOTE_G5, REST, NOTE_G4
};

// Durations in milliseconds
int noteDurations[] = {
  120, 120, 120, 120, 120, 120, 120, 120, 240, 240, 240
};

int totalNotes = sizeof(melody) / sizeof(melody[0]);

void drawSingingCat(bool mouthOpen, int noteIndex);

void setup() {
  Serial.begin(115200);

  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(400000);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  // Intro Splash
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(16, 12);
  display.print(F("PURRPAL CONCERT!"));
  display.drawFastHLine(10, 26, 108, SSD1306_WHITE);
  display.setCursor(24, 38);
  display.print(F("SONG: MARIO BROS"));
  display.display();
  delay(1800);
}

void loop() {
  // Play the song while animating the cat's mouth and musical notes!
  for (int i = 0; i < totalNotes; i++) {
    int note = melody[i];
    int duration = noteDurations[i];

    if (note != REST) {
      // 1. Cat opens mouth to sing note!
      drawSingingCat(true, i);
      tone(PIN_BUZZER, note, duration);
      delay(duration);
      noTone(PIN_BUZZER);
    } else {
      // 2. Rest note: mouth closes
      drawSingingCat(false, i);
      delay(duration);
    }

    // Brief gap between notes so each note articulates clearly
    delay(40);
    drawSingingCat(false, i);
  }

  // Intermission between songs (cat purrs quietly)
  display.clearDisplay();
  display.setCursor(20, 24);
  display.setTextSize(1);
  display.print(F("* ENCORE IN 3s *"));
  display.setCursor(35, 40);
  display.print(F("( PURRING )"));
  display.display();

  // Subtle purr sound
  for (int p = 0; p < 3; p++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delay(20);
    digitalWrite(PIN_BUZZER, LOW);
    delay(100);
  }

  delay(2500);
}

/**
 * Draws the Singing Cat with floating musical notes and animated mouth
 */
void drawSingingCat(bool mouthOpen, int noteIndex) {
  display.clearDisplay();

  // Decorative border
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  // Top Title Bar
  display.setTextSize(1);
  display.setCursor(8, 5);
  display.print(F("NOW PLAYING: MARIO"));
  display.drawFastHLine(4, 15, SCREEN_WIDTH - 8, SSD1306_WHITE);

  // Floating Musical Notes ♪ ♫ (dancing left and right based on note index)
  if (noteIndex % 2 == 0) {
    display.setCursor(18, 22);
    display.print(F("~#"));
    display.setCursor(100, 26);
    display.print(F("##"));
  } else {
    display.setCursor(22, 28);
    display.print(F("##"));
    display.setCursor(96, 20);
    display.print(F("~#"));
  }

  // Cat Ears
  display.drawPixel(45, 20, SSD1306_WHITE);
  display.drawFastHLine(44, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(43, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(42, 23, 7, SSD1306_WHITE);

  display.drawPixel(81, 20, SSD1306_WHITE);
  display.drawFastHLine(80, 21, 3, SSD1306_WHITE);
  display.drawFastHLine(79, 22, 5, SSD1306_WHITE);
  display.drawFastHLine(78, 23, 7, SSD1306_WHITE);

  // Head Outline
  display.drawFastHLine(49, 23, 29, SSD1306_WHITE);
  display.drawFastVLine(40, 24, 18, SSD1306_WHITE);
  display.drawFastVLine(86, 24, 18, SSD1306_WHITE);
  display.drawFastHLine(42, 42, 43, SSD1306_WHITE);

  // Happy Singing Eyes (Joyful arches ^.^)
  display.drawFastHLine(46, 29, 8, SSD1306_WHITE);
  display.drawPixel(44, 31, SSD1306_WHITE);
  display.drawPixel(55, 31, SSD1306_WHITE);

  display.drawFastHLine(72, 29, 8, SSD1306_WHITE);
  display.drawPixel(70, 31, SSD1306_WHITE);
  display.drawPixel(81, 31, SSD1306_WHITE);

  // Nose
  display.drawPixel(63, 34, SSD1306_WHITE);

  // Mouth: Animated Singing (:O when singing note, :3 when closed)
  if (mouthOpen) {
    display.drawCircle(63, 38, 2, SSD1306_WHITE); // Singing Open Mouth :O
  } else {
    display.drawPixel(61, 37, SSD1306_WHITE);     // Cute Smile :3
    display.drawPixel(65, 37, SSD1306_WHITE);
    display.drawPixel(60, 36, SSD1306_WHITE);
    display.drawPixel(66, 36, SSD1306_WHITE);
  }

  // Whiskers
  display.drawFastHLine(30, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(31, 35, 6, SSD1306_WHITE);
  display.drawFastHLine(89, 31, 7, SSD1306_WHITE);
  display.drawFastHLine(89, 35, 6, SSD1306_WHITE);

  // Bottom Status
  display.setCursor(24, 52);
  display.print(F("SINGING PURRPAL"));

  display.display();
}
