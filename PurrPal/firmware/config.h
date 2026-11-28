/**
 * config.h — PurrPal System Configuration, Pin Mapping & Hardware Thresholds
 * 
 * Target: ESP8266 NodeMCU v2 / v3 (12-E Module)
 * Project: PurrPal — Touchless Ambient Desk Cat Companion
 * Event: COMET Ideathon 1.0 (Hardware Category)
 * Author: Damini Sori (IIIT Naya Raipur)
 * 
 * ARCHITECTURE OVERVIEW:
 * - 0.96" SSD1306 OLED (I2C 0x3C, 128x64 pixels)
 * - APDS-9960 Optical Gesture & Proximity Sensor (I2C 0x39 + D6 Interrupt)
 * - PIR Passive Infrared Motion Sensor (D5 Digital Input)
 * - Active Buzzer (D0 / GPIO16 Output)
 * - Tactile Pushbutton (D7 / GPIO13 Input with Internal Silicon Pull-Up)
 */

#ifndef PURRPAL_CONFIG_H
#define PURRPAL_CONFIG_H

#include <Arduino.h>

// =============================================================================
// 1. PIN DEFINITIONS (NodeMCU Pin Labels mapped to ESP8266 Internal GPIOs)
// =============================================================================

// I2C Bus: Shared by SSD1306 OLED and APDS-9960
#define PIN_I2C_SCL           5   // NodeMCU D1 -> GPIO5 (Safe I2C Clock, no boot restrictions)
#define PIN_I2C_SDA           4   // NodeMCU D2 -> GPIO4 (Safe I2C Data, no boot restrictions)

// Human Motion & Activity Sensing (PIR)
#define PIN_PIR_OUT           16  // NodeMCU D0 -> GPIO16 (Verified Physical Hardware Connection)

// Optical Gesture Hardware Interrupt
#define PIN_APDS_INT          12  // NodeMCU D6 -> GPIO12 (Active-LOW interrupt from APDS-9960)

// Audio Feedback (Set to true for audible study completion & gesture feedback)
#define SOUND_ENABLED         true  // Audible feedback enabled for study timer & habit milestones
#define PIN_BUZZER            15    // NodeMCU D8 -> GPIO15 (active buzzer; alternate: D5/GPIO14)

// Tactile Navigation & Manual Override
#define PIN_BUTTON            13  // NodeMCU D7 -> GPIO13 (Active-LOW button to GND via INPUT_PULLUP)

// =============================================================================
// 2. I2C HARDWARE SLAVE ADDRESSES
// =============================================================================
#define OLED_I2C_ADDR         0x3C // 0.96" SSD1306 128x64 Monochrome OLED Display
#define APDS9960_I2C_ADDR     0x39 // Broadcom / Avago APDS-9960 Gesture & Proximity Sensor

// =============================================================================
// 3. PHYSICAL DISPLAY METRICS
// =============================================================================
#define SCREEN_WIDTH          128  // SSD1306 logical width in pixels
#define SCREEN_HEIGHT         64   // SSD1306 logical height in pixels
#define OLED_RESET            -1   // Reset pin shared with ESP8266 system RST

// =============================================================================
// 4. NON-BLOCKING TIMING & SCHEDULER CONSTANTS
// =============================================================================
#define DISPLAY_REFRESH_MS    33UL                  // ~30 FPS OLED refresh rate (~33.3ms)
#define BUTTON_DEBOUNCE_MS    50UL                  // Debounce lockout interval
#define BUTTON_LONG_PRESS_MS  800UL                 // Duration required for long-press toggle
#define INACTIVITY_SLEEP_MS   (30UL * 1000UL)        // 30 seconds of no motion for demo -> Sleep mode
#define STUDY_ABANDON_MS      (10UL * 1000UL)        // 10 seconds away during Study Mode -> Cranky!
#define SEDENTARY_ALERT_MS    (50UL * 60UL * 1000UL) // 50 minutes of continuous activity -> Cranky break reminder
#define HOVER_PET_THRESHOLD_MS 1200UL               // Proximity hold required to trigger pet purr
#define SERIAL_BAUD_RATE      115200                // Debug UART baud rate

#endif // PURRPAL_CONFIG_H
