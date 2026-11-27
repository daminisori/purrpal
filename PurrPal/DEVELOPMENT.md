# PurrPal: Sequential Development Roadmap

A focused, 5-day build checklist designed for solo execution during COMET Ideathon 1.0.

---

## 📅 Day 1: Component Issuance & Base Hardware Sanity Checks
- [ ] **Lab Issuance:** Issue all 9 items from the lab counter (NodeMCU, OLED, APDS-9960, PIR, Buzzer, Button, Breadboard, Jumpers, USB cable).
- [ ] **OLED I2C Verification:** Wire OLED to `D1` (SCL) and `D2` (SDA). Run an I2C scanner sketch to confirm address `0x3C`.
- [ ] **Display Test:** Flash basic Adafruit SSD1306 test sketch to confirm pixel rendering and contrast.
- [ ] **APDS-9960 Scan:** Wire APDS-9960 in parallel on `D1`/`D2` (3.3V power only!). Confirm address `0x39` appears alongside `0x3C`.

---

## 📅 Day 2: Gesture Engine & Procedural Cat Animations
- [ ] **RoboEyes Integration:** Test basic eye blinking and mood switching on the 128×64 OLED.
- [ ] **Gesture Interrupt:** Configure APDS-9960 active-low interrupt on pin `D6` (GPIO 12).
- [ ] **Gesture Tuning:** Verify `SWIPE_UP`, `SWIPE_DOWN`, `SWIPE_LEFT`, and `SWIPE_RIGHT` output cleanly to Arduino Serial Monitor without false triggers.
- [ ] **Link Motion to Eyes:** Make eyes look in the direction of the swipe (glance right on swipe right).

---

## 📅 Day 3: PIR Motion Sensor & Ergonomic Finite State Machine
- [ ] **PIR Sensor Wiring:** Wire PIR `OUT` to `D5` (GPIO 14) and `VCC` to 5V USB rail (`VIN`).
- [ ] **Sitting Timer:** Implement continuous sitting counter using non-blocking `millis()`.
- [ ] **Ergo Alert:** Verify that continuous sitting for over 50 minutes transitions the cat to `CRANKY` mood with buzzer chime.
- [ ] **Inactivity Sleep:** Verify that 10 minutes of zero motion transitions the cat to `SLEEPY` mood with dimmed OLED.

---

## 📅 Day 4: Task Management & Captive Portal Web Server
- [ ] **Wi-Fi SoftAP:** Start ESP8266 Access Point `DeskCat-Companion` (password: `meow1234`).
- [ ] **Captive Portal:** Implement DNS server redirection to serve setup page automatically at `192.168.4.1`.
- [ ] **Phone Time Sync:** Send current phone time via client-side JavaScript on page load to eliminate external RTC requirement.
- [ ] **Flash Storage:** Commit habit targets to non-volatile `EEPROM` so tasks persist across reboots.

---

## 📅 Day 5: Enclosure Assembly, Backup Video & Demo Rehearsal
- [ ] **Hardware Enclosure:** Fold a minimalist cardboard desk casing with cutouts for OLED, APDS-9960 window, and PIR dome.
- [ ] **Backup Video:** Record a crisp 45-second phone video demonstrating the live prototype (sitting detection, swipe-up to log, cat purr) as insurance against venue interference.
- [ ] **Dry Run Rehearsal:** Practice the 5-minute pitch deck 3 times with a stopwatch.
- [ ] **Feature Freeze:** Stop adding code; verify that all demo gestures work reliably.
