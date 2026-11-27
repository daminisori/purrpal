/**
 * PurrPal Task Manager — storage.js
 * 
 * LocalStorage wrapper ensuring state persistence across browser refreshes.
 * Handles JSON serialization, deserialization, and provides sensible defaults.
 */

const STORAGE_KEY = 'purrpal_tasks_v1';

// Default initial tasks if user has never added any
const DEFAULT_TASKS = [
  {
    id: 'task_init_1',
    text: 'Hydrate: Drink 1 glass of water',
    completed: true,
    createdAt: Date.now() - 3600000
  },
  {
    id: 'task_init_2',
    text: '20-20-20 Eye break: Look at distance for 20s',
    completed: false,
    createdAt: Date.now() - 1800000
  },
  {
    id: 'task_init_3',
    text: 'Posture check: Roll shoulders back & sit upright',
    completed: false,
    createdAt: Date.now()
  }
];

class TaskStorage {
  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  /**
   * Load tasks from localStorage.
   * If storage is empty or corrupt, initializes with default tasks.
   * @returns {Array} Array of task objects
   */
  load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw === null) {
        // First visit: save and return defaults
        this.save(DEFAULT_TASKS);
        return [...DEFAULT_TASKS];
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return [];
    } catch (err) {
      console.warn('[TaskStorage] Failed to parse localStorage data. Resetting to empty.', err);
      return [];
    }
  }

  /**
   * Save tasks array to localStorage.
   * @param {Array} tasks
   * @returns {boolean} Success status
   */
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

  /**
   * Clear all tasks from storage.
   */
  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch (err) {
      console.error('[TaskStorage] Failed to clear localStorage:', err);
    }
  }
}

// Expose to window for modular script access
window.TaskStorage = TaskStorage;
