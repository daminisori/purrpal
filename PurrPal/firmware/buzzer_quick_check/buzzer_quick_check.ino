/**
 * PurrPal — 3.3V Buzzer Control Test
 * 
 * Target: NodeMCU D0 (GPIO 16)
 * Tests both Direct High drive and Low-Side 3.3V sink drive!
 */

#define BUZZER_PIN 16 // NodeMCU D0 (GPIO 16)

void setup() {
  Serial.begin(115200);
  pinMode(BUZZER_PIN, OUTPUT);
}

void loop() {
  // Beeps for 200ms every 2 seconds
  Serial.println(F(">> BUZZER BEEP! (Testing HIGH drive)"));
  digitalWrite(BUZZER_PIN, HIGH); // 3.3V Output
  delay(200);

  Serial.println(F(">> BUZZER OFF"));
  digitalWrite(BUZZER_PIN, LOW);  // 0V Ground
  delay(1800);
}
