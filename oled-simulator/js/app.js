/**
 * PurrPal Main Application Coordinator
 * Binds UI components, connects the three modules, and drives user interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Independent Modules
  const oled = new window.OledDisplay('oledCanvas');
  const taskManager = new window.TaskManager();
  const sensorSimulator = new window.MotionSensorSimulator();

  // 2. Serial Monitor Log Handling
  const serialLog = document.getElementById('serialLog');
  function appendLog(message) {
    const line = document.createElement('div');
    line.className = 'log-line';
    const time = new Date().toLocaleTimeString();
    line.textContent = `[${time}] ${message}`;
    serialLog.prepend(line);
    while (serialLog.children.length > 60) {
      serialLog.removeChild(serialLog.lastChild);
    }
  }

  window.PurrBus.on('UI_LOG', (msg) => appendLog(msg));

  // Clear serial button
  document.getElementById('btnClearLog').addEventListener('click', () => {
    serialLog.innerHTML = '<div class="log-line">[SYS] Serial monitor log buffer cleared.</div>';
  });

  // 3. Sensor UI Synchronization
  const pirStatusBadge = document.getElementById('pirStatusBadge');
  const sittingTimeLabel = document.getElementById('sittingTimeLabel');
  const idleTimeLabel = document.getElementById('idleTimeLabel');

  window.PurrBus.on('SENSOR_TELEMETRY', (data) => {
    if (data.pirState === 'DETECTED') {
      pirStatusBadge.textContent = 'MOTION PRESENT';
      pirStatusBadge.className = 'badge badge-green';
    } else {
      pirStatusBadge.textContent = 'IDLE (AWAY)';
      pirStatusBadge.className = 'badge badge-gray';
    }

    // Format MM:SS
    const sitM = Math.floor(data.sittingSeconds / 60);
    const sitS = data.sittingSeconds % 60;
    sittingTimeLabel.textContent = `${String(sitM).padStart(2, '0')}:${String(sitS).padStart(2, '0')}`;

    const idleM = Math.floor(data.idleSeconds / 60);
    const idleS = data.idleSeconds % 60;
    idleTimeLabel.textContent = `${String(idleM).padStart(2, '0')}:${String(idleS).padStart(2, '0')}`;
  });

  // Sensor Control Buttons
  document.getElementById('btnPirArrive').addEventListener('click', () => sensorSimulator.triggerPersonArrived());
  document.getElementById('btnPirLeave').addEventListener('click', () => sensorSimulator.triggerPersonLeft());
  document.getElementById('btnSimulateSedentary').addEventListener('click', () => sensorSimulator.fastForwardSitting50m());
  document.getElementById('btnSimulateSleep').addEventListener('click', () => sensorSimulator.fastForwardIdle10m());

  // Virtual Gesture D-Pad Buttons
  document.getElementById('btnGestureUp').addEventListener('click', () => sensorSimulator.sendGesture('SWIPE_UP'));
  document.getElementById('btnGestureDown').addEventListener('click', () => sensorSimulator.sendGesture('SWIPE_DOWN'));
  document.getElementById('btnGestureLeft').addEventListener('click', () => sensorSimulator.sendGesture('SWIPE_LEFT'));
  document.getElementById('btnGestureRight').addEventListener('click', () => sensorSimulator.sendGesture('SWIPE_RIGHT'));
  document.getElementById('btnGestureHover').addEventListener('click', () => sensorSimulator.sendGesture('HOVER'));

  // 4. OLED Display Controls
  document.getElementById('btnViewCat').addEventListener('click', () => oled.setView('cat'));
  document.getElementById('btnViewDashboard').addEventListener('click', () => oled.setView('dashboard'));
  document.getElementById('btnViewSplit').addEventListener('click', () => oled.setView('split'));

  window.PurrBus.on('VIEW_CHANGED', (viewName) => {
    document.getElementById('btnViewCat').classList.toggle('active', viewName === 'cat');
    document.getElementById('btnViewDashboard').classList.toggle('active', viewName === 'dashboard');
    document.getElementById('btnViewSplit').classList.toggle('active', viewName === 'split');
    document.getElementById('currentViewBadge').textContent = viewName.toUpperCase() + ' MODE';
  });

  // Mood buttons
  document.querySelectorAll('.btn-mood').forEach(btn => {
    btn.addEventListener('click', () => {
      oled.setMood(btn.dataset.mood);
      window.PurrBus.emit('UI_LOG', `[MANUAL] Forced OLED Mood: ${btn.dataset.mood.toUpperCase()}`);
    });
  });

  window.PurrBus.on('MOOD_CHANGED', (moodName) => {
    document.querySelectorAll('.btn-mood').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mood === moodName);
    });
    document.getElementById('activeMoodBadge').textContent = moodName.toUpperCase();
  });

  // Theme & Grid Controls
  const oledBezel = document.querySelector('.oled-bezel');
  document.getElementById('colorTheme').addEventListener('change', (e) => {
    const key = e.target.value;
    oled.setTheme(key);
    document.documentElement.style.setProperty('--pixel-color', oled.themes[key].color);
    document.documentElement.style.setProperty('--pixel-glow', oled.themes[key].glow);
    window.PurrBus.emit('UI_LOG', `[OLED] Color theme: ${e.target.options[e.target.selectedIndex].text}`);
  });

  document.getElementById('pixelGridToggle').addEventListener('change', (e) => {
    oledBezel.classList.toggle('pixel-grid', e.target.checked);
  });

  document.getElementById('glowToggle').addEventListener('change', (e) => {
    oledBezel.classList.toggle('glow-active', e.target.checked);
  });
  oledBezel.classList.add('glow-active');

  document.getElementById('autoBlinkToggle').addEventListener('change', (e) => {
    oled.autoBlink = e.target.checked;
  });

  // 5. Task Manager UI Synchronization
  const taskListEl = document.getElementById('taskList');
  const taskProgressText = document.getElementById('taskProgressText');
  const taskProgressBar = document.getElementById('taskProgressBar');

  window.PurrBus.on('TASKS_UPDATED', ({ tasks, stats }) => {
    renderTaskList(tasks);
    taskProgressText.textContent = `${stats.completed}/${stats.total} (${stats.percent}%)`;
    taskProgressBar.style.width = `${stats.percent}%`;
  });

  function renderTaskList(tasks) {
    taskListEl.innerHTML = '';
    if (tasks.length === 0) {
      taskListEl.innerHTML = '<div class="empty-tasks">No tasks added yet. Add one above!</div>';
      return;
    }

    tasks.forEach(t => {
      const item = document.createElement('div');
      item.className = `task-item priority-${t.priority} ${t.completed ? 'is-completed' : ''}`;
      
      const priorityClass = t.priority === 'high' ? 'badge-red' : t.priority === 'medium' ? 'badge-amber' : 'badge-gray';

      item.innerHTML = `
        <div class="task-checkbox ${t.completed ? 'checked' : ''}" data-id="${t.id}">
          ${t.completed ? '✓' : ''}
        </div>
        <div class="task-details">
          <div class="task-title-row">
            <span class="task-name">${escapeHtml(t.name)}</span>
            <span class="badge ${priorityClass}">${t.priority.toUpperCase()}</span>
          </div>
          <div class="task-meta-row">
            <span class="task-meta">Due: ${t.dueDate || 'Today'} ${t.dueTime || ''}</span>
            <span class="task-count">Progress: ${t.completedCount || 0}/${t.target || 1}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn-icon btn-inc" data-id="${t.id}" title="+1 Progress">+</button>
          <button class="btn-icon btn-del" data-id="${t.id}" title="Delete Task">×</button>
        </div>
      `;

      // Checkbox click
      item.querySelector('.task-checkbox').addEventListener('click', () => {
        taskManager.toggleComplete(t.id);
      });

      // Quick +1 click
      item.querySelector('.btn-inc').addEventListener('click', (e) => {
        e.stopPropagation();
        taskManager.incrementTask(t.id);
        oled.triggerTemporaryMood('excited', 2000);
      });

      // Delete click
      item.querySelector('.btn-del').addEventListener('click', (e) => {
        e.stopPropagation();
        taskManager.deleteTask(t.id);
      });

      taskListEl.appendChild(item);
    });
  }

  // Add Task Form submission
  const formAddTask = document.getElementById('formAddTask');
  formAddTask.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inputTaskName').value.trim();
    const priority = document.getElementById('selectPriority').value;
    const target = parseInt(document.getElementById('inputTarget').value, 10) || 1;
    const dueTime = document.getElementById('inputDueTime').value || '18:00';

    if (name) {
      taskManager.addTask(name, priority, target, '', dueTime);
      formAddTask.reset();
      document.getElementById('inputTarget').value = '1';
    }
  });

  // Reset all tasks
  document.getElementById('btnResetAllTasks').addEventListener('click', () => {
    taskManager.resetAllToday();
    sensorSimulator.resetTimers();
    oled.setMood('happy');
  });

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
  }

  // Initial announcement
  window.PurrBus.emit('UI_LOG', '[BOOT] PurrPal Tri-Module Prototype Ready.');
  window.PurrBus.emit('UI_LOG', '[BUS] Sensors, OLED, and Task Manager connected via EventBus.');
});
