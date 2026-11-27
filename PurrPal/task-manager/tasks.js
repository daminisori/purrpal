/**
 * PurrPal Task Manager — tasks.js
 * 
 * Core business logic and DOM view controller for the PurrPal Task Workbench.
 * Supports: Add, Inline Edit (text + current/target), Increment (+1), Toggle Complete, Delete,
 * Active OLED Selection, and LocalStorage Persistence.
 */

class TaskApp {
  constructor() {
    this.storage = new window.TaskStorage();
    this.tasks = this.storage.load();
    this.selectedIndex = 0;
    this.editingId = null;
    this.onChangeCallback = null;

    // DOM Elements Cache
    this.formEl = document.getElementById('addTaskForm');
    this.inputEl = document.getElementById('taskInput');
    this.targetInputEl = document.getElementById('taskTargetInput');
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

  init() {
    if (this.formEl) {
      this.formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleFormSubmit();
      });
    }

    if (this.inputEl) {
      this.inputEl.addEventListener('input', () => {
        this.clearError();
      });
    }

    this.render();
  }

  handleFormSubmit() {
    const rawValue = this.inputEl.value;
    const trimmed = rawValue.trim();

    if (!trimmed) {
      this.showError('ERROR: Task cannot be empty.');
      this.inputEl.focus();
      return;
    }

    const rawTarget = this.targetInputEl ? parseInt(this.targetInputEl.value, 10) : 1;
    const safeTarget = (!Number.isNaN(rawTarget) && rawTarget > 0) ? Math.min(99, rawTarget) : 1;

    this.addTask(trimmed, safeTarget);
    this.inputEl.value = '';
    this.clearError();
    this.inputEl.focus();
  }

  addTask(text, target = 1) {
    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      text: text,
      current: 0,
      target: target,
      completed: false,
      createdAt: Date.now()
    };

    this.tasks.unshift(newTask);
    this.selectedIndex = 0;
    this.storage.save(this.tasks);
    this.render();
    this.emitChange();
  }

  editTask(id, newText, newCurrent, newTarget) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    const clean = String(newText || '').trim();
    if (clean) task.text = clean;

    const tVal = Math.max(1, Math.min(99, parseInt(newTarget, 10) || task.target || 1));
    const cVal = Math.max(0, Math.min(tVal, parseInt(newCurrent, 10) || 0));

    task.target = tVal;
    task.current = cVal;
    task.completed = (task.current >= task.target);
    this.editingId = null;

    this.storage.save(this.tasks);
    this.render();
    this.emitChange();
  }

  incrementTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return false;
    const tVal = task.target || 1;
    if ((task.current || 0) < tVal) {
      task.current = (task.current || 0) + 1;
    }
    task.completed = (task.current >= tVal);
    this.storage.save(this.tasks);
    this.render();
    this.emitChange();
    return task.completed;
  }

  toggleTask(id) {
    const target = this.tasks.find(t => t.id === id);
    if (!target) return;

    target.completed = !target.completed;
    const tVal = target.target || 1;
    target.current = target.completed ? tVal : 0;

    this.storage.save(this.tasks);
    this.render();
    this.emitChange();
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    if (this.selectedIndex >= this.tasks.length) {
      this.selectedIndex = Math.max(0, this.tasks.length - 1);
    }
    if (this.editingId === id) this.editingId = null;
    this.storage.save(this.tasks);
    this.render();
    this.emitChange();
  }

  selectNext() {
    if (this.tasks.length === 0) return;
    this.selectedIndex = (this.selectedIndex + 1) % Math.min(3, this.tasks.length);
    this.render();
  }

  selectPrev() {
    if (this.tasks.length === 0) return;
    const count = Math.min(3, this.tasks.length);
    this.selectedIndex = (this.selectedIndex - 1 + count) % count;
    this.render();
  }

  emitChange() {
    if (typeof this.onChangeCallback === 'function') {
      this.onChangeCallback(this.tasks);
    }
  }

  updateProgress() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const remaining = total - completed;

    if (this.totalStatEl) this.totalStatEl.textContent = total;
    if (this.completedStatEl) this.completedStatEl.textContent = completed;
    if (this.remainingStatEl) this.remainingStatEl.textContent = remaining;

    if (this.badgeEl) {
      this.badgeEl.textContent = `${total} ${total === 1 ? 'TASK' : 'TASKS'}`;
    }
  }

  render() {
    this.updateProgress();
    if (!this.listEl || !this.emptyStateEl) return;

    if (this.tasks.length === 0) {
      this.listEl.innerHTML = '';
      this.listEl.style.display = 'none';
      this.emptyStateEl.style.display = 'block';
      return;
    }

    this.emptyStateEl.style.display = 'none';
    this.listEl.style.display = 'flex';
    this.listEl.innerHTML = '';

    const fragment = document.createDocumentFragment();

    this.tasks.forEach((task, idx) => {
      const tVal = task.target || 1;
      const cVal = task.current !== undefined ? task.current : (task.completed ? 1 : 0);
      const pct = Math.min(100, Math.round((cVal / tVal) * 100));

      const li = document.createElement('li');
      li.className = `task-item ${task.completed ? 'is-completed' : ''} ${idx === this.selectedIndex ? 'is-selected' : ''}`;
      li.dataset.id = task.id;

      const mainRow = document.createElement('div');
      mainRow.className = 'task-main-row';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = `btn-toggle ${task.completed ? 'checked' : ''}`;
      toggleBtn.setAttribute('role', 'checkbox');
      toggleBtn.setAttribute('aria-checked', task.completed ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', task.completed ? 'Mark task incomplete' : 'Mark task complete');
      toggleBtn.textContent = task.completed ? '✓' : '';
      toggleBtn.addEventListener('click', () => this.toggleTask(task.id));

      const contentBox = document.createElement('div');
      contentBox.className = 'task-content';
      contentBox.addEventListener('click', () => {
        this.selectedIndex = idx;
        this.render();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;

      const subSpan = document.createElement('span');
      subSpan.className = 'task-sub';
      subSpan.textContent = `${cVal}/${tVal} (${pct}%)${idx < 3 ? ' · OLED #' + (idx + 1) : ''}`;

      contentBox.appendChild(textSpan);
      contentBox.appendChild(subSpan);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'task-actions';

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'btn-action';
      plusBtn.textContent = '+1';
      plusBtn.addEventListener('click', () => this.incrementTask(task.id));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-action';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        this.editingId = (this.editingId === task.id) ? null : task.id;
        this.render();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-action btn-delete';
      delBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
      delBtn.textContent = 'Del';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTask(task.id);
      });

      actionsDiv.appendChild(plusBtn);
      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(delBtn);

      mainRow.appendChild(toggleBtn);
      mainRow.appendChild(contentBox);
      mainRow.appendChild(actionsDiv);
      li.appendChild(mainRow);

      // Progress Bar
      const track = document.createElement('div');
      track.className = 'task-progress-track';
      const fill = document.createElement('div');
      fill.className = 'task-progress-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      li.appendChild(track);

      // Inline Edit Form when active
      if (this.editingId === task.id) {
        const editRow = document.createElement('div');
        editRow.className = 'task-edit-row';

        const nameInp = document.createElement('input');
        nameInp.type = 'text';
        nameInp.className = 'studio-input';
        nameInp.value = task.text;
        nameInp.maxLength = 100;

        const curInp = document.createElement('input');
        curInp.type = 'number';
        curInp.className = 'studio-input';
        curInp.min = 0;
        curInp.max = 99;
        curInp.value = cVal;
        curInp.title = 'Current progress';

        const tarInp = document.createElement('input');
        tarInp.type = 'number';
        tarInp.className = 'studio-input';
        tarInp.min = 1;
        tarInp.max = 99;
        tarInp.value = tVal;
        tarInp.title = 'Target count';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn-pill btn-dark';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', () => {
          this.editTask(task.id, nameInp.value, curInp.value, tarInp.value);
        });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-pill';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.addEventListener('click', () => {
          this.editingId = null;
          this.render();
        });

        editRow.appendChild(nameInp);
        editRow.appendChild(curInp);
        editRow.appendChild(tarInp);
        editRow.appendChild(saveBtn);
        editRow.appendChild(cancelBtn);
        li.appendChild(editRow);
      }

      fragment.appendChild(li);
    });

    this.listEl.appendChild(fragment);
  }

  showError(message) {
    if (this.errorEl) this.errorEl.textContent = message;
    if (this.inputEl) this.inputEl.classList.add('input-error');
  }

  clearError() {
    if (this.errorEl) this.errorEl.textContent = '';
    if (this.inputEl) this.inputEl.classList.remove('input-error');
  }
}

window.TaskApp = TaskApp;

document.addEventListener('DOMContentLoaded', () => {
  window.purrPalTaskApp = new TaskApp();
});
