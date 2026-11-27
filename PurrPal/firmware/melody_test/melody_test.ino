/*
 * PurrPal - Melody / Song Test
 * Tests if the buzzer is Passive (sings melodies) or Active (fixed tone)
 * Pin: NodeMCU D0 (GPIO 16)
 */

#define BUZZER_PIN 16

// Musical Note Frequencies (Hz)
#define NOTE_C4  262
#define NOTE_D4  294
#define NOTE_E4  330
#define NOTE_F4  349
#define NOTE_G4  392
#define NOTE_A4  440
#define NOTE_B4  494
#define NOTE_C5  523

// Short "Happy Cat Melody"
int melody[] = {
  NOTE_C4, NOTE_E4, NOTE_G4, NOTE_C5, NOTE_G4, NOTE_C5
};

int durations[] = {
  150, 150, 150, 300, 150, 400
};

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  playSong();
}

void loop() {
  // Wait 4 seconds and replay
  delay(4000);
  playSong();
}

void playSong() {
  for (int i = 0; i < 6; i++) {
    tone(BUZZER_PIN, melody[i], durations[i]);
    delay(durations[i] * 1.3); // Brief pause between notes
    noTone(BUZZER_PIN);
  }
}
