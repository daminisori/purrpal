/*
 * PurrPal - Buzzer Smoke Test
 * Tests the Piezoelectric Buzzer on pin D0 (GPIO 16)
 */

#define BUZZER_PIN 16  // NodeMCU D0 = GPIO 16

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  // Play a welcoming 2-chirp "meow" alert
  beep(80);
  delay(100);
  beep(150);
}

void loop() {
  // Beeps gently every 3 seconds to confirm it works
  delay(3000);
  beep(50);
}

void beep(int durationMs) {
  digitalWrite(BUZZER_PIN, HIGH);
  delay(durationMs);
  digitalWrite(BUZZER_PIN, LOW);
}
