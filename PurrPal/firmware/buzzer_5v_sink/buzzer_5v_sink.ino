/**
 * PurrPal — 5V Low-Side Sink Drive Test
 * Powers the buzzer directly with 5V (VIN) using Active-LOW switching!
 * 
 * Hardware Connections:
 * - Buzzer RED wire (+)   -> NodeMCU VIN (5V USB Power!)
 * - Buzzer BLACK wire (-) -> NodeMCU D5  (GPIO 14)
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1

#define PIN_SDA 4       // NodeMCU D2
#define PIN_SCL 5       // NodeMCU D1
#define PIN_BUZZER 14   // NodeMCU D5 (GPIO 14)

Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);
bool hasOLED = false;

void soundBeep(int durationMs);

void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println(F("\n=========================================="));
  Serial.println(F("⚡ 5V LOW-SIDE SINK BUZZER TEST ⚡"));
  Serial.println(F("=========================================="));
  Serial.println(F("Buzzer RED (+)   -> VIN (5V)"));
  Serial.println(F("Buzzer BLACK (-) -> Pin D5 (GPIO 14)\n"));

  // Keep buzzer OFF initially (High-Z input)
  pinMode(PIN_BUZZER, INPUT);

  Wire.begin(PIN_SDA, PIN_SCL);
  Wire.setClock(100000);
  if (display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    hasOLED = true;
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(12, 18);
    display.print(F("5V BUZZER TEST"));
    display.drawFastHLine(6, 30, 116, SSD1306_WHITE);
    display.setCursor(14, 42);
    display.print(F("RED->VIN, BLK->D5"));
    display.display();
    delay(1500);
  }

  // Welcome double chirp
  soundBeep(120);
  delay(150);
  soundBeep(180);
}

void loop() {
  delay(2500);

  if (hasOLED) {
    display.clearDisplay();
    display.drawRoundRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, 4, SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(14, 15);
    display.print(F("5V SINK CHIRP!"));
    display.setTextSize(2);
    display.setCursor(24, 34);
    display.print(F("* BEEP *"));
    display.display();
  }

  // Trigger audio chirp
  soundBeep(100);
}

/**
 * Low-Side Sink Switching:
 * Pin pulls to LOW (0V), completing the circuit to 5V VIN!
 */
void soundBeep(int durationMs) {
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW); // Sinks current: Buzzer receives full 5V!
  delay(durationMs);
  pinMode(PIN_BUZZER, INPUT);    // High-Z: Circuit disconnected (OFF)
}
