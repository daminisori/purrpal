# PurrPal — 1-Page Gesture & Interaction User Manual

**Hardware:** ESP8266 NodeMCU · SSD1306 128×64 OLED (`0x3C`) · APDS-9960 Optical & IR Sensor (`0x39`) · PIR Motion Sentinel (`D0 / GPIO 16`) · Pushbutton (`D7 / GPIO 13`)  
**Portals:** Offline Phone Wi-Fi **`PurrPal-Cat`** (`http://192.168.4.1`) · Live Web Studio (`https://purrpal-studio.vercel.app`)

---

## 1. APDS-9960 Mid-Air Hand Gestures (Cat & Dashboard Modes)

Hold or wave your hand **3–15 cm directly above** the APDS-9960 sensor (no physical contact needed):

| Gesture | Timing / Motion | PurrPal Action & OLED Response |
| :--- | :--- | :--- |
| **1× Quick Wave** | Pass palm once (`60–600 ms`) | Logs **`+1`** on selected habit (`WATER` / `EYE REST` / `POSTURE`), **`+10 Bond XP`**, Cat **Winks** *(Celebrates at 100%)* |
| **2× Double Wave** | High-Five (`2` passes, `0.25–1.1 s` apart) | **Flips OLED View** between **Cat Companion** and **Habits Dashboard** |
| **3× Triple Wave** | `3` quick passes in a row | **Starts 🐟 "Catch the Treat"** 20-second Break Mini-Game |
| **Palm Hover (Short)** | Hold palm steady (`~0.7–1.7 s`) | **Touchless Petting:** Cat enters **Love (`♥ ◡ ♥`)** mood, **`+5 Bond XP`** *(or wakes cat if sleeping)* |
| **Palm Cover (Long)** | Cover sensor (`> 1.8 s`) | **Peek-a-Boo Sleep:** Cat enters cozy **Sleepy (`zZZ`)** loaf until uncovered/waved |

---

## 2. "Catch the Treat" Break Mini-Game (100% Gesture Control)

- **Start:** Wave **3× quickly** over the APDS-9960 sensor (`FISH: 0` top-left, `20s` timer top-right).
- **Move Left / Right (Air Theremin):** Hold an open palm **2–15 cm above the APDS-9960** and raise/lower your hand:
  - **Raise hand higher** (lighter / lower proximity) → Cat glides **Left**
  - **Lower hand closer** (darker / higher proximity) → Cat glides **Right**
- **Scoring:** Fish = **`+1`**, Star = **`+3`**. After **20 seconds**, OLED shows **`BREAK OVER! / CAUGHT: N / +2N BOND XP`** and returns to **Celebrate**.
- **Early Exit Gesture:** Hold palm flat right over the sensor for **`1.5 s`** to exit back to Cat View anytime.
- **Web Studio (`purrpal-studio.vercel.app`):** Click **🐟 Fish Game** → click **📷 Hand Camera** to wave in front of your laptop webcam, sweep across the OLED sensor beam, or use APDS Swipes (**◀ / ▶**) — zero manual steering keys!

---

## 3. PIR Desk Sentinel (`D0 / GPIO 16`) & Study Mode

| Presence / Timer Event | Automatic PurrPal Behavior |
| :--- | :--- |
| **At Desk (`PIR HIGH`)** | Tracks continuous active time; nudges **Cranky (`>_<`)** break alert after **50 min** sitting |
| **Leave Desk (`> 30 s` idle)** | Automatically curls into **Sleepy (`zZZ`)** rest mode; perks up when you return |
| **Study Timer + Leave Desk (`> 10 s`)** | **PIR Focus Guard:** Leaving your study seat turns the cat **Cranky (`>_<`)** until you sit back down |

---

## 4. Tactile Button (`D7`), Self-Intro & Calibration Tips

- **Short Press (`< 0.8 s`):** Acknowledges **Cranky** alert or cycles active habit (`WATER → EYE REST → POSTURE`).
- **Long Press (`≥ 0.8 s`):** Toggles **Cat View ↔ Habits Dashboard**.
- **Personalize Name & Timer:** Join Wi-Fi **`PurrPal-Cat`** (`192.168.4.1`) or Web Studio to set a pet name (**`"HI! I'M MOCHI!"`**) or launch a Study Focus countdown.
- **Best Sensor Accuracy:** Keep the area above APDS-9960 clear during boot (auto-calibrates room brightness across `4x / 16x / 64x` gain); if room lights change, tap **🔄 Recalibrate APDS** in `192.168.4.1`.

---

## 5. 11 OLED Moods & Hardware Pin Map

- **Moods (0–10):** `Happy`, `Curious`, `Excited`, `Love (♥ ◡ ♥)`, `Wink (+1)`, `Celebrate`, `Self-Intro ("HI! I'M <NAME>!")`, `Study`, `Cranky (> _ <)`, `Sleepy (zZZ)`, `Thirsty`.
- **ESP8266 Wiring:** `D1 (GPIO 5)` = SCL · `D2 (GPIO 4)` = SDA (`OLED 0x3C` + `APDS-9960 0x39`) · `D0 (GPIO 16)` = PIR Sensor · `D6 (GPIO 12)` = APDS INT · `D7 (GPIO 13)` = Pushbutton.

