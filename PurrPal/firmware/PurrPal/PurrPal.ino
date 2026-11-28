/**
 * PurrPal.ino — Main Embedded Firmware
 * 
 * Target Board: ESP8266 NodeMCU (12-E Module)
 * Event: COMET Ideathon 1.0 (Hardware Idea Category)
 * Author: Damini Sori (IIIT Naya Raipur)
 * 
 * HARDWARE INTERFACES:
 * - D1 (GPIO5)  : I2C SCL (SSD1306 OLED + APDS-9960)
 * - D2 (GPIO4)  : I2C SDA (SSD1306 OLED + APDS-9960)
 * - D5 (GPIO14) : PIR Motion Sensor Digital In
 * - D6 (GPIO12) : APDS-9960 Optical Gesture Interrupt (Active-LOW)
 * - D0 (GPIO16) : Active Buzzer Out (Optional)
 * - D7 (GPIO13) : Pushbutton (INPUT_PULLUP, connects to GND)
 * 
 * CORE SCHEDULING RULE:
 * 100% Non-blocking cooperative multitasking via millis(). Zero blocking delays in loop().
 */

#include "config.h"
#include "display.h"
#include "cat.h"
#include "tasks.h"
#include "companion.h"
#include "animations.h"
#include "sound.h"
#include "motion.h"
#include "gestures.h"
#include "webportal.h"

// Non-blocking loop scheduler timestamps
static unsigned long lastDisplayRefresh = 0;
static unsigned long lastSerialTelemetry = 0;
static unsigned long buttonPressStart = 0;
static int lastRawButtonState = HIGH;
static int stableButtonState = HIGH;
static unsigned long lastDebounceTime = 0;
static bool buttonLongPressTriggered = false;

// Function Prototypes
void handleShortButtonPress();
void handleLongButtonPress();
void dispatchGestureEvent(int gesture);

void setup() {
  Serial.begin(SERIAL_BAUD_RATE);
  delay(150); // Settle power and UART rails
  Serial.println(F("\n=========================================="));
  Serial.println(F("🐾  PURRPAL — EMBEDDED FIRMWARE BOOT  🐾"));
  Serial.println(F("=========================================="));

  // 1. Initialize Tactile Pushbutton with Silicon Internal Pull-Up
  pinMode(PIN_BUTTON, INPUT_PULLUP);

  // 2. Initialize Hardware Subsystems Gracefully
  initDisplay();
  initSound();
  initTasks();
  initCompanionStorage();
  initMotion();
  initGestures();
  initWebPortal();

  // Initial power-on confirmation chirp
  triggerChirp();

  Serial.println(F("[SYSTEM] Subsystems initialized."));
  Serial.println(F("[SYSTEM] Entering cooperative non-blocking executive loop.\n"));
}

