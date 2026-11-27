# PurrPal Firmware Development & Hardware Bring-Up Checklist

Follow this systematic, step-by-step checklist when components are issued from the laboratory. Never wire all components simultaneously on the first power-up. Test each subsystem independently to isolate hardware faults.

---

## Stage 0: Toolchain & Arduino IDE Setup

- [ ] **1. Install Arduino IDE** (v1.8.19 legacy or v2.3+).
- [ ] **2. Add ESP8266 Board Support Package**:
  - Open `File -> Preferences`.
  - Add to *Additional Board Manager URLs*:
    `http://arduino.esp8266.com/stable/package_esp8266com_index.json`
  - Open `Tools -> Board -> Boards Manager`, search for `esp8266`, and install version **3.1.2** (or latest).
- [ ] **3. Install Required Libraries via Library Manager**:
  - `Adafruit SSD1306` (by Adafruit) — v2.5.7 or latest
  - `Adafruit GFX Library` (by Adafruit) — v1.11.5 or latest
  - `Adafruit APDS9960 Library` (by Adafruit) — v1.2.3 or latest
  - `Adafruit BusIO` (dependency) — v1.14.1 or latest
- [ ] **4. Select Target Board Settings**:
  - **Board**: `NodeMCU 1.0 (ESP-12E Module)`
  - **CPU Frequency**: `80 MHz` (or `160 MHz` for faster rendering)
  - **Flash Size**: `4MB (FS:2MB OTA:~1019KB)`
  - **Upload Speed**: `115200` or `921600`
  - **Port**: Select the corresponding COM port (e.g., `COM3`, `COM4` via CH340 or CP2102 driver).

---

## Stage 1: Power-On Smoke Test (Bare Board)

- [ ] Connect the bare NodeMCU to USB.
- [ ] Verify that the power LED stays lit and the onboard regulator does not get hot.
- [ ] Upload standard `Blink` sketch to confirm UART programming operates cleanly.

---

## Stage 2: I2C Bus Detection & Address Scan

- [ ] Wire the shared I2C bus:
  - `NodeMCU 3V3` -> Breadboard Power Rail.
  - `NodeMCU GND` -> Breadboard Ground Rail.
  - `NodeMCU D1 (GPIO5)` -> OLED SCL & APDS SCL.
  - `NodeMCU D2 (GPIO4)` -> OLED SDA & APDS SDA.
- [ ] Upload an I2C Scanner sketch.
- [ ] **Expected Output in Serial Monitor (115200 baud)**:
  - Device found at `0x3C` (SSD1306 OLED).
  - Device found at `0x39` (APDS-9960 Gesture Sensor).
  - *If either address is missing, check loose jumper wires or reversed SDA/SCL lines.*

---

## Stage 3: OLED Display & Cat Graphics Bring-Up

- [ ] Open `firmware/PurrPal.ino`.
- [ ] Compile and upload the sketch.
- [ ] Verify the startup sequence:
  - Splash screen: *"PURRPAL - Desk Cat Companion"* appears centered for ~800ms.
  - Cat View renders the default Happy Loaf Cat (`CALM & COZY`).
  - Eye blinking occurs organically every 2.5 to 5 seconds.

---

## Stage 4: Pushbutton Debouncing & View Toggling

- [ ] Wire Pushbutton: Leg 1 to `D7 (GPIO13)`, Leg 2 to `GND`.
- [ ] Press the physical button:
  - Serial monitor outputs: `[INPUT] Physical button pressed.`
  - Display toggles between **Cat View** and **Dashboard View**.
  - Verify that mechanical switch bounce does not trigger multiple erratic toggles.

---

## Stage 5: Active Buzzer Audio Feedback

- [ ] Wire Active Buzzer: Positive $(+)$ pin to `D0 (GPIO16)`, Negative $(-)$ to `GND`.
- [ ] Boot the device:
  - Startup confirmation chirp fires.
  - Pressing the button emits a short chirp.
  - Verify that GPIO16 boots cleanly without hanging the ESP8266.

---

## Stage 6: PIR Motion Sensor Calibration

- [ ] Wire PIR Sensor: `VCC` to NodeMCU `VIN` (5V), `GND` to `GND`, `OUT` to `D5 (GPIO14)`.
- [ ] Allow 30–60 seconds after power-up for the pyroelectric chamber to stabilize.
- [ ] If using HC-SR501:
  - Set the orange jumper to **"H" (Repeatable Trigger)**.
  - Turn the time delay potentiometer fully counter-clockwise (minimum ~2.5s delay).
  - Turn sensitivity potentiometer to middle (~3 meters).
- [ ] Sit in front of the sensor:
  - Serial outputs: `[MOTION] User arrived at desk! Waking up.`
  - Cat displays `CURIOUS` expression (`!?`).

---

## Stage 7: APDS-9960 Optical Gesture Calibration

- [ ] Wire `INT` pin of APDS-9960 to `D6 (GPIO12)`.
- [ ] Ensure sensor window has clean line-of-sight (avoid direct sunlight or incandescent desk bulbs with high infrared noise).
- [ ] Wave hand 5–15 cm directly over the sensor:
  - **Swipe RIGHT**: Selects next habit in task list (`triggerChirp`).
  - **Swipe LEFT**: Selects previous habit in task list (`triggerChirp`).
  - **Swipe UP**: Completes selected habit (`+1`, `triggerPurr`, triggers `MOOD_EXCITED` / `MOOD_CELEBRATE`).
  - **Swipe DOWN**: Shows progress (toggles to Dashboard View).
  - **Hover (~1.2s)**: Acknowledges break alerts / Pets companion (`triggerPurr`).

---

## Stage 8: 24-Hour Non-Blocking Soak Test

- [ ] Run PurrPal for 60 continuous minutes powered via USB.
- [ ] Verify sedentary alert triggers at exactly the 50-minute mark (`MOOD_CRANKY`).
- [ ] Step away from desk for 10 minutes: verify device transitions to sleep (`MOOD_SLEEPY`).
- [ ] Verify that free heap memory remains stable without memory leaks.
