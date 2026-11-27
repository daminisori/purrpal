/**
 * PurrPal 0.96" SSD1306 (128x64) OLED Simulator
 * Pixel-Art & Graphics Engine in Vanilla JavaScript
 * COMET Ideathon 1.0 — Damini Sori
 */

(function () {
  'use strict';

  // --- Canvas & Context ---
  const canvas = document.getElementById('oledCanvas');
  const ctx = canvas.getContext('2d');

  // Exact logical resolution
  const SCREEN_WIDTH = 128;
  const SCREEN_HEIGHT = 64;

  // --- Color Themes ---
  const THEMES = {
    white: { color: '#FFFFFF', glow: 'rgba(255, 255, 255, 0.45)' },
    iceblue: { color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.55)' },
    mint: { color: '#4ADE80', glow: 'rgba(74, 222, 128, 0.55)' },
    amber: { color: '#FBBF24', glow: 'rgba(251, 191, 36, 0.55)' }
  };
  let currentTheme = 'white';

  // --- Application State ---
  const state = {
    view: 'cat', // 'cat', 'dashboard', 'split'
    mood: 'happy', // 'happy', 'curious', 'excited', 'cranky', 'sleepy', 'thirsty', 'celebrate'
    autoBlink: true,
    isBlinking: false,
    blinkTimer: 0,
    nextBlinkTime: 2500, // ms between blinks
    
    // Habits
    habits: {
      water: { name: 'WATER', current: 3, target: 8, icon: 'drop' },
      eyeRest: { name: 'EYE REST', current: 2, target: 6, icon: 'eye' },
      posture: { name: 'POSTURE', current: 1, target: 4, icon: 'person' }
    },

    // Clock
    time: { h: 14, m: 20 },

    // Animation frame counters
    tick: 0,
    tempMoodTimer: null
  };

  // --- Embedded 5x7 Micro-Pixel Font ---
  // Bitmaps for ASCII characters 32-90 and special symbols
  const FONT_5X7 = {
    ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
    '!': [0x00, 0x00, 0x5F, 0x00, 0x00],
    '"': [0x00, 0x07, 0x00, 0x07, 0x00],
    '#': [0x14, 0x7F, 0x14, 0x7F, 0x14],
    '%': [0x23, 0x13, 0x08, 0x64, 0x62],
    '\'': [0x00, 0x05, 0x03, 0x00, 0x00],
    '(': [0x00, 0x1C, 0x22, 0x41, 0x00],
    ')': [0x00, 0x41, 0x22, 0x1C, 0x00],
    '*': [0x14, 0x08, 0x3E, 0x08, 0x14],
    '+': [0x08, 0x08, 0x3E, 0x08, 0x08],
    ',': [0x00, 0x50, 0x30, 0x00, 0x00],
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
    ';': [0x00, 0x56, 0x36, 0x00, 0x00],
    '<': [0x08, 0x14, 0x22, 0x41, 0x00],
    '=': [0x14, 0x14, 0x14, 0x14, 0x14],
    '>': [0x00, 0x41, 0x22, 0x14, 0x08],
    '?': [0x02, 0x01, 0x51, 0x09, 0x06],
    '@': [0x32, 0x49, 0x79, 0x41, 0x3E],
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
    '\\': [0x02, 0x04, 0x08, 0x10, 0x20],
    ']': [0x00, 0x41, 0x41, 0x7F, 0x00],
    '^': [0x04, 0x02, 0x01, 0x02, 0x04],
    '_': [0x40, 0x40, 0x40, 0x40, 0x40],
    '`': [0x00, 0x01, 0x02, 0x04, 0x00],
    // Lowercase mapped directly to uppercase for crisp 5x7 rendering
    'a': [0x7E, 0x11, 0x11, 0x11, 0x7E],
    'b': [0x7F, 0x49, 0x49, 0x49, 0x36],
    'c': [0x3E, 0x41, 0x41, 0x41, 0x22],
    'd': [0x7F, 0x41, 0x41, 0x22, 0x1C],
    'e': [0x7F, 0x49, 0x49, 0x49, 0x41],
    'f': [0x7F, 0x09, 0x09, 0x09, 0x01],
    'g': [0x3E, 0x41, 0x49, 0x49, 0x7A],
    'h': [0x7F, 0x08, 0x08, 0x08, 0x7F],
    'i': [0x00, 0x41, 0x7F, 0x41, 0x00],
    'j': [0x20, 0x40, 0x41, 0x3F, 0x01],
    'k': [0x7F, 0x08, 0x14, 0x22, 0x41],
    'l': [0x7F, 0x40, 0x40, 0x40, 0x40],
    'm': [0x7F, 0x02, 0x0C, 0x02, 0x7F],
    'n': [0x7F, 0x04, 0x08, 0x10, 0x7F],
    'o': [0x3E, 0x41, 0x41, 0x41, 0x3E],
    'p': [0x7F, 0x09, 0x09, 0x09, 0x06],
    'q': [0x3E, 0x41, 0x51, 0x21, 0x5E],
    'r': [0x7F, 0x09, 0x19, 0x29, 0x46],
    's': [0x46, 0x49, 0x49, 0x49, 0x31],
    't': [0x01, 0x01, 0x7F, 0x01, 0x01],
    'u': [0x3F, 0x40, 0x40, 0x40, 0x3F],
    'v': [0x1F, 0x20, 0x40, 0x20, 0x1F],
    'w': [0x7F, 0x20, 0x18, 0x20, 0x7F],
    'x': [0x63, 0x14, 0x08, 0x14, 0x63],
    'y': [0x07, 0x08, 0x70, 0x08, 0x07],
    'z': [0x61, 0x51, 0x49, 0x45, 0x43]
  };

  // Special Icons (5x5 or 7x7)
  const ICONS = {
    heart: [
      [0, 1, 1, 0, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0]
    ],
    paw: [
      [0, 1, 0, 0, 1, 0],
      [1, 1, 0, 0, 1, 1],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0]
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

  // =========================================================================
  // Core Drawing Primitives (1-to-1 Logical Pixel Grid)
  // =========================================================================

  function clearScreen() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  }

  function setPixel(x, y) {
    if (x >= 0 && x < SCREEN_WIDTH && y >= 0 && y < SCREEN_HEIGHT) {
      ctx.fillStyle = THEMES[currentTheme].color;
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    }
  }

  function clearPixel(x, y) {
    if (x >= 0 && x < SCREEN_WIDTH && y >= 0 && y < SCREEN_HEIGHT) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    }
  }

  function drawHLine(x, y, len) {
    for (let i = 0; i < len; i++) setPixel(x + i, y);
  }

  function drawVLine(x, y, len) {
    for (let i = 0; i < len; i++) setPixel(x, y + i);
  }

  function drawRect(x, y, w, h, fill = false) {
    if (fill) {
      ctx.fillStyle = THEMES[currentTheme].color;
      ctx.fillRect(x, y, w, h);
    } else {
      drawHLine(x, y, w);
      drawHLine(x, y + h - 1, w);
      drawVLine(x, y, h);
      drawVLine(x + w - 1, y, h);
    }
  }

  function drawBitmapGrid(startX, startY, grid) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 1) {
          setPixel(startX + c, startY + r);
        }
      }
    }
  }

  function drawChar(startX, startY, ch) {
    const glyph = FONT_5X7[ch] || FONT_5X7['?'];
    for (let c = 0; c < 5; c++) {
      const colBits = glyph[c];
      for (let r = 0; r < 7; r++) {
        if ((colBits >> r) & 1) {
          setPixel(startX + c, startY + r);
        }
      }
    }
  }

  function drawText(startX, startY, text) {
    let curX = startX;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\n') {
        startY += 9;
        curX = startX;
      } else {
        drawChar(curX, startY, ch);
        curX += 6; // 5 px width + 1 px kerning
      }
    }
  }

  function drawProgressBar(x, y, w, h, current, max) {
    drawRect(x, y, w, h, false);
    const innerW = w - 4;
    const innerH = h - 4;
    const fillW = Math.min(innerW, Math.round((current / max) * innerW));
    if (fillW > 0) {
      ctx.fillStyle = THEMES[currentTheme].color;
      ctx.fillRect(x + 2, y + 2, fillW, innerH);
    }
  }

  // =========================================================================
  // Pixel Cat Procedural Sprites (Matching Reference Exactly)
  // =========================================================================

  /**
   * 1. Curled Loaf Cat Body (Used for Happy & Sleepy)
   */
  function drawLoafCat(baseX, baseY, eyesType = 'curved', breathing = false) {
    const yOff = breathing ? Math.sin(state.tick * 0.08) * 1 : 0;
    const y = baseY + Math.round(yOff);

    // Left Ear (Pointed Triangle)
    setPixel(baseX + 11, y - 8);
    drawHLine(baseX + 10, y - 7, 3);
    drawHLine(baseX + 9, y - 6, 5);
    drawHLine(baseX + 8, y - 5, 7);

    // Right Ear
    setPixel(baseX + 27, y - 8);
    drawHLine(baseX + 26, y - 7, 3);
    drawHLine(baseX + 25, y - 6, 5);
    drawHLine(baseX + 24, y - 5, 7);

    // Head Top Crown
    drawHLine(baseX + 14, y - 4, 11);

    // Head Outline (Rounded)
    drawHLine(baseX + 6, y - 4, 3);
    drawHLine(baseX + 30, y - 4, 3);
    drawVLine(baseX + 5, y - 3, 11);
    drawVLine(baseX + 33, y - 3, 11);

    // Sleeping / Happy Eyes
    if (state.isBlinking && state.autoBlink) {
      // Blink = single flat line
      drawHLine(baseX + 9, y + 1, 5);
      drawHLine(baseX + 25, y + 1, 5);
    } else if (eyesType === 'curved') {
      // Happy curved arches ^^
      drawHLine(baseX + 10, y, 4);
      setPixel(baseX + 9, y + 1);
      setPixel(baseX + 14, y + 1);

      drawHLine(baseX + 25, y, 4);
      setPixel(baseX + 24, y + 1);
      setPixel(baseX + 29, y + 1);
    } else if (eyesType === 'flat') {
      // Sleepy flat closed lines --
      drawHLine(baseX + 9, y + 1, 6);
      drawHLine(baseX + 24, y + 1, 6);
    }

    // Cute nose & mouth
    setPixel(baseX + 19, y + 2);
    setPixel(baseX + 18, y + 4);
    setPixel(baseX + 20, y + 4);

    // Whiskers Left
    drawHLine(baseX, y + 2, 4);
    drawHLine(baseX + 1, y + 5, 3);

    // Whiskers Right
    drawHLine(baseX + 34, y + 2, 4);
    drawHLine(baseX + 34, y + 5, 3);

    // Curled Loaf Body & Paws
    drawHLine(baseX + 8, y + 8, 22);
    drawHLine(baseX + 30, y + 4, 25);
    drawVLine(baseX + 55, y + 4, 5);
    drawHLine(baseX + 12, y + 9, 44);

    // Paws tucked
    drawHLine(baseX + 14, y + 6, 4);
    drawHLine(baseX + 21, y + 6, 4);

    // Resting Tail on Right
    drawHLine(baseX + 53, y + 7, 7);
    drawVLine(baseX + 60, y + 5, 3);
  }

  /**
   * 2. Upright Sitting Cat (Used for Curious, Excited, Cranky, Thirsty)
   */
  function drawUprightCat(baseX, baseY, expr = 'curious') {
    const x = baseX;
    const y = baseY;

    // Left Ear
    setPixel(x + 5, y - 10);
    drawHLine(x + 4, y - 9, 3);
    drawHLine(x + 3, y - 8, 5);
    drawHLine(x + 2, y - 7, 7);
    drawHLine(x + 1, y - 6, 9);

    // Right Ear
    setPixel(x + 23, y - 10);
    drawHLine(x + 22, y - 9, 3);
    drawHLine(x + 21, y - 8, 5);
    drawHLine(x + 20, y - 7, 7);
    drawHLine(x + 19, y - 6, 9);

    // Head Top Crown
    drawHLine(x + 9, y - 6, 11);

    // Head Sides
    drawVLine(x, y - 5, 12);
    drawVLine(x + 28, y - 5, 12);

    // Jaw / Chin
    drawHLine(x + 5, y + 7, 19);

    // Whiskers
    drawHLine(x - 4, y + 1, 4);
    drawHLine(x - 3, y + 4, 3);
    drawHLine(x + 29, y + 1, 4);
    drawHLine(x + 29, y + 4, 3);

    // Nose
    setPixel(x + 14, y + 1);

    // Body & Front Paws
    drawVLine(x + 4, y + 8, 12);
    drawVLine(x + 24, y + 8, 12);
    drawHLine(x + 4, y + 20, 21); // bottom seat

    // Paws
    drawVLine(x + 11, y + 11, 9);
    drawVLine(x + 17, y + 11, 9);
    drawHLine(x + 9, y + 19, 4);
    drawHLine(x + 16, y + 19, 4);

    // Tail on Right
    if (expr === 'excited') {
      // Wagging tail
      const tailSwing = Math.sin(state.tick * 0.2) * 2;
      drawVLine(x + 26 + Math.round(tailSwing), y + 9, 9);
      drawHLine(x + 26 + Math.round(tailSwing), y + 8, 4);
    } else {
      drawHLine(x + 25, y + 18, 5);
      drawVLine(x + 30, y + 12, 7);
    }

    // Eyes & Mouth based on expression
    if (expr === 'curious') {
      // Wide alert round eyes
      if (state.isBlinking && state.autoBlink) {
        drawHLine(x + 5, y - 1, 6);
        drawHLine(x + 18, y - 1, 6);
      } else {
        // Left Eye (Big pupil)
        drawRect(x + 5, y - 3, 6, 6, false);
        setPixel(x + 7, y - 2); // highlight
        setPixel(x + 8, y - 1);
        setPixel(x + 8, y);

        // Right Eye
        drawRect(x + 18, y - 3, 6, 6, false);
        setPixel(x + 20, y - 2); // highlight
        setPixel(x + 21, y - 1);
        setPixel(x + 21, y);
      }
      // Mouth
      setPixel(x + 13, y + 3);
      setPixel(x + 15, y + 3);
    } 
    else if (expr === 'excited') {
      // Chevrons happy eyes > <
      // Left chevron >
      setPixel(x + 6, y - 3);
      setPixel(x + 7, y - 2);
      setPixel(x + 8, y - 1);
      setPixel(x + 7, y);
      setPixel(x + 6, y + 1);

      // Right chevron <
      setPixel(x + 22, y - 3);
      setPixel(x + 21, y - 2);
      setPixel(x + 20, y - 1);
      setPixel(x + 21, y);
      setPixel(x + 22, y + 1);

      // Open happy smile
      drawHLine(x + 12, y + 3, 5);
      drawHLine(x + 13, y + 4, 3);
    }
    else if (expr === 'cranky') {
      // Slanted angry eyes \ /
      // Left brow/eye \
      setPixel(x + 6, y - 3);
      setPixel(x + 7, y - 2);
      drawHLine(x + 8, y - 1, 3);
      drawHLine(x + 7, y, 4);

      // Right brow/eye /
      setPixel(x + 22, y - 3);
      setPixel(x + 21, y - 2);
      drawHLine(x + 18, y - 1, 3);
      drawHLine(x + 18, y, 4);

      // Stern flat frown
      drawHLine(x + 12, y + 4, 5);
    }
    else if (expr === 'thirsty') {
      // Sad droopy eyes looking down
      drawHLine(x + 6, y - 2, 5);
      drawHLine(x + 5, y - 1, 3);
      setPixel(x + 9, y); // droop

      drawHLine(x + 18, y - 2, 5);
      drawHLine(x + 21, y - 1, 3);
      setPixel(x + 19, y);

      // Small wavy frown
      setPixel(x + 13, y + 4);
      setPixel(x + 14, y + 3);
      setPixel(x + 15, y + 4);
    }
  }

  /**
   * 3. Standing Celebrating Cat (Paws in the Air \O/)
   */
  function drawCelebratingCat(baseX, baseY) {
    const x = baseX;
    const y = baseY + Math.round(Math.sin(state.tick * 0.15) * 1.5);

    // Left Ear
    setPixel(x + 5, y - 10);
    drawHLine(x + 4, y - 9, 3);
    drawHLine(x + 3, y - 8, 5);
    drawHLine(x + 2, y - 7, 7);

    // Right Ear
    setPixel(x + 23, y - 10);
    drawHLine(x + 22, y - 9, 3);
    drawHLine(x + 21, y - 8, 5);
    drawHLine(x + 20, y - 7, 7);

    // Crown & Head Outline
    drawHLine(x + 9, y - 6, 11);
    drawVLine(x, y - 5, 11);
    drawVLine(x + 28, y - 5, 11);
    drawHLine(x + 4, y + 6, 21);

    // Cheerful squinting eyes ^^
    drawHLine(x + 6, y - 2, 4);
    setPixel(x + 5, y - 1);
    setPixel(x + 10, y - 1);

    drawHLine(x + 19, y - 2, 4);
    setPixel(x + 18, y - 1);
    setPixel(x + 23, y - 1);

    // Open mouth :D
    setPixel(x + 14, y + 1);
    drawHLine(x + 12, y + 3, 5);
    drawHLine(x + 13, y + 4, 3);

    // Body
    drawVLine(x + 6, y + 7, 14);
    drawVLine(x + 22, y + 7, 14);
    drawHLine(x + 6, y + 21, 17); // feet

    // Raised Paws In Air \ O /
    // Left Paw reaching up-left
    drawHLine(x - 5, y - 2, 4);
    drawVLine(x - 2, y - 2, 9);
    drawHLine(x - 6, y - 3, 4);

    // Right Paw reaching up-right
    drawHLine(x + 29, y - 2, 4);
    drawVLine(x + 30, y - 2, 9);
    drawHLine(x + 30, y - 3, 4);
  }

  // =========================================================================
  // Scene Renderers (1. Cat View, 2. Dashboard View, 3. Split View)
  // =========================================================================

  function renderCatView() {
    const mood = state.mood;

    // Header Title Bar
    drawBitmapGrid(6, 4, ICONS.paw);
    drawText(20, 3, 'PURRPAL');
    drawBitmapGrid(114, 4, ICONS.paw);
    drawHLine(0, 12, SCREEN_WIDTH);

    // Render respective expression
    switch (mood) {
      case 'happy':
        // Curled up loaf cat
        drawLoafCat(32, 38, 'curved', true);
        // Sparkle
        drawBitmapGrid(16, 18, ICONS.sparkle);
        // Gentle "z" floating
        drawText(86, 26, 'Z');
        drawText(76, 32, 'z');
        // Bottom label
        drawText(30, 54, 'CALM & COZY');
        break;

      case 'curious':
        drawUprightCat(48, 30, 'curious');
        drawBitmapGrid(18, 20, ICONS.sparkle);
        // Big floating "!?"
        drawText(86, 20, '!?');
        drawText(46, 54, 'HMMM?');
        break;

      case 'excited':
        drawUprightCat(48, 28, 'excited');
        // Radiating rays \ ! /
        drawHLine(58, 14, 3);
        setPixel(53, 16);
        setPixel(65, 16);
        setPixel(48, 18);
        setPixel(70, 18);
        drawBitmapGrid(20, 24, ICONS.sparkle);
        drawBitmapGrid(92, 24, ICONS.sparkle);
        drawText(50, 54, 'YAY!');
        break;

      case 'cranky':
        drawUprightCat(48, 30, 'cranky');
        // Anime Angry Vein Mark 💢 on right
        drawHLine(88, 20, 7);
        drawHLine(88, 23, 7);
        drawVLine(90, 18, 7);
        drawVLine(93, 18, 7);
        drawText(48, 54, 'HMPH!');
        break;

      case 'sleepy':
        drawLoafCat(32, 38, 'flat', true);
        drawBitmapGrid(16, 20, ICONS.sparkle);
        // Floating Z Z Z with rising animation
        const zOff = Math.floor((state.tick * 0.1) % 6);
        drawText(74, 32 - zOff, 'z');
        drawText(84, 25 - zOff, 'Z');
        drawText(95, 17 - zOff, 'Z');
        drawText(24, 54, 'TIME TO REST...');
        break;

      case 'thirsty':
        drawUprightCat(42, 30, 'thirsty');
        // Floating Water Droplet
        drawBitmapGrid(88, 18, ICONS.drop);
        // Water Glass Icon
        drawRect(86, 36, 10, 13, false);
        drawHLine(88, 43, 6); // water fill level
        drawHLine(88, 44, 6);
        drawHLine(88, 45, 6);
        drawHLine(88, 46, 6);
        drawText(28, 54, 'DRINK WATER!');
        break;

      case 'celebrate':
        drawCelebratingCat(48, 30);
        // Pulsing Heart
        drawBitmapGrid(92, 18, ICONS.heart);
        drawBitmapGrid(18, 22, ICONS.sparkle);
        drawText(32, 54, 'YOU DID IT!');
        break;
    }
  }

  function renderDashboardView() {
    // Header with clock
    drawText(4, 3, 'PURRPAL HABITS');
    const timeStr = `${String(state.time.h).padStart(2, '0')}:${String(state.time.m).padStart(2, '0')}`;
    drawText(94, 3, timeStr);
    drawHLine(0, 12, SCREEN_WIDTH);

    // Habit 1: Water
    drawText(4, 16, 'WATER');
    drawProgressBar(58, 16, 42, 7, state.habits.water.current, state.habits.water.target);
    drawText(104, 16, `${state.habits.water.current}/${state.habits.water.target}`);

    // Habit 2: Eye Rest
    drawText(4, 28, 'EYE REST');
    drawProgressBar(58, 28, 42, 7, state.habits.eyeRest.current, state.habits.eyeRest.target);
    drawText(104, 28, `${state.habits.eyeRest.current}/${state.habits.eyeRest.target}`);

    // Habit 3: Posture
    drawText(4, 40, 'POSTURE');
    drawProgressBar(58, 40, 42, 7, state.habits.posture.current, state.habits.posture.target);
    drawText(104, 40, `${state.habits.posture.current}/${state.habits.posture.target}`);

    // Footer Summary Bar
    drawHLine(0, 50, SCREEN_WIDTH);
    const totalDone = state.habits.water.current + state.habits.eyeRest.current + state.habits.posture.current;
    const totalTarget = state.habits.water.target + state.habits.eyeRest.target + state.habits.posture.target;
    const pct = Math.round((totalDone / totalTarget) * 100);
    drawText(4, 54, `DONE: ${totalDone}/${totalTarget} (${pct}%)`);
    drawText(98, 54, 'ACTIVE');
  }

  function renderSplitView() {
    // Split screen: Left 58 px Cat, Divider at 60 px, Right Habits
    // Draw vertical divider
    drawVLine(60, 0, SCREEN_HEIGHT);

    // Left: Mini Cat Face
    drawBitmapGrid(4, 4, ICONS.paw);
    drawText(18, 4, 'CAT');
    drawHLine(0, 13, 60);

    // Mini expression on left
    switch (state.mood) {
      case 'happy':
      case 'sleepy':
        drawLoafCat(2, 34, state.mood === 'happy' ? 'curved' : 'flat', true);
        drawText(6, 52, state.mood.toUpperCase());
        break;
      case 'celebrate':
        drawCelebratingCat(16, 26);
        drawText(4, 52, 'WINNER!');
        break;
      default:
        drawUprightCat(16, 26, state.mood);
        drawText(4, 52, state.mood.toUpperCase());
        break;
    }

    // Right: Compact habit metrics
    drawText(64, 4, 'DAILY STATS');
    drawHLine(61, 13, 67);

    drawText(64, 18, `W:${state.habits.water.current}/${state.habits.water.target}`);
    drawProgressBar(96, 18, 28, 6, state.habits.water.current, state.habits.water.target);

    drawText(64, 29, `E:${state.habits.eyeRest.current}/${state.habits.eyeRest.target}`);
    drawProgressBar(96, 29, 28, 6, state.habits.eyeRest.current, state.habits.eyeRest.target);

    drawText(64, 40, `P:${state.habits.posture.current}/${state.habits.posture.target}`);
    drawProgressBar(96, 40, 28, 6, state.habits.posture.current, state.habits.posture.target);

    drawHLine(61, 50, 67);
    const timeStr = `${String(state.time.h).padStart(2, '0')}:${String(state.time.m).padStart(2, '0')}`;
    drawText(64, 54, `${timeStr} 100%`);
  }

  // =========================================================================
  // Main Animation & Render Loop
  // =========================================================================

  function render() {
    clearScreen();

    // Render active view
    if (state.view === 'cat') {
      renderCatView();
    } else if (state.view === 'dashboard') {
      renderDashboardView();
    } else if (state.view === 'split') {
      renderSplitView();
    }

    state.tick++;
  }

  function loop() {
    // Handle Auto-Blinking
    if (state.autoBlink) {
      state.blinkTimer += 16;
      if (!state.isBlinking && state.blinkTimer > state.nextBlinkTime) {
        state.isBlinking = true;
        state.blinkTimer = 0;
      } else if (state.isBlinking && state.blinkTimer > 180) { // 180ms blink duration
        state.isBlinking = false;
        state.blinkTimer = 0;
        state.nextBlinkTime = 2000 + Math.random() * 3000;
      }
    }

    render();
    requestAnimationFrame(loop);
  }

  // =========================================================================
  // Logging & UI Interactions
  // =========================================================================

  const serialLog = document.getElementById('serialLog');
  function logSerial(msg) {
    const line = document.createElement('div');
    line.className = 'log-line';
    const time = new Date().toLocaleTimeString();
    line.textContent = `[${time}] ${msg}`;
    serialLog.prepend(line);
    // Keep max 50 lines
    while (serialLog.children.length > 50) {
      serialLog.removeChild(serialLog.lastChild);
    }
  }

  function setMood(moodName, triggerSource = 'Manual Button') {
    state.mood = moodName;
    document.querySelectorAll('.btn-mood').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mood === moodName);
    });
    document.getElementById('activeMoodBadge').textContent = moodName.toUpperCase();
    logSerial(`[FSM] State -> ${moodName.toUpperCase()} via ${triggerSource}`);
  }

  function setView(viewName) {
    state.view = viewName;
    document.getElementById('btnViewCat').classList.toggle('active', viewName === 'cat');
    document.getElementById('btnViewDashboard').classList.toggle('active', viewName === 'dashboard');
    document.getElementById('btnViewSplit').classList.toggle('active', viewName === 'split');
    document.getElementById('currentViewBadge').textContent = 
      viewName === 'cat' ? 'CAT VIEW' : viewName === 'dashboard' ? 'DASHBOARD' : 'SPLIT VIEW';
    logSerial(`[UI] Screen Switched: ${viewName.toUpperCase()} MODE`);
  }

  function triggerTemporaryMood(moodName, duration = 3000) {
    const prevMood = state.mood;
    setMood(moodName, 'Gesture Interrupt');
    if (state.tempMoodTimer) clearTimeout(state.tempMoodTimer);
    state.tempMoodTimer = setTimeout(() => {
      setMood(prevMood, 'Auto Return');
    }, duration);
  }

  function checkAllHabitsCompleted() {
    const h = state.habits;
    if (h.water.current >= h.water.target && 
        h.eyeRest.current >= h.eyeRest.target && 
        h.posture.current >= h.posture.target) {
      logSerial('[GOAL] ALL DAILY TARGETS ACHIEVED (100%)!');
      setMood('celebrate', 'Goal 100% Celebration');
    }
  }

  function updateHabitLabels() {
    document.getElementById('waterCountLabel').textContent = 
      `${state.habits.water.current} / ${state.habits.water.target} glasses`;
    document.getElementById('eyeCountLabel').textContent = 
      `${state.habits.eyeRest.current} / ${state.habits.eyeRest.target} times`;
    document.getElementById('postureCountLabel').textContent = 
      `${state.habits.posture.current} / ${state.habits.posture.target} times`;
  }

  // --- Attach Event Listeners ---

  // View Switchers
  document.getElementById('btnViewCat').addEventListener('click', () => setView('cat'));
  document.getElementById('btnViewDashboard').addEventListener('click', () => setView('dashboard'));
  document.getElementById('btnViewSplit').addEventListener('click', () => setView('split'));

  // Mood Switchers
  document.querySelectorAll('.btn-mood').forEach(btn => {
    btn.addEventListener('click', () => {
      setMood(btn.dataset.mood, 'User Control Panel');
    });
  });

  // Habit Action Buttons (Simulating APDS-9960 Swipe Up)
  document.getElementById('btnLogWater').addEventListener('click', () => {
    state.habits.water.current = Math.min(state.habits.water.target, state.habits.water.current + 1);
    updateHabitLabels();
    logSerial(`[APDS] Swipe UP detected -> WATER logged (${state.habits.water.current}/${state.habits.water.target})`);
    triggerTemporaryMood('excited', 2500);
    checkAllHabitsCompleted();
  });

  document.getElementById('btnLogEyeRest').addEventListener('click', () => {
    state.habits.eyeRest.current = Math.min(state.habits.eyeRest.target, state.habits.eyeRest.current + 1);
    updateHabitLabels();
    logSerial(`[APDS] Swipe UP detected -> 20-20-20 EYE REST logged (${state.habits.eyeRest.current}/${state.habits.eyeRest.target})`);
    triggerTemporaryMood('excited', 2500);
    checkAllHabitsCompleted();
  });

  document.getElementById('btnLogPosture').addEventListener('click', () => {
    state.habits.posture.current = Math.min(state.habits.posture.target, state.habits.posture.current + 1);
    updateHabitLabels();
    logSerial(`[APDS] Swipe UP detected -> POSTURE STRETCH logged (${state.habits.posture.current}/${state.habits.posture.target})`);
    triggerTemporaryMood('curious', 2500);
    checkAllHabitsCompleted();
  });

  document.getElementById('btnPetCat').addEventListener('click', () => {
    logSerial('[APDS] Hover close detected (~1.5s) -> PETTING CAT (Buzzer purring)');
    triggerTemporaryMood('excited', 3000);
  });

  // Reset Button
  document.getElementById('btnResetHabits').addEventListener('click', () => {
    state.habits.water.current = 0;
    state.habits.eyeRest.current = 0;
    state.habits.posture.current = 0;
    updateHabitLabels();
    setMood('happy', 'Midnight Reset / User Action');
    logSerial('[RESET] All habit counts cleared to zero.');
  });

  // Clear Log
  document.getElementById('btnClearLog').addEventListener('click', () => {
    serialLog.innerHTML = '<div class="log-line">[SYS] Serial monitor log cleared.</div>';
  });

  // Theme Selector
  const colorThemeSelect = document.getElementById('colorTheme');
  colorThemeSelect.addEventListener('change', (e) => {
    currentTheme = e.target.value;
    document.documentElement.style.setProperty('--pixel-color', THEMES[currentTheme].color);
    document.documentElement.style.setProperty('--pixel-glow', THEMES[currentTheme].glow);
    logSerial(`[OLED] Color Phosphor changed to: ${e.target.options[e.target.selectedIndex].text}`);
  });

  // Checkbox Options
  const oledBezel = document.querySelector('.oled-bezel');
  document.getElementById('pixelGridToggle').addEventListener('change', (e) => {
    oledBezel.classList.toggle('pixel-grid', e.target.checked);
  });

  document.getElementById('glowToggle').addEventListener('change', (e) => {
    oledBezel.classList.toggle('glow-active', e.target.checked);
  });
  // Enable glow by default
  oledBezel.classList.add('glow-active');

  document.getElementById('autoBlinkToggle').addEventListener('change', (e) => {
    state.autoBlink = e.target.checked;
  });

  // Start Simulation Loop
  requestAnimationFrame(loop);
  logSerial('[RUN] Virtual 0.96" OLED engine running at 128x64 resolution.');

})();
