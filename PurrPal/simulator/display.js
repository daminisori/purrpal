/**
 * PurrPal Simulator — display.js
 * 
 * Hardware Emulation Layer for SSD1306 128x64 Monochrome OLED Display.
 * Logical Resolution: exactly 128 × 64 pixels.
 * Nearest-neighbor rasterization with zero antialiasing.
 */

class PixelDisplay {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas with id "${canvasId}" not found.`);
    }

    // Force strict 128x64 logical resolution
    this.canvas.width = 128;
    this.canvas.height = 64;

    this.ctx = this.canvas.getContext('2d');
    this.width = 128;
    this.height = 64;
    this.color = '#FFFFFF';

    // Disable image smoothing across all vendor implementations
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.mozImageSmoothingEnabled = false;
    this.ctx.webkitImageSmoothingEnabled = false;
    this.ctx.msImageSmoothingEnabled = false;

    this.initFont();
    this.initIcons();
  }

  /**
   * Clear entire 128x64 display buffer to black (#000000)
   */
  clear() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  /**
   * Set single monochrome pixel (equivalent to Adafruit_GFX drawPixel)
   */
  setPixel(x, y, color = this.color) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (px >= 0 && px < this.width && py >= 0 && py < this.height) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(px, py, 1, 1);
    }
  }

  /**
   * Clear single monochrome pixel to black
   */
  clearPixel(x, y) {
    this.setPixel(x, y, '#000000');
  }

  /**
   * Draw horizontal line (equivalent to Adafruit_GFX drawFastHLine)
   */
  drawHLine(x, y, len, color = this.color) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (py < 0 || py >= this.height) return;
    const startX = Math.max(0, px);
    const endX = Math.min(this.width, px + len);
    const fillLen = endX - startX;
    if (fillLen > 0) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(startX, py, fillLen, 1);
    }
  }

  /**
   * Draw vertical line (equivalent to Adafruit_GFX drawFastVLine)
   */
  drawVLine(x, y, len, color = this.color) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (px < 0 || px >= this.width) return;
    const startY = Math.max(0, py);
    const endY = Math.min(this.height, py + len);
    const fillLen = endY - startY;
    if (fillLen > 0) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(px, startY, 1, fillLen);
    }
  }

  /**
   * Draw outline or filled rectangle (Adafruit_GFX drawRect / fillRect)
   */
  drawRect(x, y, w, h, fill = false, color = this.color) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (fill) {
      this.ctx.fillStyle = color;
      this.ctx.fillRect(px, py, w, h);
    } else {
      this.drawHLine(px, py, w, color);
      this.drawHLine(px, py + h - 1, w, color);
      this.drawVLine(px, py, h, color);
      this.drawVLine(px + w - 1, py, h, color);
    }
  }

  /**
   * Draw crisp Bresenham line
   */
  drawLine(x0, y0, x1, y1, color = this.color) {
    let cx0 = Math.floor(x0), cy0 = Math.floor(y0);
    const cx1 = Math.floor(x1), cy1 = Math.floor(y1);
    const dx = Math.abs(cx1 - cx0), sx = cx0 < cx1 ? 1 : -1;
    const dy = -Math.abs(cy1 - cy0), sy = cy0 < cy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      this.setPixel(cx0, cy0, color);
      if (cx0 === cx1 && cy0 === cy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; cx0 += sx; }
      if (e2 <= dx) { err += dx; cy0 += sy; }
    }
  }

  /**
   * Draw pixel circle outline
   */
  drawCircle(xm, ym, r, color = this.color) {
    let x = -r, y = 0, err = 2 - 2 * r;
    do {
      this.setPixel(xm - x, ym + y, color);
      this.setPixel(xm - y, ym - x, color);
      this.setPixel(xm + x, ym - y, color);
      this.setPixel(xm + y, ym + x, color);
      const rErr = err;
      if (rErr <= y) err += ++y * 2 + 1;
      if (rErr > x || err > y) err += ++x * 2 + 1;
    } while (x < 0);
  }

  /**
   * Draw filled rounded rectangle (chamfered corners)
   */
  fillRoundRect(x, y, w, h, r, color = this.color) {
    const px = Math.floor(x), py = Math.floor(y);
    if (w < 3 || h < 3 || r < 1) {
      this.drawRect(px, py, w, h, true, color);
      return;
    }
    this.drawRect(px + 1, py, w - 2, h, true, color);
    this.drawRect(px, py + 1, w, h - 2, true, color);
  }

  /**
   * Draw pixel-perfect habit progress bar with boundary box
   */
  drawProgressBar(x, y, w, h, current, max) {
    this.drawRect(x, y, w, h, false);
    const innerW = w - 4;
    const innerH = h - 4;
    const safeMax = max > 0 ? max : 1;
    const ratio = Math.min(1, Math.max(0, current / safeMax));
    const fillW = Math.round(ratio * innerW);
    if (fillW > 0 && innerH > 0) {
      this.ctx.fillStyle = this.color;
      this.ctx.fillRect(x + 2, y + 2, fillW, innerH);
    }
  }

  /**
   * Draw 2D binary matrix bitmap
   */
  drawBitmap(startX, startY, matrix, color = this.color) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] === 1) {
          this.setPixel(startX + c, startY + r, color);
        }
      }
    }
  }

  /**
   * Micro-pixel 5x7 ASCII Typography Engine
   */
  initFont() {
    this.font = {
      ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
      '!': [0x00, 0x00, 0x5F, 0x00, 0x00],
      '"': [0x00, 0x07, 0x00, 0x07, 0x00],
      '#': [0x14, 0x7F, 0x14, 0x7F, 0x14],
      '%': [0x23, 0x13, 0x08, 0x64, 0x62],
      '&': [0x36, 0x49, 0x55, 0x22, 0x50],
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
      'Z': [0x61, 0x51, 0x49, 0x45, 0x43]
    };
  }

  drawChar(x, y, ch, color = this.color) {
    const upper = String(ch).toUpperCase();
    const glyph = this.font[upper] || this.font['?'];
    for (let c = 0; c < 5; c++) {
      const colBits = glyph[c];
      for (let r = 0; r < 7; r++) {
        if ((colBits >> r) & 1) {
          this.setPixel(x + c, y + r, color);
        }
      }
    }
  }

  drawText(x, y, text, color = this.color) {
    let curX = Math.floor(x);
    const str = String(text);
    for (let i = 0; i < str.length; i++) {
      this.drawChar(curX, Math.floor(y), str[i], color);
      curX += 6; // 5px character + 1px spacing
    }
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
}

window.PixelDisplay = PixelDisplay;
