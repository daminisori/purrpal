# 🐾 PurrPal (Desk Cat Companion)
## Hardware Assembly & Connection Manual Booklet
**Target Platform:** ESP8266 NodeMCU v2 / v3 (12-E)  
**Author:** Damini Sori — IIIT Naya Raipur  
**Event:** COMET Ideathon 1.0 (Hardware Category)  

---

![PurrPal Hero](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/02_hero_overlay.png)

---

## 📖 Booklet Contents
1. [Safety Rules & Critical Electrical Limits](#1-safety-rules--critical-electrical-limits)
2. [Component Identification & Exploded Architecture](#2-component-identification--exploded-architecture)
3. [Master Connection & Pinout Table](#3-master-connection--pinout-table)
4. [Step-by-Step Breadboard Assembly Walkthrough](#4-step-by-step-breadboard-assembly-walkthrough)
5. [Visual OLED Wiring & Graphics Reference](#5-visual-oled-wiring--graphics-reference)
6. [Touchless Gesture & Ergonomics Guide](#6-touchless-gesture--ergonomics-guide)
7. [First Boot & Verification Checklist](#7-first-boot--verification-checklist)
8. [Hardware Troubleshooting FAQ](#8-hardware-troubleshooting-faq)

---

## 1. Safety Rules & Critical Electrical Limits

> [!CAUTION]
> **RULE #0: UNPLUG THE USB CABLE NOW!**
> Never connect or reposition jumper wires while the microcontroller is powered. An accidental bridge between $3.3\text{V}$ and $GND$ or $5\text{V}$ and a GPIO pin can instantly destroy the ESP8266 or the sensitive APDS-9960 sensor.

> [!WARNING]
> **VOLTAGE COMPLIANCE WARNING (3.3V vs. 5V):**
> - **OLED & APDS-9960**: Operate strictly on the **$3.3\text{V}$ rail (`3V3`)**. Connecting them to $5\text{V}$ will blow their silicon logic!
> - **PIR Sensor (HC-SR501)**: Requires **$5\text{V}$ (`VIN`)** because its internal voltage regulator needs at least $4.5\text{V}$ to output clean $3.3\text{V}$ logic on its `OUT` pin.
> - **Common Ground (`GND`)**: All components must share a single ground return line on your breadboard.

---

## 2. Component Identification & Exploded Architecture

![Exploded Hardware Architecture](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/04_exploded.png)

PurrPal consists of six core physical components:

1. **ESP8266 NodeMCU (12-E)**: The 32-bit central processing core running at 80/160 MHz.
2. **0.96" SSD1306 Monochrome OLED**: $128 \times 64$ I2C display representing the pet's animated face and habit dashboard.
3. **Broadcom APDS-9960 Optical Sensor**: Infrared photodiodes detecting touchless directional swipes and hovering hand gestures.
4. **Passive Infrared (PIR) Sensor**: Detects thermal changes to wake the pet when you sit down at your desk.
5. **Active Buzzer**: Emits soft purr clicks and gentle reminder chirps.
6. **Tactile Pushbutton**: A hardware fail-safe to cycle habits or toggle display views manually.

---

## 3. Master Connection & Pinout Table

### 3A. Physical 3D Breadboard Wiring Diagram
![3D Isometric Breadboard Wiring Diagram](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/esp8266_breadboard_wiring_diagram_1795018596881.jpg)

### 3B. Electrical Circuit Schematic Diagram
![Electrical Circuit Schematic Diagram](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/purrpal_circuit_schematic_1795018777755.jpg)

```
       +----------------------- NodeMCU ESP8266 -----------------------+
       |                                                               |
  GND -| [GND] ---------+--------------------------------------------+ |
  3V3 -| [3V3] -----+---+------------------------------------------+ | |
  VIN -| [VIN] -+   |   |                                          | | |
       |        |   |   |                                          | | |
   D1 -| [GPIO5]----+---|---------> OLED SCL  &  APDS-9960 SCL     | | |
   D2 -| [GPIO4]----+---|---------> OLED SDA  &  APDS-9960 SDA     | | |
   D5 -| [GPIO14]---+---|---------> PIR Motion Sensor OUT          | | |
   D6 -| [GPIO12]---+---|---------> APDS-9960 Interrupt (INT)     | | |
   D0 -| [GPIO16]---+---|---------> Active Buzzer (+)              | | |
   D7 -| [GPIO13]---+---|---------> Pushbutton Leg 1               | | |
       +---------------------------------------------------------------+
                |   |   |
                |   |   +--> Pushbutton Leg 2 connects to Ground Rail (-)
                |   +------> OLED VCC & APDS VCC connect to 3.3V Rail (+)
                +----------> PIR Sensor VCC connects to VIN (5V USB Rail)
```

| Component | Pin on Module | NodeMCU Target | Wire Color Recommendation | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Power Spine** | `GND` | Breadboard Blue $(-)$ Rail | **Black / Blue** | Master Ground |
| | `3V3` | Breadboard Red $(+)$ Rail | **Red** | Regulated $3.3\text{V}$ |
| | `VIN` | PIR $V_{CC}$ pin | **Orange** | Raw $5\text{V}$ USB line |
| **SSD1306 OLED** | `GND` | Blue $(-)$ Rail | Black | Power Ground |
| | `VCC` | Red $(+)$ Rail | Red | Native $3.3\text{V}$ |
| | `SCL` | **D1** (GPIO 5) | **Yellow** | I2C Clock (Address `0x3C`) |
| | `SDA` | **D2** (GPIO 4) | **Green** | I2C Data |
| **APDS-9960** | `GND` | Blue $(-)$ Rail | Black | Power Ground |
| | `VCC` | Red $(+)$ Rail | Red | Native $3.3\text{V}$ (Never 5V!) |
| | `SCL` | **D1** (GPIO 5) | Yellow | Shared I2C Clock (Address `0x39`) |
| | `SDA` | **D2** (GPIO 4) | Green | Shared I2C Data |
| | `INT` | **D6** (GPIO 12) | **White** | Active-LOW Interrupt |
| **PIR Sensor** | `GND` | Blue $(-)$ Rail | Black | Power Ground |
| | `VCC` | **VIN** on NodeMCU | Orange | $5\text{V}$ USB Power |
| | `OUT` | **D5** (GPIO 14) | **Purple** | Digital Out ($3.3\text{V}$ logic) |
| **Active Buzzer** | Positive `(+)` | **D0** (GPIO 16) | **Brown** | Signal line |
| | Negative `(-)` | Blue $(-)$ Rail | Black | Ground |
| **Pushbutton** | Terminal A | **D7** (GPIO 13) | **Grey** | Input with `INPUT_PULLUP` |
| | Terminal B | Blue $(-)$ Rail | Black | Pulled to $0\text{V}$ on press |

---

## 4. Step-by-Step Breadboard Assembly Walkthrough

````carousel
### Stage 1: Mounting NodeMCU & Power Spine
1. Press the NodeMCU firmly across the center dividing trough of your breadboard.
2. Connect a jumper wire from **NodeMCU GND** to the blue **$(-)$ side rail**.
3. Connect a jumper wire from **NodeMCU 3V3** to the red **$(+)$ side rail**.
4. *Now your entire breadboard side rail is safely electrified with 3.3V and common ground.*
<!-- slide -->
### Stage 2: Wiring the Shared I2C Bus (OLED & Gesture)
1. **OLED**:
   - `GND` -> Blue $(-)$ rail.
   - `VCC` -> Red $(+)$ rail.
   - `SCL` -> **D1** on NodeMCU.
   - `SDA` -> **D2** on NodeMCU.
2. **APDS-9960**:
   - `GND` -> Blue $(-)$ rail.
   - `VCC` -> Red $(+)$ rail ($3.3\text{V}$).
   - `SCL` -> **D1** (same row as OLED SCL).
   - `SDA` -> **D2** (same row as OLED SDA).
   - `INT` -> **D6** on NodeMCU.
<!-- slide -->
### Stage 3: Wiring PIR Motion Sensor
1. Locate the 3 pins under the PIR sensor dome (`GND`, `OUT`, `VCC`).
2. Connect `GND` to the Blue $(-)$ rail.
3. Connect `VCC` directly to **VIN** on the NodeMCU (supplies 5V from USB).
4. Connect `OUT` to **D5** on the NodeMCU.
5. If using HC-SR501: Ensure the yellow trigger jumper is set to **H (Repeatable)**.
<!-- slide -->
### Stage 4: Wiring Buzzer & Tactile Button
1. **Active Buzzer**:
   - Connect Positive `(+)` (longer pin) to **D0** on the NodeMCU.
   - Connect Negative `(-)` (shorter pin) to the Blue $(-)$ rail.
2. **Pushbutton**:
   - Place button straddling the center trench.
   - Connect one leg to **D7** on the NodeMCU.
   - Connect the opposite diagonal leg to the Blue $(-)$ rail.
````

---

## 5. Visual OLED Wiring & Graphics Reference

![OLED Wiring and Graphics Reference](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/wiring_infographic.jpg)

### What You Will See on the OLED Display:
1. **Startup (0–1s)**: Splash screen displaying *"PURRPAL - Desk Cat Companion - IIIT Naya Raipur"*.
2. **Default State**: Calm & Cozy Loaf Cat (`MOOD_HAPPY`) with breathing animation.
3. **Organic Blink**: The cat's eyes naturally blink shut into flat horizontal lines for 160ms every 2.5 to 4.5 seconds.
4. **Bottom HUD**: Real-time habit status displaying `> WATER: 3/8 [COZY]`.

---

## 6. Touchless Gesture & Ergonomics Guide

![Swipe Interaction](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/03_swipe.png)

### Directional Gesture Mappings:
- 🖐️ **Swipe RIGHT**: Selects the **Next Habit** (Water $\rightarrow$ Eye Rest $\rightarrow$ Posture). Confirmed with a soft chirp.
- 🖐️ **Swipe LEFT**: Selects the **Previous Habit**. Confirmed with a soft chirp.
- 👆 **Swipe UP**: **Completes active habit (+1)**. Cat celebrates (`MOOD_EXCITED`), purrs, and displays `+1 Done!`.
- 👇 **Swipe DOWN**: **Toggles Dashboard View**, showing all three habit progress bars on screen.
- 🐱 **Hover Hand (~1.2s)**: **Pets the Cat / Acknowledges Breaks**. Triggers audible purr vibration.

---

![Ergonomic Cycle](/C:/Users/Damini%20sori/.gemini/antigravity/brain/ea07dd82-71f5-49e4-8954-872e14671d33/05_ergonomics.png)

### The Ergonomic State Machine:
- **0 to 50 Minutes (Focused Study)**: The companion stays in a cozy, happy state as you work.
- **>50 Minutes (Continuous Activity)**: The companion becomes cranky (`MOOD_CRANKY`), displaying an alert on the OLED to remind you to stand up, stretch, and hydrate.
- **>10 Minutes Away from Desk**: The PIR sensor detects no motion; companion curls into a deep nap (`MOOD_SLEEPY`) with rising $z\ Z\ Z$ animation.

---

## 7. First Boot & Verification Checklist

Follow this smoke-test procedure the first time you plug in the USB cable:

1. **Bare Board Power Check**:
   - Power LED on NodeMCU illuminates blue/red.
   - The onboard 3.3V regulator should remain cool to the touch.
2. **Open Arduino IDE**:
   - Open `PurrPal\firmware\PurrPal.ino`.
   - Select Board: **NodeMCU 1.0 (ESP-12E Module)**.
   - Click **Upload** $(\rightarrow)$.
3. **Open Serial Monitor**:
   - Set baud rate to **115200 baud**.
   - You should see the boot banner:
     ```
     ==========================================
     🐾  PURRPAL — EMBEDDED FIRMWARE BOOT  🐾
     ==========================================
     [OLED] SSD1306 display online (128x64 mono framebuffer).
     [SOUND] Active buzzer initialized on GPIO16 (D0).
     [TASKS] Predefined habits initialized (Water, Eye Rest, Posture).
     [PIR] Motion sensor initialized on GPIO14 (D5).
     [GESTURES] APDS-9960 online (Proximity & Gesture engines active).
     [SYSTEM] Subsystems initialized.
     [SYSTEM] Entering cooperative non-blocking executive loop.
     ```

---

## 8. Hardware Troubleshooting FAQ

| Symptom | Probable Cause | Hardware Fix |
| :--- | :--- | :--- |
| **OLED screen stays completely dark** | SCL and SDA reversed, or I2C address mismatch. | Swap wires between D1 and D2. Ensure display is powered by $3.3\text{V}$, not $5\text{V}$. |
| **APDS-9960 warning in Serial Monitor** | Missing $3.3\text{V}$ power or loose jumper wire on I2C bus. | Check that `VCC` is seated in the $3.3\text{V}$ rail and `GND` is connected. Ensure `INT` goes to D6. |
| **ESP8266 fails to boot / blue light stuck** | Strapping pin grounded during boot. | Ensure your button is wired to **D7 (GPIO13)** and NOT to D3 (GPIO0) or D8 (GPIO15). |
| **Buzzer does not make sound** | Polarity reversed or pin conflict. | Flip the buzzer pins. Ensure the $(+)$ terminal connects to **D0 (GPIO16)** and $(-)$ connects to ground. |
| **PIR sensor triggers continuously** | High sensitivity or timer set too long. | Turn the sensitivity potentiometer counter-clockwise to reduce range to ~2–3 meters. |
| **Button press causes rapid erratic clicks** | Mechanical switch chatter. | Our firmware includes a $50\text{ms}$ software debounce timer; verify button is connected between D7 and GND. |
