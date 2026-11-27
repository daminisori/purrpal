/**
 * PurrPal Module 2: Task Manager
 * Handles Task CRUD, Priorities (High/Med/Low), Deadlines, Reminders & LocalStorage.
 */

class TaskManager {
  constructor() {
    this.storageKey = 'purrpal_tasks_v1';
    this.tasks = [];
    this.reminderInterval = null;

    this.initDefaultTasksIfEmpty();
    this.loadFromStorage();
    this.setupBusListeners();
    this.startReminderDaemon();
    this.broadcastUpdate();
  }

  initDefaultTasksIfEmpty() {
    const existing = localStorage.getItem(this.storageKey);
    if (!existing) {
      const today = new Date().toISOString().split('T')[0];
      const defaults = [
        {
          id: 'task_1',
          name: 'Water',
          priority: 'high',
          target: 8,
          completedCount: 3,
          completed: false,
          dueDate: today,
          dueTime: '20:00'
        },
        {
          id: 'task_2',
          name: 'Eye Rest',
          priority: 'medium',
          target: 6,
          completedCount: 2,
          completed: false,
          dueDate: today,
          dueTime: '18:30'
        },
        {
          id: 'task_3',
          name: 'Posture',
          priority: 'low',
          target: 4,
          completedCount: 1,
          completed: false,
          dueDate: today,
          dueTime: '19:00'
        }
      ];
      this.saveToStorage(defaults);
    }
  }

  setupBusListeners() {
    // When a gesture or button requests an increment
    window.PurrBus.on('TASK_INCREMENT_REQUEST', (taskId) => {
      this.incrementTask(taskId);
    });
  }

  loadFromStorage() {
    try {
      const data = localStorage.getItem(this.storageKey);
      this.tasks = data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to load tasks from localStorage', e);
      this.tasks = [];
    }
  }

  saveToStorage(tasks = this.tasks) {
    this.tasks = tasks;
    localStorage.setItem(this.storageKey, JSON.stringify(this.tasks));
    this.broadcastUpdate();
  }

  addTask(name, priority = 'medium', target = 1, dueDate = '', dueTime = '') {
    const newTask = {
      id: 'task_' + Date.now(),
      name: name.trim().substring(0, 16), // fit OLED
      priority: priority,
      target: parseInt(target, 10) || 1,
      completedCount: 0,
      completed: false,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      dueTime: dueTime || '18:00'
    };
    this.tasks.push(newTask);
    this.saveToStorage();
    window.PurrBus.emit('UI_LOG', `[TASKS] Added Task: "${newTask.name}" (${newTask.priority.toUpperCase()})`);
    return newTask;
  }

  editTask(id, updates) {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.tasks[idx] = { ...this.tasks[idx], ...updates };
      // Check if target met
      if (this.tasks[idx].completedCount >= this.tasks[idx].target) {
        this.tasks[idx].completed = true;
      }
      this.saveToStorage();
      window.PurrBus.emit('UI_LOG', `[TASKS] Updated Task: "${this.tasks[idx].name}"`);
    }
  }

  deleteTask(id) {
    const t = this.tasks.find(x => x.id === id);
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveToStorage();
    if (t) {
      window.PurrBus.emit('UI_LOG', `[TASKS] Deleted Task: "${t.name}"`);
    }
  }

  toggleComplete(id) {
    const t = this.tasks.find(x => x.id === id);
    if (t) {
      t.completed = !t.completed;
      if (t.completed) {
        t.completedCount = t.target;
        window.PurrBus.emit('UI_LOG', `[TASKS] Marked Done: "${t.name}" (+1)`);
      } else {
        t.completedCount = 0;
        window.PurrBus.emit('UI_LOG', `[TASKS] Unmarked: "${t.name}"`);
      }
      this.saveToStorage();
    }
  }

  incrementTask(id) {
    const t = this.tasks.find(x => x.id === id) || this.tasks[0];
    if (t) {
      t.completedCount = Math.min(t.target, (t.completedCount || 0) + 1);
      if (t.completedCount >= t.target) {
        t.completed = true;
      }
      this.saveToStorage();
      window.PurrBus.emit('UI_LOG', `[TASKS] Progress: "${t.name}" (${t.completedCount}/${t.target})`);
      window.PurrBus.emit('TASK_COMPLETED_STEP', t);
    }
  }

  resetAllToday() {
    this.tasks.forEach(t => {
      t.completedCount = 0;
      t.completed = false;
    });
    this.saveToStorage();
    window.PurrBus.emit('UI_LOG', '[TASKS] Daily habit progress reset to 0.');
  }

  calculateStats() {
    if (this.tasks.length === 0) return { completed: 0, total: 0, percent: 0 };
    let completedSteps = 0;
    let totalSteps = 0;
    this.tasks.forEach(t => {
      completedSteps += t.completedCount || 0;
      totalSteps += t.target || 1;
    });
    const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
    return {
      completed: completedSteps,
      total: totalSteps,
      percent: percent
    };
  }

  startReminderDaemon() {
    // Check overdue tasks every 30 seconds
    this.reminderInterval = setInterval(() => {
      this.checkDeadlinesAndReminders();
    }, 30000);
  }

  checkDeadlinesAndReminders() {
    const now = new Date();
    const curTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const todayStr = now.toISOString().split('T')[0];

    const overdue = this.tasks.some(t => {
      if (!t.completed && t.dueDate === todayStr && t.dueTime && t.dueTime <= curTimeStr) {
        return true;
      }
      return false;
    });

    if (overdue) {
      window.PurrBus.emit('TASK_REMINDER_OVERDUE');
      window.PurrBus.emit('UI_LOG', '[REMINDER] Habit/Task is overdue! PurrPal is pouting (=; _ ;=)');
    }
  }

  broadcastUpdate() {
    window.PurrBus.emit('TASKS_UPDATED', {
      tasks: this.tasks,
      stats: this.calculateStats()
    });
  }
}

window.TaskManager = TaskManager;
