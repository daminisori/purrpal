/**
 * PurrPal Module 1: OLED Simulator Engine (128x64)
 * Handles framebuffer rasterization, 5x7 font, and 7 pixel-art cat expressions.
 */

class OledDisplay {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.width = 128;
    this.height = 64;

    this.themes = {
      white: { color: '#FFFFFF', glow: 'rgba(255, 255, 255, 0.45)' },
      iceblue: { color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.55)' },
      mint: { color: '#4ADE80', glow: 'rgba(74, 222, 128, 0.55)' },
      amber: { color: '#FBBF24', glow: 'rgba(251, 191, 36, 0.55)' }
    };
    this.currentTheme = 'white';

    this.view = 'cat'; // 'cat', 'dashboard', 'split'
    this.mood = 'happy'; // 'happy', 'curious', 'excited', 'cranky', 'sleepy', 'thirsty', 'celebrate'
    this.activeTaskIndex = 0;

    this.autoBlink = true;
    this.isBlinking = false;
    this.blinkTimer = 0;
    this.nextBlinkTime = 2500;

    this.tick = 0;
    this.tempMoodTimer = null;

    // Snapshot of active task data for OLED rendering
    this.activeTasks = [];
    this.completionStats = { completed: 0, total: 0, percent: 0 };

    this.initFont();
    this.initIcons();
    this.setupBusListeners();
    this.startLoop();
  }

  // --- Subscriptions to Central Event Bus ---
  setupBusListeners() {
    // React to Sensor events
    window.PurrBus.on('SENSOR_MOTION_DETECTED', () => {
      if (this.mood === 'sleepy') {
        this.triggerTemporaryMood('curious', 3500);
      }
    });

    window.PurrBus.on('SENSOR_IDLE_TIMEOUT', () => {
      this.setMood('sleepy');
    });

    window.PurrBus.on('SENSOR_SEDENTARY_ALERT', () => {
      this.setMood('cranky');
    });

    window.PurrBus.on('SENSOR_GESTURE', (gesture) => {
      this.handleGesture(gesture);
    });

    // React to Task Manager events
    window.PurrBus.on('TASKS_UPDATED', (data) => {
      this.activeTasks = data.tasks || [];
      this.completionStats = data.stats || { completed: 0, total: 0, percent: 0 };
      if (this.completionStats.total > 0 && this.completionStats.percent === 100) {
        this.setMood('celebrate');
      }
    });

    window.PurrBus.on('TASK_REMINDER_OVERDUE', () => {
      this.setMood('thirsty');
    });
  }

  handleGesture(gesture) {
    if (gesture === 'SWIPE_RIGHT') {
      if (this.activeTasks.length > 0) {
        this.activeTaskIndex = (this.activeTaskIndex + 1) % this.activeTasks.length;
        window.PurrBus.emit('UI_LOG', `[OLED] Switched to Task: ${this.activeTasks[this.activeTaskIndex].name}`);
      }
    } else if (gesture === 'SWIPE_LEFT') {
      if (this.activeTasks.length > 0) {
        this.activeTaskIndex = (this.activeTaskIndex - 1 + this.activeTasks.length) % this.activeTasks.length;
        window.PurrBus.emit('UI_LOG', `[OLED] Switched to Task: ${this.activeTasks[this.activeTaskIndex].name}`);
      }
    } else if (gesture === 'SWIPE_UP') {
      if (this.activeTasks.length > 0) {
        const cur = this.activeTasks[this.activeTaskIndex];
        window.PurrBus.emit('TASK_INCREMENT_REQUEST', cur.id);
        this.triggerTemporaryMood('excited', 2500);
      }
    } else if (gesture === 'SWIPE_DOWN') {
      this.toggleView();
    } else if (gesture === 'HOVER') {
      this.triggerTemporaryMood('excited', 3000);
      window.PurrBus.emit('UI_LOG', '[OLED] Cat petted via Hover! (*^ω^*)');
    }
  }

  setMood(moodName) {
    this.mood = moodName;
    window.PurrBus.emit('MOOD_CHANGED', moodName);
  }

  triggerTemporaryMood(moodName, duration = 3000) {
    const prev = this.mood;
    this.setMood(moodName);
    if (this.tempMoodTimer) clearTimeout(this.tempMoodTimer);
    this.tempMoodTimer = setTimeout(() => {
      this.setMood(prev);
    }, duration);
  }

  setView(viewName) {
    this.view = viewName;
    window.PurrBus.emit('VIEW_CHANGED', viewName);
  }

  toggleView() {
    const views = ['cat', 'dashboard', 'split'];
    const nextIdx = (views.indexOf(this.view) + 1) % views.length;
    this.setView(views[nextIdx]);
  }

  setTheme(themeKey) {
    if (this.themes[themeKey]) {
      this.currentTheme = themeKey;
    }
  }

  // --- Embedded 5x7 Font ---
  initFont() {
    this.font = {
      ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
      '!': [0x00, 0x00, 0x5F, 0x00, 0x00],
      '"': [0x00, 0x07, 0x00, 0x07, 0x00],
      '#': [0x14, 0x7F, 0x14, 0x7F, 0x14],
      '%': [0x23, 0x13, 0x08, 0x64, 0x62],
      '(': [0x00, 0x1C, 0x22, 0x41, 0x00],
      ')': [0x00, 0x41, 0x22, 0x1C, 0x00],
      '*': [0x14, 0x08, 0x3E, 0x08, 0x14],
      '+': [0x08, 0x08, 0x3E, 0x08, 0x08],
      '-': [0x08, 0x08, 0x08, 0x08, 0x08],
      '.': [0x00, 0x60, 0x60, 0x00, 0x00],
      '/': [0x20, 0x10, 0x08, 0x04, 0x02],
      '0': [0x3E, 0x51, 0x49, 0x45, 0x3E],
      '1': [0x00, 0x42, 0x7F, 0x40, 0x00],
      '2': [0x42, 0x61, 0x51, 0x49, 0x46],
      '3': [0x21, 0x41, 0x45, 0x4B, 0x31],
      '4': [0x18, 0x14, 0x12, 0x7F, 0x10],
      '5': [0x27, 0x45, 0x45, 0x45, 0x39],
      '6': [0x3C, 0x4A, 0x49, 0x49, 0x30],
      '7': [0x01, 0x71, 0x09, 0x05, 0x03],
      '8': [0x36, 0x49, 0x49, 0x49, 0x36],
      '9': [0x06, 0x49, 0x49, 0x29, 0x1E],
      ':': [0x00, 0x36, 0x36, 0x00, 0x00],
      '<': [0x08, 0x14, 0x22, 0x41, 0x00],
      '=': [0x14, 0x14, 0x14, 0x14, 0x14],
      '>': [0x00, 0x41, 0x22, 0x14, 0x08],
      '?': [0x02, 0x01, 0x51, 0x09, 0x06],
      'A': [0x7E, 0x11, 0x11, 0x11, 0x7E],
      'B': [0x7F, 0x49, 0x49, 0x49, 0x36],
      'C': [0x3E, 0x41, 0x41, 0x41, 0x22],
      'D': [0x7F, 0x41, 0x41, 0x22, 0x1C],
      'E': [0x7F, 0x49, 0x49, 0x49, 0x41],
      'F': [0x7F, 0x09, 0x09, 0x09, 0x01],
      'G': [0x3E, 0x41, 0x49, 0x49, 0x7A],
      'H': [0x7F, 0x08, 0x08, 0x08, 0x7F],
      'I': [0x00, 0x41, 0x7F, 0x41, 0x00],
      'J': [0x20, 0x40, 0x41, 0x3F, 0x01],
      'K': [0x7F, 0x08, 0x14, 0x22, 0x41],
      'L': [0x7F, 0x40, 0x40, 0x40, 0x40],
      'M': [0x7F, 0x02, 0x0C, 0x02, 0x7F],
      'N': [0x7F, 0x04, 0x08, 0x10, 0x7F],
      'O': [0x3E, 0x41, 0x41, 0x41, 0x3E],
      'P': [0x7F, 0x09, 0x09, 0x09, 0x06],
      'Q': [0x3E, 0x41, 0x51, 0x21, 0x5E],
      'R': [0x7F, 0x09, 0x19, 0x29, 0x46],
      'S': [0x46, 0x49, 0x49, 0x49, 0x31],
      'T': [0x01, 0x01, 0x7F, 0x01, 0x01],
      'U': [0x3F, 0x40, 0x40, 0x40, 0x3F],
      'V': [0x1F, 0x20, 0x40, 0x20, 0x1F],
      'W': [0x7F, 0x20, 0x18, 0x20, 0x7F],
      'X': [0x63, 0x14, 0x08, 0x14, 0x63],
      'Y': [0x07, 0x08, 0x70, 0x08, 0x07],
      'Z': [0x61, 0x51, 0x49, 0x45, 0x43],
      '[': [0x00, 0x7F, 0x41, 0x41, 0x00],
      ']': [0x00, 0x41, 0x41, 0x7F, 0x00]
    };
  }

  initIcons() {
    this.icons = {
      paw: [
        [0, 1, 0, 0, 1, 0],
        [1, 1, 0, 0, 1, 1],
        [0, 0, 1, 1, 0, 0],
        [0, 1, 1, 1, 1, 0],
        [0, 0, 1, 1, 0, 0]
      ],
      heart: [
        [0, 1, 1, 0, 1, 1, 0],
        [1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 0],
        [0, 0, 1, 1, 1, 0, 0],
        [0, 0, 0, 1, 0, 0, 0]
      ],
      sparkle: [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0],
        [0, 0, 1, 0, 0]
      ],
      drop: [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0]
      ]
    };
  }

  // --- Drawing Primitives ---
  clear() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  setPixel(x, y) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.ctx.fillStyle = this.themes[this.currentTheme].color;
      this.ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    }
  }

  drawHLine(x, y, len) {
    for (let i = 0; i < len; i++) this.setPixel(x + i, y);
  }

  drawVLine(x, y, len) {
    for (let i = 0; i < len; i++) this.setPixel(x, y + i);
  }

  drawRect(x, y, w, h, fill = false) {
    if (fill) {
      this.ctx.fillStyle = this.themes[this.currentTheme].color;
      this.ctx.fillRect(x, y, w, h);
    } else {
      this.drawHLine(x, y, w);
      this.drawHLine(x, y + h - 1, w);
      this.drawVLine(x, y, h);
      this.drawVLine(x + w - 1, y, h);
    }
  }

  drawBitmap(startX, startY, grid) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 1) this.setPixel(startX + c, startY + r);
      }
    }
  }

  drawChar(startX, startY, ch) {
    const upper = ch.toUpperCase();
    const glyph = this.font[upper] || this.font['?'];
    for (let c = 0; c < 5; c++) {
      const colBits = glyph[c];
      for (let r = 0; r < 7; r++) {
        if ((colBits >> r) & 1) this.setPixel(startX + c, startY + r);
      }
    }
  }

  drawText(startX, startY, text) {
    let curX = startX;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\n') {
        startY += 9;
        curX = startX;
      } else {
        this.drawChar(curX, startY, ch);
        curX += 6;
      }
    }
  }

  drawProgressBar(x, y, w, h, current, max) {
    this.drawRect(x, y, w, h, false);
    const innerW = w - 4;
    const innerH = h - 4;
    const safeMax = max > 0 ? max : 1;
    const fillW = Math.min(innerW, Math.round((current / safeMax) * innerW));
    if (fillW > 0) {
      this.ctx.fillStyle = this.themes[this.currentTheme].color;
      this.ctx.fillRect(x + 2, y + 2, fillW, innerH);
    }
  }

  // --- Cat Sprites ---
  drawLoafCat(baseX, baseY, eyesType = 'curved', breathing = false) {
    const yOff = breathing ? Math.sin(this.tick * 0.08) * 1 : 0;
    const y = baseY + Math.round(yOff);

    // Left Ear
    this.setPixel(baseX + 11, y - 8);
    this.drawHLine(baseX + 10, y - 7, 3);
    this.drawHLine(baseX + 9, y - 6, 5);
    this.drawHLine(baseX + 8, y - 5, 7);

    // Right Ear
    this.setPixel(baseX + 27, y - 8);
    this.drawHLine(baseX + 26, y - 7, 3);
    this.drawHLine(baseX + 25, y - 6, 5);
    this.drawHLine(baseX + 24, y - 5, 7);

    // Head Top & Outline
    this.drawHLine(baseX + 14, y - 4, 11);
    this.drawHLine(baseX + 6, y - 4, 3);
    this.drawHLine(baseX + 30, y - 4, 3);
    this.drawVLine(baseX + 5, y - 3, 11);
    this.drawVLine(baseX + 33, y - 3, 11);

    // Eyes
    if (this.isBlinking && this.autoBlink) {
      this.drawHLine(baseX + 9, y + 1, 5);
      this.drawHLine(baseX + 25, y + 1, 5);
    } else if (eyesType === 'curved') {
      this.drawHLine(baseX + 10, y, 4);
      this.setPixel(baseX + 9, y + 1);
      this.setPixel(baseX + 14, y + 1);
      this.drawHLine(baseX + 25, y, 4);
      this.setPixel(baseX + 24, y + 1);
      this.setPixel(baseX + 29, y + 1);
    } else if (eyesType === 'flat') {
      this.drawHLine(baseX + 9, y + 1, 6);
      this.drawHLine(baseX + 24, y + 1, 6);
    }

    // Nose & mouth
    this.setPixel(baseX + 19, y + 2);
    this.setPixel(baseX + 18, y + 4);
    this.setPixel(baseX + 20, y + 4);

    // Whiskers
    this.drawHLine(baseX, y + 2, 4);
    this.drawHLine(baseX + 1, y + 5, 3);
    this.drawHLine(baseX + 34, y + 2, 4);
    this.drawHLine(baseX + 34, y + 5, 3);

    // Body & tucked paws
    this.drawHLine(baseX + 8, y + 8, 22);
    this.drawHLine(baseX + 30, y + 4, 25);
    this.drawVLine(baseX + 55, y + 4, 5);
    this.drawHLine(baseX + 12, y + 9, 44);
    this.drawHLine(baseX + 14, y + 6, 4);
    this.drawHLine(baseX + 21, y + 6, 4);

    // Tail
    this.drawHLine(baseX + 53, y + 7, 7);
    this.drawVLine(baseX + 60, y + 5, 3);
  }

  drawUprightCat(baseX, baseY, expr = 'curious') {
    const x = baseX;
    const y = baseY;

    // Ears
    this.setPixel(x + 5, y - 10);
    this.drawHLine(x + 4, y - 9, 3);
    this.drawHLine(x + 3, y - 8, 5);
    this.drawHLine(x + 2, y - 7, 7);

    this.setPixel(x + 23, y - 10);
    this.drawHLine(x + 22, y - 9, 3);
    this.drawHLine(x + 21, y - 8, 5);
    this.drawHLine(x + 20, y - 7, 7);

    // Head
    this.drawHLine(x + 9, y - 6, 11);
    this.drawVLine(x, y - 5, 12);
    this.drawVLine(x + 28, y - 5, 12);
    this.drawHLine(x + 5, y + 7, 19);

    // Whiskers
    this.drawHLine(x - 4, y + 1, 4);
    this.drawHLine(x - 3, y + 4, 3);
    this.drawHLine(x + 29, y + 1, 4);
    this.drawHLine(x + 29, y + 4, 3);
    this.setPixel(x + 14, y + 1);

    // Body & Paws
    this.drawVLine(x + 4, y + 8, 12);
    this.drawVLine(x + 24, y + 8, 12);
    this.drawHLine(x + 4, y + 20, 21);
    this.drawVLine(x + 11, y + 11, 9);
    this.drawVLine(x + 17, y + 11, 9);
    this.drawHLine(x + 9, y + 19, 4);
    this.drawHLine(x + 16, y + 19, 4);

    // Tail
    if (expr === 'excited') {
      const swing = Math.sin(this.tick * 0.2) * 2;
      this.drawVLine(x + 26 + Math.round(swing), y + 9, 9);
      this.drawHLine(x + 26 + Math.round(swing), y + 8, 4);
    } else {
      this.drawHLine(x + 25, y + 18, 5);
      this.drawVLine(x + 30, y + 12, 7);
    }

    // Expressions
    if (expr === 'curious') {
      if (this.isBlinking && this.autoBlink) {
        this.drawHLine(x + 5, y - 1, 6);
        this.drawHLine(x + 18, y - 1, 6);
      } else {
        this.drawRect(x + 5, y - 3, 6, 6, false);
        this.setPixel(x + 7, y - 2);
        this.setPixel(x + 8, y - 1);
        this.setPixel(x + 8, y);
        this.drawRect(x + 18, y - 3, 6, 6, false);
        this.setPixel(x + 20, y - 2);
        this.setPixel(x + 21, y - 1);
        this.setPixel(x + 21, y);
      }
      this.setPixel(x + 13, y + 3);
      this.setPixel(x + 15, y + 3);
    } else if (expr === 'excited') {
      this.setPixel(x + 6, y - 3); this.setPixel(x + 7, y - 2); this.setPixel(x + 8, y - 1); this.setPixel(x + 7, y); this.setPixel(x + 6, y + 1);
      this.setPixel(x + 22, y - 3); this.setPixel(x + 21, y - 2); this.setPixel(x + 20, y - 1); this.setPixel(x + 21, y); this.setPixel(x + 22, y + 1);
      this.drawHLine(x + 12, y + 3, 5);
      this.drawHLine(x + 13, y + 4, 3);
    } else if (expr === 'cranky') {
      this.setPixel(x + 6, y - 3); this.setPixel(x + 7, y - 2); this.drawHLine(x + 8, y - 1, 3); this.drawHLine(x + 7, y, 4);
      this.setPixel(x + 22, y - 3); this.setPixel(x + 21, y - 2); this.drawHLine(x + 18, y - 1, 3); this.drawHLine(x + 18, y, 4);
      this.drawHLine(x + 12, y + 4, 5);
    } else if (expr === 'thirsty') {
      this.drawHLine(x + 6, y - 2, 5); this.drawHLine(x + 5, y - 1, 3); this.setPixel(x + 9, y);
      this.drawHLine(x + 18, y - 2, 5); this.drawHLine(x + 21, y - 1, 3); this.setPixel(x + 19, y);
      this.setPixel(x + 13, y + 4); this.setPixel(x + 14, y + 3); this.setPixel(x + 15, y + 4);
    }
  }

  drawCelebratingCat(baseX, baseY) {
    const x = baseX;
    const y = baseY + Math.round(Math.sin(this.tick * 0.15) * 1.5);

    this.setPixel(x + 5, y - 10); this.drawHLine(x + 4, y - 9, 3); this.drawHLine(x + 3, y - 8, 5); this.drawHLine(x + 2, y - 7, 7);
    this.setPixel(x + 23, y - 10); this.drawHLine(x + 22, y - 9, 3); this.drawHLine(x + 21, y - 8, 5); this.drawHLine(x + 20, y - 7, 7);
    this.drawHLine(x + 9, y - 6, 11);
    this.drawVLine(x, y - 5, 11); this.drawVLine(x + 28, y - 5, 11); this.drawHLine(x + 4, y + 6, 21);

    this.drawHLine(x + 6, y - 2, 4); this.setPixel(x + 5, y - 1); this.setPixel(x + 10, y - 1);
    this.drawHLine(x + 19, y - 2, 4); this.setPixel(x + 18, y - 1); this.setPixel(x + 23, y - 1);
    this.setPixel(x + 14, y + 1); this.drawHLine(x + 12, y + 3, 5); this.drawHLine(x + 13, y + 4, 3);

    this.drawVLine(x + 6, y + 7, 14); this.drawVLine(x + 22, y + 7, 14); this.drawHLine(x + 6, y + 21, 17);
    this.drawHLine(x - 5, y - 2, 4); this.drawVLine(x - 2, y - 2, 9); this.drawHLine(x - 6, y - 3, 4);
    this.drawHLine(x + 29, y - 2, 4); this.drawVLine(x + 30, y - 2, 9); this.drawHLine(x + 30, y - 3, 4);
  }

  // --- Views ---
  renderCatView() {
    this.drawBitmap(6, 4, this.icons.paw);
    this.drawText(20, 3, 'PURRPAL');
    this.drawBitmap(114, 4, this.icons.paw);
    this.drawHLine(0, 12, this.width);

    switch (this.mood) {
      case 'happy':
        this.drawLoafCat(32, 38, 'curved', true);
        this.drawBitmap(16, 18, this.icons.sparkle);
        this.drawText(86, 26, 'Z');
        this.drawText(76, 32, 'z');
        this.drawText(30, 54, 'CALM & COZY');
        break;
      case 'curious':
        this.drawUprightCat(48, 30, 'curious');
        this.drawBitmap(18, 20, this.icons.sparkle);
        this.drawText(86, 20, '!?');
        this.drawText(46, 54, 'HMMM?');
        break;
      case 'excited':
        this.drawUprightCat(48, 28, 'excited');
        this.drawHLine(58, 14, 3);
        this.setPixel(53, 16); this.setPixel(65, 16); this.setPixel(48, 18); this.setPixel(70, 18);
        this.drawBitmap(20, 24, this.icons.sparkle);
        this.drawBitmap(92, 24, this.icons.sparkle);
        this.drawText(50, 54, 'YAY!');
        break;
      case 'cranky':
        this.drawUprightCat(48, 30, 'cranky');
        this.drawHLine(88, 20, 7); this.drawHLine(88, 23, 7);
        this.drawVLine(90, 18, 7); this.drawVLine(93, 18, 7);
        this.drawText(48, 54, 'HMPH!');
        break;
      case 'sleepy':
        this.drawLoafCat(32, 38, 'flat', true);
        this.drawBitmap(16, 20, this.icons.sparkle);
        const zOff = Math.floor((this.tick * 0.1) % 6);
        this.drawText(74, 32 - zOff, 'z');
        this.drawText(84, 25 - zOff, 'Z');
        this.drawText(95, 17 - zOff, 'Z');
        this.drawText(24, 54, 'TIME TO REST...');
        break;
      case 'thirsty':
        this.drawUprightCat(42, 30, 'thirsty');
        this.drawBitmap(88, 18, this.icons.drop);
        this.drawRect(86, 36, 10, 13, false);
        this.drawHLine(88, 43, 6); this.drawHLine(88, 44, 6); this.drawHLine(88, 45, 6); this.drawHLine(88, 46, 6);
        this.drawText(28, 54, 'DRINK WATER!');
        break;
      case 'celebrate':
        this.drawCelebratingCat(48, 30);
        this.drawBitmap(92, 18, this.icons.heart);
        this.drawBitmap(18, 22, this.icons.sparkle);
        this.drawText(32, 54, 'YOU DID IT!');
        break;
    }
  }

  renderDashboardView() {
    this.drawText(4, 3, 'PURRPAL HABITS');
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    this.drawText(94, 3, timeStr);
    this.drawHLine(0, 12, this.width);

    if (this.activeTasks.length === 0) {
      this.drawText(16, 28, 'NO TASKS YET');
      this.drawText(10, 40, 'ADD IN TASK MANAGER');
    } else {
      // Show up to 3 top habits/tasks
      const displayList = this.activeTasks.slice(0, 3);
      let curY = 16;
      displayList.forEach((t) => {
        const shortName = t.name.length > 8 ? t.name.substring(0, 8) : t.name;
        this.drawText(4, curY, shortName);
        this.drawProgressBar(58, curY, 40, 7, t.completedCount || (t.completed ? 1 : 0), t.target || 1);
        this.drawText(102, curY, `${t.completedCount || (t.completed ? 1 : 0)}/${t.target || 1}`);
        curY += 11;
      });
    }

    this.drawHLine(0, 50, this.width);
    this.drawText(4, 54, `DONE: ${this.completionStats.completed}/${this.completionStats.total} (${this.completionStats.percent}%)`);
    this.drawText(94, 54, 'ACTIVE');
  }

  renderSplitView() {
    this.drawVLine(60, 0, this.height);

    // Left Cat Mini
    this.drawBitmap(4, 4, this.icons.paw);
    this.drawText(18, 4, 'CAT');
    this.drawHLine(0, 13, 60);

    switch (this.mood) {
      case 'happy':
      case 'sleepy':
        this.drawLoafCat(2, 34, this.mood === 'happy' ? 'curved' : 'flat', true);
        this.drawText(6, 52, this.mood.toUpperCase());
        break;
      case 'celebrate':
        this.drawCelebratingCat(16, 26);
        this.drawText(4, 52, 'WINNER!');
        break;
      default:
        this.drawUprightCat(16, 26, this.mood);
        this.drawText(4, 52, this.mood.toUpperCase());
        break;
    }

    // Right Habits Mini
    this.drawText(64, 4, 'TASKS');
    this.drawHLine(61, 13, 67);

    if (this.activeTasks.length > 0) {
      const t = this.activeTasks[this.activeTaskIndex % this.activeTasks.length];
      const short = t.name.length > 9 ? t.name.substring(0, 9) : t.name;
      this.drawText(64, 18, short);
      this.drawProgressBar(64, 28, 56, 7, t.completedCount || (t.completed ? 1 : 0), t.target || 1);
      this.drawText(64, 38, `CNT: ${t.completedCount || (t.completed ? 1 : 0)}/${t.target || 1}`);
    } else {
      this.drawText(64, 25, 'NO TASKS');
    }

    this.drawHLine(61, 50, 67);
    this.drawText(64, 54, `TOT: ${this.completionStats.percent}%`);
  }

  render() {
    this.clear();
    if (this.view === 'cat') this.renderCatView();
    else if (this.view === 'dashboard') this.renderDashboardView();
    else if (this.view === 'split') this.renderSplitView();
    this.tick++;
  }

  startLoop() {
    const loop = () => {
      if (this.autoBlink) {
        this.blinkTimer += 16;
        if (!this.isBlinking && this.blinkTimer > this.nextBlinkTime) {
          this.isBlinking = true;
          this.blinkTimer = 0;
        } else if (this.isBlinking && this.blinkTimer > 180) {
          this.isBlinking = false;
          this.blinkTimer = 0;
          this.nextBlinkTime = 2000 + Math.random() * 3000;
        }
      }
      this.render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

window.OledDisplay = OledDisplay;
