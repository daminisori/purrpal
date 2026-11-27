# Desk Cat Companion (PurrPal)
## Pitch Deck Master Script & Judge Q&A Defense Guide
**Event:** COMET (Community of Electronics) Ideathon 1.0 (Hardware Idea Category)  
**Presenter:** Damini Sori, final-year B.Tech (CS/IT), IIIT Naya Raipur (Solo Participant)  
**PDF Document:** [Desk_Cat_Companion_Pitch_and_QA_Guide.pdf](file:///C:/Users/Damini%20sori/ideathon%20cat/Desk_Cat_Companion_Pitch_and_QA_Guide.pdf)

---

## Part 1: The 8-Slide Pitch Deck (Word-for-Word Script)

### Slide 1: Title & Hook (The 30-Second Opening)
* **On-Screen Visual:** High-quality hero shot of PurrPal sitting on a study desk. Clean typography: *"PurrPal: A Touchless, Context-Aware Ambient Habit Companion"*.
* **Speaker Script:**  
  > *"Good morning, respected judges. How many times have you unlocked your smartphone just to log a glass of water or check a to-do list, only to find yourself 20 minutes later mindlessly scrolling through Instagram or reels? Smartphone habit trackers fail because the phone itself is the biggest engine of distraction. Today, I introduce **PurrPal**: a touchless, context-aware desk companion that builds healthy daily habits without touching a phone."*

---

### Slide 2: The Problem (The Attention Paradox)
* **On-Screen Visual:** Smartphone notification flood vs. broken study flow state. Stat: *84% of mobile habit notifications are dismissed without action.*
* **Speaker Script:**  
  > *"Current habit tools suffer from notification fatigue. Mobile popups pull students out of deep work. Furthermore, physical buttons on desk gadgets collect grime and require interruptive contact. We needed an unobtrusive, ambient physical presence on the desk that holds us accountable gently and seamlessly."*

---

### Slide 3: The Solution (Physical, Ambient & Touchless)
* **On-Screen Visual:** 3 Core Pillars: 1. Animated OLED Companion | 2. APDS-9960 Touchless Gestures | 3. Passive PIR Ergonomic Sentinel.
* **Speaker Script:**  
  > *"PurrPal sits right on your desk. Driven by an animated 0.96-inch OLED screen, the cat's mood directly reflects your daily habits: hydration, 20-20-20 eye rests, and stretching. You interact with zero physical touch: a simple upward swipe logs your habit, while an infrared PIR sensor passively tracks your continuous desk sitting time."*

---

### Slide 4: System Architecture & Frugal Engineering
* **On-Screen Visual:** Clean hardware block diagram: ESP8266 connecting to I2C Bus (OLED + APDS-9960), PIR Sensor, and Buzzer.
* **Speaker Script:**  
  > *"The architecture is engineered for frugal reproducibility. An ESP8266 microcontroller acts as the central brain. Both the 0.96-inch SSD1306 OLED and the APDS-9960 gesture sensor run on a shared hardware I2C bus at native 3.3V. A PIR sensor detects human body heat motion, and an active buzzer produces lifelike purrs and meows. Total bill of materials: 100% issued from our institute IoT lab."*

---

### Slide 5: Technical Depth (Signal Processing & Non-Blocking FSM)
* **On-Screen Visual:** APDS-9960 4-quadrant photodiode phase-shift diagram + Finite State Machine diagram of the 7 Cat Moods.
* **Speaker Script:**  
  > *"Beneath the cute exterior is robust embedded engineering. Gesture recognition uses optical phase-shift detection across four directional infrared photodiodes, processed via hardware interrupts. The cat runs a non-blocking Finite State Machine evaluating presence, time elapsed, and habit progress without a single blocking `delay()` call, ensuring the Wi-Fi web server stays 100% responsive."*

---

### Slide 6: Live Demonstration (The 45-Second Demo)
* **On-Screen Visual:** *SWITCH TO HARDWARE ON TABLE.* Camera feed or judges gather around prototype.
* **Speaker Script:**  
  > *"Watch as I sit at the desk: the PIR sensor detects motion, and PurrPal's eyes immediately open with a welcoming chime. Now, I take a sip of water. Without touching anything, I make a quick upward swipe over the sensor: the cat blinks happily, purrs, and the water progress counter advances. If I swipe right, I seamlessly browse to my 20-20-20 eye rest habit."*

---

### Slide 7: Privacy, Ergonomics & Zero-Cloud Philosophy
* **On-Screen Visual:** Feature comparison table: PurrPal (Air-gapped, 0 cloud, Captive portal auto-sync) vs Commercial Trackers (Cloud data harvesting, subscription fees).
* **Speaker Script:**  
  > *"Unlike commercial smart gadgets that sell your daily habits to the cloud, PurrPal is 100% air-gapped. You configure tasks once through its self-hosted Wi-Fi hotspot which automatically syncs your phone's clock. Furthermore, if you sit continuously for over 50 minutes, the cat glares sternly to protect your spine and remind you to stretch."*

---

### Slide 8: Conclusion, Impact & Future Scope
* **On-Screen Visual:** Summary metrics: 0 INR build cost, 100% lab parts. Future roadmap: Custom PCB, 3D printed enclosure, BLE mesh synchronization.
* **Speaker Script:**  
  > *"In conclusion, PurrPal bridges human-computer interaction, ergonomics, and frugal engineering. It proves that meaningful ambient hardware does not require expensive sensors or complex cloud servers. Thank you, and I am now ready for your questions."*

---

## Part 2: Top 12 Tough Judge Questions & Winning Model Answers

### Q1: Why use an optical gesture sensor like APDS-9960 instead of cheap ultrasonic sensors (HC-SR04)?
> **Winning Answer:** *"Ultrasonic sensors rely on sound echoes, which bounce unpredictably off laptop screens, coffee mugs, and clothing, causing frequent false triggers. The APDS-9960 uses four directional infrared photodiodes in silicon, detecting true optical phase difference. Furthermore, it operates on the I2C bus at native 3.3V, saving 4 GPIO pins and eliminating noisy 5V-to-3.3V resistor voltage dividers."*

### Q2: Why did you choose an animated OLED over a standard 20x4 Character LCD?
> **Winning Answer:** *"A character LCD is restricted to fixed 5x8 text blocks with visible gaps, making fluid facial animation impossible. The 0.96-inch SSD1306 OLED provides 8,192 addressable pixels, enabling the FluxGarage RoboEyes library to render procedural blinking, eye tracking, and emotional states that make the companion feel alive and engaging."*

### Q3: What prevents false gesture triggers from ambient room lighting or sunlight?
> **Winning Answer:** *"The APDS-9960 incorporates built-in optical ambient light rejection and an optical filter that isolates the 950 nm infrared wavelength emitted by its internal LED. Additionally, our firmware enforces an interrupt threshold and gesture timeout window (300 ms), completely ignoring steady ambient sunlight or fluorescent office lights."*

### Q4: Why does the user have to make a gesture to log water? Why not automate it with a load cell scale?
> **Winning Answer:** *"We intentionally evaluated a load cell coaster, but in habit psychology, completely passive tracking fails to build conscious behavioral mindfulness. Taking a mindful sip followed by an intentional touchless flick creates a micro-reward dopamine loop (the cat purring). Practically, touchless logging also prevents wet fingers from smudging buttons or phones."*

### Q5: How do you keep track of time and midnight resets without an external RTC module (DS3231)?
> **Winning Answer:** *"When the user connects their phone to the PurrPal Wi-Fi hotspot to set tasks, our captive portal page executes a lightweight JavaScript snippet that grabs the phone's local time and syncs it to the ESP8266 internal clock. The ESP8266 then tracks seconds accurately using hardware timers and resets the habit counters at 00:00 midnight."*

### Q6: How does the PIR motion sensor differentiate between the user and someone walking past the desk?
> **Winning Answer:** *"The PIR sensor is recessed inside the enclosure and fitted with a narrow-angle cone shield restricting its field of view to approximately 60 degrees directly in front of the chair. It only registers motion within 0.5 to 1 meter directly at the desk workstation, ignoring distant passersby."*

### Q7: What happens if the device loses power? Are all my configured tasks deleted?
> **Winning Answer:** *"No. All task names, daily target numbers, and active streaks are written directly to the ESP8266 non-volatile EEPROM/LittleFS flash memory upon saving. They persist indefinitely across power outages and reboots."*

### Q8: Does the Wi-Fi hotspot create security vulnerabilities or require internet access?
> **Winning Answer:** *"The device is completely offline and air-gapped; it does not connect to the campus network or internet, eliminating cloud data interception. The Access Point uses WPA2 password encryption, runs only for setup, and can automatically disable its Wi-Fi radio after 5 minutes of inactivity to save power and enhance security."*

### Q9: Why use ESP8266 instead of Arduino Uno or Raspberry Pi?
> **Winning Answer:** *"An Arduino Uno lacks built-in Wi-Fi, has insufficient flash memory for web server hosting, and operates at 5V which requires level shifting for 3.3V sensors. A Raspberry Pi is over-engineered, draws 5 to 10 times more power, and takes 30 seconds to boot. The ESP8266 provides 3.3V logic, Wi-Fi SoftAP, 80 MHz processing speed, and costs a fraction of a Pi."*

### Q10: How does the ergonomic sitting timer work?
> **Winning Answer:** *"The firmware monitors PIR state transitions. If motion pulses continue regularly over a 50-minute window without an interruption of at least 5 minutes (indicating the user has not stood up), the cat transitions to the Cranky mood with an audible stretch alert, encouraging the user to take an ergonomic break."*

### Q11: What was the single hardest engineering challenge you encountered during the build?
> **Winning Answer:** *"Balancing the non-blocking I2C bus timing. Reading high-rate gesture data from the APDS-9960 while refreshing the OLED display and serving HTTP packets from the WebServer required replacing all standard `delay()` calls with non-blocking `millis()` state tracking to ensure the display never flickers and gestures register instantly."*

### Q12: What is the total production cost if manufactured at scale?
> **Winning Answer:** *"In single-unit lab prototyping, the parts total under 1,000 INR. If mass-produced on a custom PCB with SMD components and an injection-molded enclosure, the bill of materials drops to approximately 450 to 550 INR ($5 to $6 USD), making it an affordable student consumer product."*
