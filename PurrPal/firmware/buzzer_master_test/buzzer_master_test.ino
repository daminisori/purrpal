/**
 * PurrPal — Standalone Buzzer Diagnostic & Master Test
 * 
 * Target Pin: NodeMCU D5 (GPIO 14)
 * (We use D5 instead of D0 because D5 has full hardware timer & PWM support on ESP8266!)
 * 
 * Hardware Connections:
 * - Buzzer RED wire (+)   -> NodeMCU D5 (GPIO 14)
 * - Buzzer BLACK wire (-) -> NodeMCU GND (or Breadboard Blue Rail)
 * 
 * (Optional - if OLED is connected):
 * - OLED SCL -> NodeMCU D1
 * - OLED SDA -> NodeMCU D2
 * - OLED VCC -> NodeMCU 3V3
 * - OLED GND -> NodeMCU GND
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4       // NodeMCU D2
#define PIN_SCL 5       // NodeMCU D1
#define PIN_BUZZER 14   // NodeMCU D5 (GPIO 14) — Full PWM Support!

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool hasOLED = false;

void showStatus(const char* testName, const char* details);
void testDirectDC();
void testToneMelody();
void testBitBangWave();
void testFrequencySweep();

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println(F("\n=========================================="));
  Serial.println(F("🔊 PURRPAL — BUZZER MASTER DIAGNOSTIC 🔊"));
  Serial.println(F("=========================================="));
  Serial.println(F("Buzzer Red Wire -> Pin D5 (GPIO 14)"));
  Serial.println(F("Buzzer Black Wire -> GND\n"));

  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);

  // Probe for OLED
  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    hasOLED = true;
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(12, 18);
    display.print(F("BUZZER TEST LAB"));
    display.drawFastHLine(6, 30, 116, SSD1306_WHITE);
    display.setCursor(10, 40);
    display.print(F("Starting diagnostics..."));
    display.display();
    delay(1500);
  }
}

void loop() {
  // TEST 1: Direct DC Pulses (For Active Buzzers)
  Serial.println(F(">>> RUNNING TEST 1: Direct DC 3.3V Pulses (Active Buzzer Test)..."));
  showStatus("TEST 1: DC PULSE", "Active Buzzer Test");
  testDirectDC();
  delay(1200);

  // TEST 2: Arduino tone() Library (For Passive Buzzers)
  Serial.println(F(">>> RUNNING TEST 2: Arduino tone() Notes (Passive Buzzer Test)..."));
  showStatus("TEST 2: TONE MELODY", "262Hz - 1000Hz Notes");
  testToneMelody();
  delay(1200);

  // TEST 3: Direct Software Bit-Bang Wave (2500Hz Square Wave)
  Serial.println(F(">>> RUNNING TEST 3: Software Bit-Bang 2.5kHz Wave..."));
  showStatus("TEST 3: BIT-BANG 2.5kHz", "Pure Square Wave");
  testBitBangWave();
  delay(1200);

  // TEST 4: Resonant Frequency Sweep (1000Hz to 4000Hz)
  Serial.println(F(">>> RUNNING TEST 4: Resonant Frequency Sweep (1kHz - 4kHz)..."));
  showStatus("TEST 4: AUDIO SWEEP", "1000Hz -> 4000Hz");
  testFrequencySweep();
  delay(2000);
}

/**
 * TEST 1: Pure DC pulses
 * If buzzer is ACTIVE, this produces clean beep-beep-beep!
 */
void testDirectDC() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(PIN_BUZZER, HIGH);
    delay(150);
    digitalWrite(PIN_BUZZER, LOW);
    delay(150);
  }
}

/**
 * TEST 2: Musical Tones using Arduino tone()
 * If buzzer is PASSIVE, this plays rising musical notes!
 */
void testToneMelody() {
  int notes[] = { 523, 659, 784, 1046 }; // C5, E5, G5, C6
  for (int i = 0; i < 4; i++) {
    tone(PIN_BUZZER, notes[i], 180);
    delay(220);
    noTone(PIN_BUZZER);
  }
}

/**
 * TEST 3: Direct Software Bit-Bang Wave
 * Generates an oscillating square wave without relying on any hardware timers.
 * 200 microseconds HIGH + 200 microseconds LOW = 2500 Hz (Standard Piezo Resonance!)
 */
void testBitBangWave() {
  for (int chirp = 0; chirp < 2; chirp++) {
    // 2500 Hz burst for 200ms
    for (int cycle = 0; cycle < 500; cycle++) {
      digitalWrite(PIN_BUZZER, HIGH);
      delayMicroseconds(200);
      digitalWrite(PIN_BUZZER, LOW);
      delayMicroseconds(200);
    }
    delay(150);
  }
}

/**
 * TEST 4: Frequency Sweep
 * Sweeps through frequencies to find the exact pitch the ceramic disc vibrates best at
 */
void testFrequencySweep() {
  for (int freq = 1000; freq <= 3500; freq += 50) {
    tone(PIN_BUZZER, freq, 25);
    delay(25);
  }
  noTone(PIN_BUZZER);
}

void showStatus(const char* testName, const char* details) {
  if (!hasOLED) return;
  display.clearDisplay();
  display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);

  display.setTextSize(1);
  display.setCursor(8, 6);
  display.print(F("BUZZER MASTER TEST"));
  display.drawFastHLine(4, 16, SCREEN_WIDTH - 8, SSD1306_WHITE);

  display.setCursor(8, 24);
  display.print(testName);

  display.setCursor(8, 38);
  display.print(details);

  display.drawFastHLine(4, 48, SCREEN_WIDTH - 8, SSD1306_WHITE);
  display.setCursor(8, 52);
  display.print(F("Pin: D5  |  Listen..."));

  display.display();
}
