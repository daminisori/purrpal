/**
 * PurrPal Simulator — game.js
 *
 * "Catch the Treat" Break Reward Mini-Game (128x64 OLED Canvas)
 * Mirrors PurrPal/firmware/PurrPal/game.h:
 *   - 20-second round catching falling fish (+1) & stars (+3)
 *   - Move via pointer/touch hover over OLED, Arrow Left/Right keys, or UI buttons
 *   - Displays BREAK OVER! / CAUGHT: N / +2N BOND XP summary banner before returning
 */

const GAME_DURATION_MS = 20000;
const TREAT_SLOTS = 3;

class FishGame {
  constructor(display, onGameOver) {
    this.d = display;
    this.onGameOver = typeof onGameOver === 'function' ? onGameOver : null;
    this.onScoreChange = null;
    this.active = false;
    this.showSummary = false;
    this.score = 0;
    this.catPlayerX = 55;
    this.catchFlashFrames = 0;
    this.endTime = 0;
    this.summaryUntil = 0;
    this.lastFrame = 0;
    this.treats = [];
  }

  _spawnTreat(slot, initialY = 11, now = Date.now()) {
    return {
      x: 10 + Math.floor(Math.random() * 98),
      y: initialY,
      speed: 0.75 + (slot % 3) * 0.28,
      kind: ((Math.floor(now) + slot) % 5 === 0) ? 1 : 0, // 0 = Fish (+1), 1 = Star (+3)
      active: true
    };
  }

  start(now = Date.now()) {
    this.active = true;
    this.showSummary = false;
    this.score = 0;
    this.catPlayerX = 55;
    this.catchFlashFrames = 0;
    this.endTime = now + GAME_DURATION_MS;
    this.lastFrame = now;
    this.treats = [];
    for (let i = 0; i < TREAT_SLOTS; i++) {
      this.treats.push(this._spawnTreat(i, 10 - i * 15, now));
    }
    this.onScoreChange?.(this.score, Math.ceil(GAME_DURATION_MS / 1000), true);
  }

  stop() {
    this.active = false;
    this.showSummary = false;
    this.onScoreChange?.(this.score, 0, false);
  }

  moveLeft() {
    this.catPlayerX = Math.max(6, this.catPlayerX - 16);
  }

  moveRight() {
    this.catPlayerX = Math.min(104, this.catPlayerX + 16);
  }

  setPointerX(normX) {
    const clamped = Math.max(0, Math.min(1, Number(normX) || 0));
    this.catPlayerX = Math.round(6 + clamped * (104 - 6));
  }

  _drawFish(x, y) {
    this.d.drawHLine(x + 2, y, 4);
    this.d.drawHLine(x + 1, y + 1, 6);
    this.d.drawHLine(x + 2, y + 2, 4);
    this.d.clearPixel(x + 5, y + 1); // Eye
    this.d.drawVLine(x, y, 3);        // Tail fin
  }

  _drawStar(x, y) {
    this.d.drawVLine(x + 2, y, 5);
    this.d.drawHLine(x, y + 2, 5);
    this.d.setPixel(x + 1, y + 1);
    this.d.setPixel(x + 3, y + 1);
    this.d.setPixel(x + 1, y + 3);
    this.d.setPixel(x + 3, y + 3);
  }

  _drawMiniCatcherCat(x, happyCatch) {
    const y = 50;
    // Ears
    this.d.setPixel(x + 3, y);
    this.d.drawHLine(x + 2, y + 1, 3);
    this.d.setPixel(x + 13, y);
    this.d.drawHLine(x + 12, y + 1, 3);
    // Head & Body
    this.d.drawRect(x + 2, y + 2, 13, 10, false);
    // Open catcher paws \ /
    this.d.drawLine(x + 2, y + 7, x - 2, y + 3);
    this.d.drawLine(x + 14, y + 7, x + 18, y + 3);
    // Eyes
    if (happyCatch) {
      this.d.drawHLine(x + 4, y + 5, 3);
      this.d.drawHLine(x + 10, y + 5, 3);
    } else {
      this.d.drawRect(x + 5, y + 5, 2, 2, true);
      this.d.drawRect(x + 10, y + 5, 2, 2, true);
    }
    this.d.drawHLine(x + 7, y + 8, 3);
  }

  update(now = Date.now()) {
    if (!this.active && !this.showSummary) return false;

    if (this.showSummary) {
      if (now >= this.summaryUntil) {
        this.showSummary = false;
        this.onGameOver?.(this.score);
        return false;
      }
      return true;
    }

    if (now >= this.endTime) {
      this.active = false;
      this.showSummary = true;
      this.summaryUntil = now + 3200;
      this.onScoreChange?.(this.score, 0, false);
      return true;
    }

    if (now - this.lastFrame >= 28) {
      this.lastFrame = now;
      if (this.catchFlashFrames > 0) this.catchFlashFrames--;

      for (let i = 0; i < this.treats.length; i++) {
        const t = this.treats[i];
        if (!t.active) continue;
        t.y += t.speed;

        if (t.y >= 47 && t.y <= 60) {
          if (t.x >= (this.catPlayerX - 5) && t.x <= (this.catPlayerX + 19)) {
            this.score += (t.kind === 1) ? 3 : 1;
            this.catchFlashFrames = 6;
            this.treats[i] = this._spawnTreat(i, 10, now);
            continue;
          }
        }

        if (t.y > 62) {
          this.treats[i] = this._spawnTreat(i, 10, now);
        }
      }
    }

    const remSec = Math.max(0, Math.ceil((this.endTime - now) / 1000));
    this.onScoreChange?.(this.score, remSec, true);
    return true;
  }

  render(now = Date.now()) {
    if (!this.update(now)) return false;

    if (this.showSummary) {
      this.d.drawRect(8, 8, 112, 48, false);
      this.d.drawText(28, 16, 'BREAK OVER!');
      this.d.drawText(26, 30, `CAUGHT: ${this.score}`);
      this.d.drawText(28, 42, `+${this.score * 2} BOND XP`);
      return true;
    }

    const remSec = Math.max(0, Math.ceil((this.endTime - now) / 1000));
    this.d.drawText(2, 1, `FISH:${this.score}`);
    this.d.drawText(98, 1, `${remSec < 10 ? ' ' : ''}${remSec}S`);
    this.d.drawHLine(0, 10, 128);

    for (let i = 0; i < this.treats.length; i++) {
      const t = this.treats[i];
      if (t.active && t.y >= 11) {
        if (t.kind === 1) {
          this._drawStar(Math.floor(t.x), Math.floor(t.y));
        } else {
          this._drawFish(Math.floor(t.x), Math.floor(t.y));
        }
      }
    }

    this._drawMiniCatcherCat(this.catPlayerX, this.catchFlashFrames > 0);
    return true;
  }
}

window.FishGame = FishGame;
