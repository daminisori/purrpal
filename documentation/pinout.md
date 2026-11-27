# PurrPal Hardware Pinout & Electrical Interface Specification

**Target Board:** ESP8266 NodeMCU v2 / v3 (12-E Module)  
**Power Input:** 5V DC via Micro-USB (regulated to 3.3V via onboard AMS1117 LDO)  
**Logic Level:** 3.3V Low-Voltage TTL (LVTTL)  

---

## 1. Master GPIO & Pinout Matrix

| NodeMCU Pin | ESP8266 GPIO | Connected Component | Function / Interface | Default State / Bias | Bootstrapping Concern? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **D1** | GPIO 5 | SSD1306 & APDS-9960 | **I2C SCL** (Clock) | Pulled UP to 3.3V via module SMD resistors | **Safe**: No boot restrictions |
| **D2** | GPIO 4 | SSD1306 & APDS-9960 | **I2C SDA** (Data) | Pulled UP to 3.3V via module SMD resistors | **Safe**: No boot restrictions |
| **D5** | GPIO 14 | PIR Motion Sensor | **Digital Input** (Presence) | Driven HIGH/LOW by PIR BISS0001 IC | **Safe**: Standard HSPI_CLK |
| **D6** | GPIO 12 | APDS-9960 Sensor | **Hardware Interrupt** (Active-LOW) | Weak internal pull-up (`INPUT_PULLUP`) | **Safe**: Standard HSPI_MISO |
| **D0** | GPIO 16 | Active Buzzer | **Digital Output** (Purr / Alarm) | Driven LOW at boot | **Special**: Wake from Deep Sleep. No internal pull-up (pull-down only). |
| **D7** | GPIO 13 | Tactile Pushbutton | **Digital Input** (User Button) | Pulled UP via silicon (`INPUT_PULLUP`), connects to GND | **Safe**: Standard HSPI_MOSI |
| **3V3** | 3.3V Rail | OLED, APDS-9960, Button | **Power Rail (3.3V)** | Max continuous ~500mA from AMS1117 | Safe |
| **VIN** | 5V Rail | PIR Sensor VCC | **Raw USB 5V Rail** | Direct 5V from USB port | Required for HC-SR501 |
| **GND** | Ground Rail | All components | **Common Ground** | Shared ground return | Must be common to all parts |

---

## 2. ESP8266 Bootstrapping & Electrical Warnings

The ESP8266 reads specific "strapping pins" on power-up/reset to decide whether to boot from SPI Flash or enter UART programming mode. PurrPal's pinout was chosen specifically to **avoid** strapping pin pitfalls:

> [!IMPORTANT]
> **Why PurrPal Avoids D3, D4, and D8:**
> - **GPIO 0 (D3)**: Must be **HIGH** at boot to run flash. If grounded, the ESP8266 enters UART bootloader mode and halts! (Unsuitable for buttons).
> - **GPIO 2 (D4 / Onboard LED)**: Must be **HIGH** at boot. Connected to the onboard blue LED.
> - **GPIO 15 (D8)**: Must be pulled **LOW** at boot. If pulled high, boot fails.
> - **GPIO 16 (D0)**: Used here for the buzzer. Unlike other GPIOs, GPIO16 has **no internal pull-up resistor** (only internal pull-down). This makes it ideal as an active output for a buzzer rather than an input button.

---

## 3. Power Distribution & Current Consumption

| Component | Operating Voltage | Typical Current Draw | Peak Current Draw | Power Source Rail |
| :--- | :--- | :--- | :--- | :--- |
| **ESP8266 (Wi-Fi OFF)** | 3.3V | ~20 mA | ~70 mA | NodeMCU 3V3 Rail |
| **0.96" SSD1306 OLED** | 3.3V | ~15 mA | ~25 mA (full white) | NodeMCU 3V3 Rail |
| **APDS-9960 Gesture** | 3.3V | ~1.5 mA | ~10 mA (IR LED pulse) | NodeMCU 3V3 Rail |
| **PIR Sensor (AM312/SR501)**| 5.0V / 3.3V | ~0.05 mA | ~0.1 mA | NodeMCU VIN Rail (5V) |
| **Active Buzzer** | 3.3V / 5.0V | ~12 mA | ~25 mA (during chirp) | NodeMCU D0 (GPIO16) |
| **TOTAL** | — | **~48.5 mA** | **~130.1 mA** | Fully powered via standard USB (500mA) |

---

## 4. Breadboard Wiring Schematic (ASCII)

```
       +----------------------- ESP8266 NodeMCU -----------------------+
       |                                                               |
  GND -| [GND] ---------+--------------------------------------------+ |
  3V3 -| [3V3] -----+---+------------------------------------------+ | |
  VIN -| [VIN] -+   |   |                                          | | |
       |        |   |   |                                          | | |
   D1 -| [GPIO5]----+---|---------> OLED SCL & APDS SCL            | | |
   D2 -| [GPIO4]----+---|---------> OLED SDA & APDS SDA            | | |
   D5 -| [GPIO14]---+---|---------> PIR Digital OUT                | | |
   D6 -| [GPIO12]---+---|---------> APDS-9960 INT (Active LOW)     | | |
   D7 -| [GPIO13]---+---|---------> Pushbutton (Leg 1)             | | |
   D0 -| [GPIO16]---+---|---------> Active Buzzer (+)              | | |
       +---------------------------------------------------------------+
                |   |   |
                |   |   +--> Pushbutton (Leg 2) connects to GND
                |   +------> OLED VCC & APDS VCC (3.3V)
                +----------> PIR Sensor VCC (5V)
```
