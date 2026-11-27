# PurrPal: Desk Cat Companion
A touchless, offline, ergonomic desk pet for COMET Ideathon 1.0 (Hardware Idea Category).

---

## 📁 Project Structure

```text
PurrPal/
│
├── firmware/                 # Modular ESP8266 Arduino C++ Source Code
│   ├── PurrPal.ino           # Main setup(), loop(), non-blocking scheduling
│   ├── display.h             # SSD1306 OLED (128x64, I2C 0x3C) driver
│   ├── animations.h          # 7 Cat mood states & eye animations
│   ├── sensors.h             # PIR motion sensor (GPIO 14) & sitting timers
│   ├── gestures.h            # APDS-9960 gesture sensor (I2C 0x39, INT GPIO 12)
│   └── tasks.h               # Task data model & EEPROM persistence stubs
│
├── simulator/                # Standalone Browser-Based Hardware Simulator
│   ├── index.html            # OLED 128x64 virtual hardware screen & controls
│   ├── style.css             # Monochrome Tamagotchi pixel-art stylesheet
│   ├── display.js            # 128x64 Framebuffer rasterizer & 5x7 font
│   ├── catExpressions.js     # 7 Procedural pixel-art cat expressions
│   ├── motionSimulator.js    # PIR desk presence & sitting timer simulation
│   └── gestures.js           # APDS-9960 touchless gesture D-pad simulation
│
├── task-manager/             # Standalone Habit & Task Management Web UI
│   ├── index.html            # Minimalist habit dashboard interface
│   ├── taskManager.css       # Retro cyber-dark task styling
│   ├── tasks.js              # Task CRUD & completion calculation
│   └── storage.js            # Browser localStorage persistence
│
├── DEVELOPMENT.md            # Sequential 5-day development roadmap
└── README.md                 # Project architecture & documentation (this file)
```

---

## ⚡ Locked Hardware Pinout (ESP8266 NodeMCU)

| ESP8266 Pin | GPIO | Connected Device | Function & Power Rail |
| :--- | :--- | :--- | :--- |
| **D1** | GPIO 5 | OLED (SSD1306) & APDS-9960 | Shared Hardware I2C Clock (`SCL`) |
| **D2** | GPIO 4 | OLED (SSD1306) & APDS-9960 | Shared Hardware I2C Data (`SDA`) |
| **D5** | GPIO 14 | PIR Motion Sensor | Digital Presence Input (`OUT`) |
| **D6** | GPIO 12 | APDS-9960 Sensor | Active-Low Hardware Interrupt (`INT`) |
| **D0** | GPIO 16 | Active Buzzer | Digital Audio Output (Purrs, Meows) |
| **D7** | GPIO 13 | Tactile Push Button | Emergency Reset (`INPUT_PULLUP`) |
| **3V3** | 3.3V Rail | OLED VCC & APDS-9960 VCC | **CRITICAL:** Regulated 3.3V Power |
| **VIN / VU** | 5.0V Rail | PIR Sensor VCC | Powered from USB 5V Rail |
| **GND** | GND | Common Ground | Common return path for all modules |

---

## 🚀 Running the Simulators Locally

No Node.js or npm dependencies required. Open directly in any modern browser:

1. **OLED Simulator:** Open `PurrPal/simulator/index.html` in your browser.
2. **Task Manager:** Open `PurrPal/task-manager/index.html` in your browser.
