/**
 * tasks.h — Hardware-Independent Task & Habit Manager
 * 
 * Features:
 * - Predefined student habit list (Water, Eye Rest, Posture).
 * - Active task selection and cyclic navigation (Next / Previous).
 * - Task completion incrementation and target tracking.
 * - OLED dashboard visualization with active task highlight cursor.
 */

#ifndef PURRPAL_TASKS_H
#define PURRPAL_TASKS_H

#include <Arduino.h>
#include "display.h"

struct HabitTask {
  const char* name;
  int current;
  int target;
  bool isCompleted;
};

#define HABIT_COUNT 3

#ifndef TASKS_GLOBAL_STATE_DEFINED
#define TASKS_GLOBAL_STATE_DEFINED
static HabitTask habitList[HABIT_COUNT] = {
  { "WATER", 3, 8, false },
  { "EYE REST", 2, 6, false },
  { "POSTURE", 1, 4, false }
};
static int selectedHabitIndex = 0;
static unsigned long lastTaskNotificationTime = 0;
#endif

// Function Prototypes
void initTasks();
void selectNextTask();
void selectPrevTask();
bool completeSelectedTask();
const char* getSelectedTaskName();
int getSelectedTaskCurrent();
int getSelectedTaskTarget();
int getTotalHabitsDone();
int getTotalHabitsTarget();
void renderHabitsDashboard();

inline void initTasks() {
  selectedHabitIndex = 0;
  for (int i = 0; i < HABIT_COUNT; i++) {
    habitList[i].isCompleted = (habitList[i].current >= habitList[i].target);
  }
  Serial.println(F("[TASKS] Predefined habits initialized (Water, Eye Rest, Posture)."));
}

inline void selectNextTask() {
  selectedHabitIndex = (selectedHabitIndex + 1) % HABIT_COUNT;
  lastTaskNotificationTime = millis();
  Serial.print(F("[TASKS] Selected: "));
  Serial.print(habitList[selectedHabitIndex].name);
  Serial.print(F(" ("));
  Serial.print(habitList[selectedHabitIndex].current);
  Serial.print(F("/"));
  Serial.print(habitList[selectedHabitIndex].target);
  Serial.println(F(")"));
}

inline void selectPrevTask() {
  selectedHabitIndex = (selectedHabitIndex - 1 + HABIT_COUNT) % HABIT_COUNT;
  lastTaskNotificationTime = millis();
  Serial.print(F("[TASKS] Selected: "));
  Serial.println(habitList[selectedHabitIndex].name);
}

/**
 * Increments selected task.
 * Returns true if the task newly hit its target (triggers Celebrate!).
 */
inline bool completeSelectedTask() {
  lastTaskNotificationTime = millis();
  if (habitList[selectedHabitIndex].current < habitList[selectedHabitIndex].target) {
    habitList[selectedHabitIndex].current++;
    Serial.print(F("[TASKS] +1 Logged for "));
    Serial.print(habitList[selectedHabitIndex].name);
    Serial.print(F(": "));
    Serial.print(habitList[selectedHabitIndex].current);
    Serial.print(F("/"));
    Serial.println(habitList[selectedHabitIndex].target);

    if (habitList[selectedHabitIndex].current >= habitList[selectedHabitIndex].target) {
      habitList[selectedHabitIndex].isCompleted = true;
      Serial.println(F("[TASKS] TARGET ACHIEVED! 🎉"));
      return true; // Target reached
    }
  } else {
    Serial.print(F("[TASKS] "));
    Serial.print(habitList[selectedHabitIndex].name);
    Serial.println(F(" is already at 100% capacity."));
  }
  return false;
}

inline const char* getSelectedTaskName() {
  return habitList[selectedHabitIndex].name;
}

inline int getSelectedTaskCurrent() {
  return habitList[selectedHabitIndex].current;
}

inline int getSelectedTaskTarget() {
  return habitList[selectedHabitIndex].target;
}

inline int getTotalHabitsDone() {
  int total = 0;
  for (int i = 0; i < HABIT_COUNT; i++) total += habitList[i].current;
  return total;
}

inline int getTotalHabitsTarget() {
  int total = 0;
  for (int i = 0; i < HABIT_COUNT; i++) total += habitList[i].target;
  return total;
}

/**
 * Compact 128x64 Dashboard View with active selection indicator
 */
inline void renderHabitsDashboard() {
  if (!oledOnline) return;

  drawHeader("HABIT DASHBOARD", "14:20");

  int16_t startY = 16;
  int16_t rowHeight = 11;

  for (int i = 0; i < HABIT_COUNT; i++) {
    int16_t y = startY + (i * rowHeight);

    // Active Selection Arrow indicator ('>')
    if (i == selectedHabitIndex) {
      display.drawPixel(2, y + 1, SSD1306_WHITE);
      display.drawPixel(3, y + 2, SSD1306_WHITE);
      display.drawPixel(4, y + 3, SSD1306_WHITE);
      display.drawPixel(3, y + 4, SSD1306_WHITE);
      display.drawPixel(2, y + 5, SSD1306_WHITE);
    }

    display.setTextSize(1);
    display.setCursor(8, y);
    display.print(habitList[i].name);

    // Progress Bar (x: 60, y: y, w: 38, h: 7)
    drawProgressBar(60, y, 38, 7, habitList[i].current, habitList[i].target);

    // Fraction (e.g., 3/8)
    display.setCursor(102, y);
    display.print(habitList[i].current);
    display.print(F("/"));
    display.print(habitList[i].target);
  }

  // Bottom Summary Bar
  display.drawFastHLine(0, 51, SCREEN_WIDTH, SSD1306_WHITE);
  int totalDone = getTotalHabitsDone();
  int totalTarget = getTotalHabitsTarget();
  int pct = (totalDone * 100) / (totalTarget > 0 ? totalTarget : 1);

  display.setCursor(4, 55);
  display.print(F("DONE: "));
  display.print(totalDone);
  display.print(F("/"));
  display.print(totalTarget);
  display.print(F(" ("));
  display.print(pct);
  display.print(F("%)"));

  display.setCursor(96, 55);
  display.print(habitList[selectedHabitIndex].isCompleted ? F("[MAX]") : F("[ACT]"));
}

#endif // PURRPAL_TASKS_H
