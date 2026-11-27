# PurrPal Firmware Development & Hardware Bring-Up Checklist

Follow this systematic, step-by-step checklist when components are issued from the laboratory. Never wire all components simultaneously on the first power-up. Test each subsystem independently to isolate hardware faults.

---

## Stage 0: Toolchain & Arduino IDE Setup

- [x] **1. Install Arduino IDE** (v1.8.19 legacy or v2.3+).
- [x] **2. Add ESP8266 Board Support Package**:
  - Open `File -> Preferences`.
  - Add to *Additional Board Manager URLs*:
    `http://arduino.esp8266.com/stable/package_esp8266com_index.json`
  - Open `Tools -> Board -> Boards Manager`, search for `esp8266`, and install version **3.1.2** (or latest).
- [x] **3. Install Required Libraries via Library Manager**:
  - `Adafruit SSD1306` (by Adafruit) — v2.5.7 or latest
  - `Adafruit GFX Library` (by Adafruit) — v1.11.5 or latest
  - `Adafruit BusIO` (dependency) — v1.14.1 or latest
- [x] **4. Select Target Board Settings**:
  - **Board**: `NodeMCU 1.0 (ESP-12E Module)`
  - **CPU Frequency**: `80 MHz` (or `160 MHz` for faster rendering)
  - **Flash Size**: `4MB (FS:2MB OTA:~1019KB)`
  - **Upload Speed**: `115200` or `921600`
  - **Port**: Select the corresponding COM port (e.g., `COM3`, `COM4` via CH340 or CP2102 driver).

---

## Stage 1: Power-On Smoke Test (Bare Board)

- [x] Connect the bare NodeMCU to USB.
- [x] Verify that the power LED stays lit and the onboard regulator does not get hot.
- [x] Upload standard `Blink` sketch to confirm UART programming operates cleanly.

---

## Stage 2: I2C Bus Detection & Address Scan

- [x] Wire the shared I2C bus:
  - `NodeMCU 3V3` -> Breadboard Power Rail.
  - `NodeMCU GND` -> Breadboard Ground Rail.
  - `NodeMCU D1 (GPIO5)` -> OLED SCL & APDS SCL.
  - `NodeMCU D2 (GPIO4)` -> OLED SDA & APDS SDA.
- [x] Upload an I2C Scanner sketch (`firmware/i2c_scanner/i2c_scanner.ino`).
- [x] **Verified Output on OLED Screen**:
  - Device found at `0x3C` (SSD1306 OLED) -> **ONLINE** ✅
  - Device found at `0x39` (APDS-9960 Gesture Sensor) -> **FOUND!!** ✅
  - Total Devices: 2.

---

## Stage 3: OLED Display & Cat Graphics Bring-Up

- [x] Verified with `firmware/oled_test/oled_test.ino`.
- [x] Verified startup sequence:
  - Splash screen: *"PURRPAL TEST OK"* renders cleanly at 0x3C.
  - Pixel-art cat face renders with crisp 128x64 resolution.
  - Organic eye blinking occurs naturally.

---

## Stage 4: APDS-9960 Optical Gesture Engine Bring-Up

- [x] Resolved hardware Chip-ID `0x9E` revision stepping.
- [x] Enabled high-contrast Shadow-Pulse Optical Detection Engine (101 baseline -> 6 shadow).
- [x] Verified 4 distinct touchless interactions (`firmware/apds_gesture_master/apds_gesture_master.ino`):
  1. **Touchless Petting** (Hover palm for >1s -> Happy Smiling Cat `(^.^)`, Love points increment).
  2. **Habit Check-in Swipe** (Quick single wave -> Cat winks `(^.o)`, marks Habit +1).
  3. **High-Five Double Wave** (Deliberate 2nd wave -> Playful Excited Cat `(O.O)`, +5 Bonus Love).
  4. **Peek-a-boo Sleep** (Cover for 3s -> Cat falls asleep `(zzz)`; uncover -> Wakes with stretch!).

---

## Stage 5: Active Buzzer Audio Feedback

- [x] Buzzer physically verified working!
- [x] Audio engine integrated with non-blocking scheduler:
  - Startup confirmation chirp.
  - Haptic-style cat purring (microsecond acoustic pulses).
  - Habit completion confirmation chime.
  - Celebrate triple-chirp on milestones.

---

## Stage 6: PIR Motion Sensor Calibration

- [x] Wire PIR Sensor: `VCC` to NodeMCU `VIN` (5V), `GND` to `GND`, `OUT` to `D0 (GPIO16)`.
- [x] Thermal stabilization verified (~30s chamber settle).
- [x] Auto-Wakeup and Sleep verified on live OLED hardware:
  - User sits at desk / waves hand: `STATUS: HUMAN AT DESK! (o.o)`.
  - User steps away / still: `STATUS: SLEEPING (zzz) (-- )`.

---

## Stage 7: Master Firmware Integration (PurrPal.ino)

- [x] All 9 subsystem modules integrated into unified cooperative non-blocking executive loop.
- [x] Header files organized in sketch folder (`PurrPal/PurrPal.ino`).
- [x] Buzzer safely muted in `config.h` (`SOUND_ENABLED = false`), dedicating `D0` to PIR motion input.
- [x] Successfully compiled and flashed to NodeMCU ESP-12E Module over COM3! ✅

---

## Stage 8: 24-Hour Non-Blocking Soak Test

- [ ] Run PurrPal for 60 continuous minutes powered via USB.
- [ ] Verify sedentary alert triggers at exactly the 50-minute mark (`MOOD_CRANKY`).
- [ ] Step away from desk for 10 minutes: verify device transitions to sleep (`MOOD_SLEEPY`).
- [ ] Verify that free heap memory remains stable without memory leaks.
