/**
 * PurrPal Task Manager — storage.js
 * 
 * LocalStorage wrapper ensuring state persistence across browser refreshes.
 * Handles JSON serialization, deserialization, and default OLED habit slots.
 */

const STORAGE_KEY = 'purrpal_tasks_v1';

const DEFAULT_TASKS = [
  {
    id: 'task_init_1',
    text: 'WATER',
    current: 3,
    target: 8,
    completed: false,
    createdAt: Date.now() - 3600000
  },
  {
    id: 'task_init_2',
    text: 'EYE REST',
    current: 2,
    target: 6,
    completed: false,
    createdAt: Date.now() - 1800000
  },
  {
    id: 'task_init_3',
    text: 'POSTURE',
    current: 1,
    target: 4,
    completed: false,
    createdAt: Date.now()
  }
];

class TaskStorage {
  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw === null) {
        this.save(DEFAULT_TASKS);
        return DEFAULT_TASKS.map(t => ({ ...t }));
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(t => ({
          ...t,
          target: Number(t.target) > 0 ? Number(t.target) : 1,
          current: Number(t.current) >= 0 ? Number(t.current) : (t.completed ? 1 : 0)
        }));
      }
      return [];
    } catch (err) {
      console.warn('[TaskStorage] Failed to parse localStorage data.', err);
      return [];
    }
  }

  save(tasks) {
    try {
      if (!Array.isArray(tasks)) {
        throw new TypeError('Tasks payload must be an array');
      }
      localStorage.setItem(this.key, JSON.stringify(tasks));
      return true;
    } catch (err) {
      console.error('[TaskStorage] Failed to save tasks to localStorage:', err);
      return false;
    }
  }

  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch (err) {
      console.error('[TaskStorage] Failed to clear localStorage:', err);
    }
  }
}

window.TaskStorage = TaskStorage;
