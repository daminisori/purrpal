/**
 * PurrPal Task Manager — tasks.js
 * 
 * Core business logic and DOM view controller for the PurrPal Task Manager.
 * Implements: Add, Display, Complete, Delete, Progress Tracking, and LocalStorage Persistence.
 */

class TaskApp {
  constructor() {
    this.storage = new window.TaskStorage();
    this.tasks = this.storage.load();

    // DOM Elements Cache
    this.formEl = document.getElementById('addTaskForm');
    this.inputEl = document.getElementById('taskInput');
    this.errorEl = document.getElementById('inputError');
    this.listEl = document.getElementById('taskList');
    this.emptyStateEl = document.getElementById('emptyState');
    this.badgeEl = document.getElementById('listBadge');

    // Stats Counters
    this.totalStatEl = document.getElementById('totalTasks');
    this.completedStatEl = document.getElementById('completedTasks');
    this.remainingStatEl = document.getElementById('remainingTasks');

    this.init();
  }

  /**
   * Bind event listeners and perform initial render
   */
  init() {
    // Form submit listener (handles both button click and Enter key press)
    this.formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleFormSubmit();
    });

    // Clear input validation error when user starts typing
    this.inputEl.addEventListener('input', () => {
      this.clearError();
    });

    // Initial render from persisted storage
    this.render();
  }

  /**
   * Handle task addition from input field
   */
  handleFormSubmit() {
    const rawValue = this.inputEl.value;
    const trimmed = rawValue.trim();

    // Reject empty or whitespace-only tasks
    if (!trimmed) {
      this.showError('ERROR: Task cannot be empty.');
      this.inputEl.focus();
      return;
    }

    this.addTask(trimmed);
    this.inputEl.value = '';
    this.clearError();
    this.inputEl.focus();
  }

  /**
   * Add a new task to the collection
   * @param {string} text - Task description
   */
  addTask(text) {
    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      text: text,
      completed: false,
      createdAt: Date.now()
    };

    // Prepend to top of list for immediacy
    this.tasks.unshift(newTask);
    this.storage.save(this.tasks);
    this.render();
  }

  /**
   * Toggle task completion state
   * @param {string} id - Task unique identifier
   */
  toggleTask(id) {
    const target = this.tasks.find(t => t.id === id);
    if (!target) return;

    target.completed = !target.completed;
    this.storage.save(this.tasks);
    this.render();
  }

  /**
   * Delete task by id
   * @param {string} id - Task unique identifier
   */
  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.storage.save(this.tasks);
    this.render();
  }

  /**
   * Calculate and update progress counters
   */
  updateProgress() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const remaining = total - completed;

    this.totalStatEl.textContent = total;
    this.completedStatEl.textContent = completed;
    this.remainingStatEl.textContent = remaining;

    if (this.badgeEl) {
      this.badgeEl.textContent = `${total} ${total === 1 ? 'TASK' : 'TASKS'}`;
    }
  }

  /**
   * Render tasks to the DOM
   */
  render() {
    // 1. Update progress statistics
    this.updateProgress();

    // 2. Handle empty state
    if (this.tasks.length === 0) {
      this.listEl.innerHTML = '';
      this.listEl.style.display = 'none';
      this.emptyStateEl.style.display = 'block';
      return;
    }

    // 3. Render active task list
    this.emptyStateEl.style.display = 'none';
    this.listEl.style.display = 'flex';
    this.listEl.innerHTML = '';

    const fragment = document.createDocumentFragment();

    this.tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'is-completed' : ''}`;
      li.dataset.id = task.id;

      // Completion toggle checkbox button
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = `btn-toggle ${task.completed ? 'checked' : ''}`;
      toggleBtn.setAttribute('role', 'checkbox');
      toggleBtn.setAttribute('aria-checked', task.completed ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', task.completed ? 'Mark task incomplete' : 'Mark task complete');
      toggleBtn.textContent = task.completed ? '✓' : '';
      toggleBtn.addEventListener('click', () => this.toggleTask(task.id));

      // Task text container
      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-delete';
      delBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
      delBtn.textContent = 'DEL';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTask(task.id);
      });

      li.appendChild(toggleBtn);
      li.appendChild(textSpan);
      li.appendChild(delBtn);

      fragment.appendChild(li);
    });

    this.listEl.appendChild(fragment);
  }

  /**
   * Display input validation error
   * @param {string} message
   */
  showError(message) {
    this.errorEl.textContent = message;
    this.inputEl.classList.add('input-error');
  }

  /**
   * Clear input validation error
   */
  clearError() {
    this.errorEl.textContent = '';
    this.inputEl.classList.remove('input-error');
  }
}

// Expose to window for external access and testing
window.TaskApp = TaskApp;

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.purrPalTaskApp = new TaskApp();
});

