# Desk Cat Companion (PurrPal) - Animated OLED Edition
## A Touchless, Context-Aware Ergonomic Habit Pet
**Event:** COMET (Community of Electronics) Ideathon 1.0 — Hardware Idea Category  
**Owner:** Damini Sori, final-year B.Tech (CS/IT), IIIT Naya Raipur (Solo Participant)  
**Budget:** 0 INR (100% issued from Institute IoT Lab Inventory)  
**PDF Document:** [Desk_Cat_Companion_Refined_Project_Brief.pdf](file:///C:/Users/Damini%20sori/ideathon%20cat/Desk_Cat_Companion_Refined_Project_Brief.pdf)

---

## 1. Executive Summary & Problem Statement

Phone-based habit trackers fail because the smartphone is the primary engine of modern distraction. Notifications are dismissed impulsively, and apps force the user into digital context switching. 

**Desk Cat Companion** is an ambient, offline physical desk pet that tracks habits (hydration, 20-20-20 eye rests, posture breaks) using **touchless optical gestures (APDS-9960)**, **passive desk presence detection (PIR sensor)**, and an **animated 0.96-inch OLED screen (SSD1306)**.

Driven by the **FluxGarage RoboEyes** library, the cat animates with lifelike procedural expressions (blinking, glancing at tasks, sleeping, purring). The device operates completely offline with an air-gapped, zero-cloud architecture.

---

## 2. Final Hardware Bill of Materials (100% Lab Inventory Match)

| Component | Model / Spec | Role in Project | Lab Status |
| :--- | :--- | :--- | :--- |
| **Microcontroller** | ESP8266 NodeMCU (12-E) | Master controller, Wi-Fi SoftAP, FSM | 63 in stock (IoT Lab) |
| **Display** | 0.96 in SSD1306 OLED (I2C) | Animated RoboEyes, task & progress UI | Available to issue |
| **Gesture Sensor** | APDS-9960 (I2C module) | 4-way optical swipe (U/D/L/R) & hover | Available to issue |
| **Presence Sensor**| PIR Sensor (HC-SR501/AM312)| Desk presence, ergonomics, sleep/wake | Available to issue |
| **Audio Feedback** | Active Buzzer (3.3V-5V) | Purrs, meows, task completion chimes | 130 in stock (IoT Lab) |
| **Manual Input**   | Tactile Push Button (6mm) | Hardware emergency reset / manual log | 270 in stock (IoT Lab) |
| **Wiring / Power** | Breadboard + Jumpers + USB | Circuit prototyping and 5V USB power | Available in IoT Lab |

---

## 3. Complete Electrical Pinout & Schematic Mapping

Chaining both the SSD1306 OLED (`0x3C`) and APDS-9960 (`0x39`) on the hardware I2C bus (`D1`/`D2`) requires only two signal pins and runs natively at 3.3V:

| ESP8266 Pin | GPIO | Connected Device | Pin on Device | Electrical & Logic Notes |
| :--- | :--- | :--- | :--- | :--- |
| **D1** | GPIO 5 | OLED (SSD1306) & APDS-9960 | SCL / SCL | Shared I2C Clock (Native Hardware bus) |
| **D2** | GPIO 4 | OLED (SSD1306) & APDS-9960 | SDA / SDA | Shared I2C Data (Native Hardware bus) |
| **D5** | GPIO 14 | PIR Motion Sensor | OUT | Digital Input (High = Motion / Desk Active) |
| **D6** | GPIO 12 | APDS-9960 Sensor | INT | Hardware Interrupt for zero-latency gesture trigger |
| **D0** | GPIO 16 | Active Buzzer | Signal (+) | High = sound trigger (Purr / Meow / Chimes) |
| **D7** | GPIO 13 | Tactile Push Button | Leg 1 (to GND) | Configured with `INPUT_PULLUP` for manual reset |
| **3V3** | 3.3V | OLED VCC & APDS-9960 VCC | VCC / VCC | Regulated 3.3V rail powers both I2C devices |
| **VIN / VU** | 5.0V | PIR Sensor VCC | VCC | Powered directly from 5V USB input rail |
| **GND** | GND | All Modules GND | GND | Common ground reference for all components |

---

## 4. 128×64 OLED Layout & RoboEyes Animation Engine

### Screen Composition:
```text
+---------------------------------------------------+
|                 ^             ^                   |  <-- Cat ears (drawn via Adafruit GFX)
|               (  O           O  )                 |  <-- RoboEyes (Blinking, Looking L/R)
|                                                   |
| ------------------------------------------------- |  <-- Divider line
|  WATER  [=======>     ]  3/8   14:20              |  <-- Active Habit, Progress Bar, Clock
+---------------------------------------------------+
```

### RoboEyes Mood & Animation Matrix:
| Mood State | Eye Expression (RoboEyes) | Trigger Condition | Buzzer Behavior | Screen Dialogue / Subtitle |
| :--- | :--- | :--- | :--- | :--- |
| **Happy (Default)** | Round pupils, smooth blinks | Habits on track, seated | Occasional silent blink | `Doing great, human!` |
| **Looking Left/Right**| Pupils track swipe direction | Gesture Swipe Left / Right | Subtle click | Switches active habit |
| **Excited / Petting** | Curved arches (smile) + hearts | Swipe UP or Hover close | Low frequency purr tone | `*Purrrr... +1 Done!*` |
| **Thirsty / Nudge** | Droopy half-closed eyelids | > 90 min habit overdue | Soft 2-tone meow drop | `Plz drink water ;_;` |
| **Sleepy / Idle** | Closed horizontal slit lines | PIR inactive > 10 mins | Silent, OLED dimmed | `Human away. Sleeping...` |
| **Curious / Welcome** | Wide alert eyes (dilated) | PIR motion after sleep | Two-note greeting chime | `Welcome back! Ready?` |
| **Cranky (Ergo Alert)**| Narrow stern glare | Seated > 50 min continuously | Insistent rhythm chime | `Stretch! Move around!` |
| **Celebrate / Win** | Star sparkle eyes + confetti | All 5 daily targets reached | 8-bit victory melody | `ALL GOALS MET! WINNER!` |

---

## 5. Touchless Gesture Vocabulary (APDS-9960)

* **Swipe Right:** Advance to the next task in the carousel (Water $\rightarrow$ 20-20-20 Eyes $\rightarrow$ Posture). Pupils glance right.
* **Swipe Left:** Return to the previous habit in the task carousel. Pupils glance left.
* **Swipe UP (The Dedicated "Done" Gesture):** Increments active task (`+1`), triggers celebration purr, flashes heart icons, and recalculates daily completion.
* **Hover Close (~1.5s):** "Pet the cat" or acknowledge and silence an active ergonomic stretch/drink alert.
* **Swipe Down:** Displays the Daily Statistics Summary Card (total habits completed, sitting hours, daily streak).

---

## 6. Zero-Cloud Task Configuration Portal (Captive Portal)

* **Standalone Wi-Fi Hotspot:** SSID `DeskCat-Companion` | WPA2 Password `meow1234`.
* **Captive Portal:** Connecting smartphone opens `http://192.168.4.1` automatically without typing an IP.
* **Automatic Time Sync:** Phone's current browser time (`new Date()`) automatically syncs to the ESP8266 clock on page open, eliminating the need for an external DS3231 RTC module.
* **1-Tap Habit Presets:** Quick buttons for Water (8), 20-20-20 Eye Rests (6), Posture Stretches (4), Pomodoros (4), plus custom names up to 12 characters.
* **Flash Persistence:** Tasks and streak data saved into internal EEPROM / LittleFS.

---

## 7. COMET Ideathon 5-Day Execution Roadmap

* **Day 1: Component Issuance & Base Hardware Verification**  
  OLED displays RoboEyes demo; APDS-9960 prints Raw Gestures to Serial.
* **Day 2: Gesture Engine & RoboEyes State Machine Integration**  
  Swipe L/R switches tasks & moves pupils; Swipe UP increments counter & purrs.
* **Day 3: PIR Motion Sensor & Ergonomic Presence Logic**  
  Cat sleeps after 10m idle; Cranky glare alert triggers on 50m sitting.
* **Day 4: Captive Portal Web Server & Auto-Time Sync**  
  Phone connects, syncs time, updates tasks in EEPROM; midnight reset.
* **Day 5: Cardboard Desk Enclosure, Pitch Deck & Demo Rehearsal**  
  Three flawless end-to-end runs; 8-slide presentation & backup video.

---

## 8. Pitch & Judging Criteria Strategy (55 Marks Total)

1. **Creativity of Idea (10 Marks):** Reframed from a passive pet into an active ergonomic companion with animated RoboEyes and touchless optical gestures.
2. **Presentation Ability (15 Marks):** Problem-first hook (phone distraction vs ambient hardware), 30-second live demo, pre-recorded backup video.
3. **Research & Depth (15 Marks):** Explain APDS-9960 optical photodiode phase difference, non-blocking `millis()` FSM, and passive ergonomic presence analytics.
4. **Prototype / Architecture (15 Marks):** Fully demonstrable physical prototype, smooth procedural OLED animations, zero cloud dependence, and clean breadboard pinout.