void loop() {
  unsigned long currentMillis = millis();

  // ---------------------------------------------------------------------------
  // 1. NON-BLOCKING DEBOUNCED BUTTON CONTROLLER (PIN_BUTTON / D7)
  // Supports Short Click (Navigate/Cycle) and Long Press (Toggle View)
  // ---------------------------------------------------------------------------
  int reading = digitalRead(PIN_BUTTON);

  if (reading != lastRawButtonState) {
    lastDebounceTime = currentMillis;
  }

  if ((currentMillis - lastDebounceTime) > BUTTON_DEBOUNCE_MS) {
    if (reading != stableButtonState) {
      stableButtonState = reading;

      // Button Transition: Pressed Down (LOW)
      if (stableButtonState == LOW) {
        buttonPressStart = currentMillis;
        buttonLongPressTriggered = false;
      } 
      // Button Transition: Released (HIGH)
      else {
        if (!buttonLongPressTriggered) {
          handleShortButtonPress();
        }
      }
    }

    // Check for ongoing Long Press (>800ms)
    if (stableButtonState == LOW && !buttonLongPressTriggered) {
      if (currentMillis - buttonPressStart >= BUTTON_LONG_PRESS_MS) {
        buttonLongPressTriggered = true;
        handleLongButtonPress();
      }
    }
  }
  lastRawButtonState = reading;

  // ---------------------------------------------------------------------------
  // 2. PIR PRESENCE & ERGONOMIC ACTIVITY MACHINE
  // ---------------------------------------------------------------------------
  updateMotion(currentMillis);

  // ---------------------------------------------------------------------------
  // 3. APDS-9960 OPTICAL GESTURE & GAME THEREMIN DISPATCHER
  // ---------------------------------------------------------------------------
  if (currentView == VIEW_GAME) {
    updateGameSteerFromApds();
  } else {
    int gesture = checkGesture();
    if (gesture != GESTURE_NONE) {
      dispatchGestureEvent(gesture);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. ACTIVE BUZZER, WI-FI PORTAL & SERIAL BRIDGE SCHEDULERS
  // ---------------------------------------------------------------------------
  updateSound(currentMillis);
  updateWebPortal();

  // Handle USB Web Serial commands (format: CMD:type:value)
  if (Serial.available()) {
    String line = Serial.readStringUntil('\n');
    line.trim();
    if (line.startsWith("CMD:")) {
      String rest = line.substring(4);
      int colon = rest.indexOf(':');
      String cmdType = (colon >= 0) ? rest.substring(0, colon) : rest;
      String cmdVal = (colon >= 0) ? rest.substring(colon + 1) : "";
      applyRemoteCommand(cmdType, cmdVal);
    }
  }

  // Emit USB Web Serial telemetry JSON every 1s
  if (currentMillis - lastSerialTelemetry >= 1000UL) {
    lastSerialTelemetry = currentMillis;
    Serial.print(F("STATUS:"));
    Serial.println(buildTelemetryJson());
  }

  // ---------------------------------------------------------------------------
  // 5. ORGANIC EYE BLINKING, FOCUS TIMER & MOOD STATE MACHINES
  // ---------------------------------------------------------------------------
  if (checkFocusCompleted(currentMillis)) {
    Serial.println(F("[COMPANION] Study Sprint Complete! Sounding buzzer victory chime."));
    setMood(MOOD_CELEBRATE, true, 5000);
    triggerStudySessionEndTone();
  }
  updateAnimations(currentMillis);

  // ---------------------------------------------------------------------------
  // 6. OLED REFRESH (~30 FPS Framebuffer Flush)
  // ---------------------------------------------------------------------------
  if (currentMillis - lastDisplayRefresh >= DISPLAY_REFRESH_MS) {
    lastDisplayRefresh = currentMillis;
    renderCurrentScene();
  }
}

/**
 * Short Button Press: Cycles through tasks and acknowledges alerts
 */
void handleShortButtonPress() {
  Serial.println(F("[INPUT] Button Short Press: Next Habit."));
  triggerChirp();

  if (currentMood == MOOD_CRANKY) {
    setMood(MOOD_HAPPY);
    Serial.println(F("[INPUT] Break alert acknowledged by button."));
    return;
  }

  selectNextTask();
}

/**
 * Long Button Press (>800ms): Toggles between Cat View and Habit Dashboard
 */
void handleLongButtonPress() {
  Serial.println(F("[INPUT] Button Long Press (>800ms): Toggle View Mode."));
  triggerAlertTone();
  toggleDisplayView();
}

/**
 * Dispatches recognized gesture events according to specifications
 */
void dispatchGestureEvent(int gesture) {
  switch (gesture) {
    case GESTURE_PETTING:
      // Touchless Petting -> Cat purrs with happy excitement (wagging tail)!
      Serial.println(F("[GESTURE] PETTING: Touchless Companion Petting!"));
      addBondXP(5);
      triggerPurr();
      setMood(MOOD_LOVE, true, 3500);
      break;

    case GESTURE_SWIPE: {
      // Touchless Swipe -> Complete selected habit (+1)
      Serial.println(F("[GESTURE] SWIPE: Complete Habit (+1)!"));
      bool targetReached = completeSelectedTask();
      addBondXP(10);
      triggerChirp();

      if (targetReached) {
        setMood(MOOD_CELEBRATE, true, 4000);
        triggerCelebrateTone();
      } else {
        setMood(MOOD_WINK, true, 2800);
      }
      break;
    }

    case GESTURE_HIGH_FIVE:
      // Double Wave (High-Five!) -> Toggle View Mode (Cat Face <-> Dashboard)
      Serial.println(F("[GESTURE] HIGH-FIVE: Double Wave detected! Toggling View."));
      toggleDisplayView();
      triggerCelebrateTone();
      break;

    case GESTURE_SLEEP:
      // Peek-a-boo Cover -> Cat goes to sleep (zzz)
      Serial.println(F("[GESTURE] SLEEP: Companion entering sleep state."));
      setMood(MOOD_SLEEPY, false);
      break;

    case GESTURE_WAKEUP:
      // Peek-a-boo Uncover -> Cat wakes up and stretches!
      Serial.println(F("[GESTURE] WAKEUP: Companion woke up with excitement!"));
      setMood(MOOD_HAPPY, true, 3000);
      triggerChirp();
      break;

    case GESTURE_GAME:
      // Triple Wave -> Launch Touchless "Catch the Treat" Break Mini-Game!
      Serial.println(F("[GESTURE] TRIPLE-WAVE: Starting Catch the Treat Game!"));
      triggerCelebrateTone();
      startCatchGame();
      setDisplayView(VIEW_GAME);
      break;

    default:
      break;
  }
}
