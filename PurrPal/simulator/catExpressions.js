/**
 * PurrPal Simulator — catExpressions.js
 * 
 * Structured 128x64 Expressive Pixel-Art Cat Engine (Matching Physical OLED Firmware).
 * 10 Expressions: Happy, Curious, Excited, Love, Wink, Study, Cranky, Sleepy, Thirsty, Celebrate.
 * Zero top-bar / unwanted text clutter — spacious expressive stage + clean progress strip.
 */

class CatExpressions {
  constructor(display) {
    this.d = display;
    this.mood = 'happy';
    this.prevMood = 'happy';
    this.petName = 'MOCHI';
    this.introUntil = 0;
    this.studySecondsLeft = 0;
    this.studyTotalSeconds = 0;
    this.tick = 0;

    this.isBlinking = false;
    this.blinkTimer = 0;
    this.nextBlinkTime = 2400;
    this.autoBlink = true;
  }

  setMood(newMood) {
    const validMoods = [
      'happy', 'curious', 'excited', 'cranky', 'sleepy',
      'thirsty', 'celebrate', 'love', 'wink', 'study', 'intro'
    ];
    const clean = String(newMood).toLowerCase();
    if (validMoods.includes(clean)) {
      if (clean !== 'intro') {
        this.prevMood = clean;
        this.introUntil = 0;
      }
      this.mood = clean;
    }
  }

  introduceAs(name, durationMs = 4500) {
    const clean = String(name || 'MOCHI')
      .replace(/\(.*?\)/g, '')
      .trim()
      .toUpperCase()
      .slice(0, 9) || 'MOCHI';
    this.petName = clean;
    if (this.mood !== 'intro') {
      this.prevMood = this.mood;
    }
    this.mood = 'intro';
    this.introUntil = Date.now() + durationMs;
  }

  triggerBlink() {
    this.isBlinking = true;
    this.blinkTimer = 0;
  }

  update(deltaMs = 16) {
    this.tick++;

    if (this.mood === 'intro' && this.introUntil > 0 && Date.now() >= this.introUntil) {
      this.mood = this.prevMood || 'happy';
      this.introUntil = 0;
    }

    if (this.autoBlink) {
      this.blinkTimer += deltaMs;
      if (!this.isBlinking && this.blinkTimer > this.nextBlinkTime) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 180) {
        this.isBlinking = false;
        this.blinkTimer = 0;
        this.nextBlinkTime = 2000 + Math.random() * 2500;
      }
    }
  }

  drawMiniHeart(x, y) {
    const d = this.d;
    d.drawHLine(x + 1, y, 2);
    d.drawHLine(x + 4, y, 2);
    d.drawHLine(x, y + 1, 7);
    d.drawHLine(x, y + 2, 7);
    d.drawHLine(x + 1, y + 3, 5);
    d.drawHLine(x + 2, y + 4, 3);
    d.setPixel(x + 3, y + 5);
  }

  drawMiniSparkle(x, y, big = true) {
    const d = this.d;
    if (big) {
      d.drawVLine(x, y - 2, 5);
      d.drawHLine(x - 2, y, 5);
    } else {
      d.setPixel(x, y - 1);
      d.setPixel(x, y + 1);
      d.setPixel(x - 1, y);
      d.setPixel(x + 1, y);
    }
  }

  drawAnimatedTail(baseX, baseY, speedDiv = 4) {
    const d = this.d;
    const phase = Math.floor(this.tick / speedDiv) % 4;
    const sway = phase === 0 ? -2 : (phase === 2 ? 2 : 0);
    d.drawHLine(baseX, baseY, 6);
    d.drawHLine(baseX + 5, baseY - 1, 4);
    d.drawVLine(baseX + 8 + Math.trunc(sway / 2), baseY - 7, 6);
    d.drawHLine(baseX + 7 + sway, baseY - 9, 4);
    d.setPixel(baseX + 10 + sway, baseY - 8);
  }

  drawKawaiiHead(cx, cy, earTwitch = 0, purrShiftX = 0) {
    const d = this.d;
    const x = cx + purrShiftX;
    const y = cy;

    const lFold = earTwitch === 1 ? 2 : 0;
    d.drawHLine(x - 17, y - 17 + lFold, 2);
    d.drawHLine(x - 18, y - 16 + lFold, 4);
    d.drawHLine(x - 19, y - 15 + lFold, 6);
    d.drawHLine(x - 19, y - 14 + Math.trunc(lFold / 2), 7);
    d.drawHLine(x - 20, y - 13, 9);
    d.drawHLine(x - 20, y - 12, 10);

    const rFold = earTwitch === 2 ? 2 : 0;
    d.drawHLine(x + 15, y - 17 + rFold, 2);
    d.drawHLine(x + 14, y - 16 + rFold, 4);
    d.drawHLine(x + 13, y - 15 + rFold, 6);
    d.drawHLine(x + 12, y - 14 + Math.trunc(rFold / 2), 7);
    d.drawHLine(x + 11, y - 13, 9);
    d.drawHLine(x + 10, y - 12, 10);

    d.drawHLine(x - 10, y - 11, 21);
    d.drawVLine(x - 21, y - 11, 14);
    d.drawVLine(x + 21, y - 11, 14);
    d.setPixel(x - 20, y + 3);
    d.setPixel(x + 20, y + 3);
    d.drawHLine(x - 19, y + 4, 3);
    d.drawHLine(x + 17, y + 4, 3);
    d.drawHLine(x - 16, y + 5, 33);

    d.drawHLine(x - 26, y - 2, 4);
    d.drawHLine(x - 25, y + 1, 3);
    d.drawHLine(x + 23, y - 2, 4);
    d.drawHLine(x + 23, y + 1, 3);
  }

  drawShinyEye(ex, ey, gazeX, gazeY, wide = false) {
    const d = this.d;
    const sz = wide ? 9 : 8;
    d.fillRoundRect(ex, ey, sz, sz, 2, '#FFFFFF');
    d.drawRect(ex + 3 + gazeX, ey + 3 + gazeY, 2, 2, true, '#000000');
    d.clearPixel(ex + 2, ey + 2);
  }

  drawCatMouth(x, y, style = 0) {
    const d = this.d;
    d.setPixel(x, y - 1);
    if (style === 0) {
      d.setPixel(x - 3, y + 1);
      d.setPixel(x - 2, y + 2);
      d.setPixel(x - 1, y + 2);
      d.setPixel(x, y + 1);
      d.setPixel(x + 1, y + 2);
      d.setPixel(x + 2, y + 2);
      d.setPixel(x + 3, y + 1);
    } else if (style === 1) {
      d.drawHLine(x - 3, y + 1, 7);
      d.drawHLine(x - 2, y + 2, 5);
      d.setPixel(x, y + 3);
    } else if (style === 2) {
      d.drawRect(x - 1, y + 1, 3, 3, false);
    } else {
      d.drawHLine(x - 3, y + 2, 7);
    }
  }

  drawBodyAndPaws(cx, bodyTopY, lPawLift = 0, rPawLift = 0) {
    const d = this.d;
    d.drawVLine(cx - 14, bodyTopY, 49 - bodyTopY);
    d.drawVLine(cx + 14, bodyTopY, 49 - bodyTopY);
    d.fillRoundRect(cx - 11, 43 - lPawLift, 7, 6, 2, '#FFFFFF');
    d.fillRoundRect(cx + 4, 43 - rPawLift, 7, 6, 2, '#FFFFFF');
  }

  render() {
    const d = this.d;
    this.update();

    const breathPhase = Math.floor(this.tick / 14) % 4;
    const breathY = (breathPhase === 1 || breathPhase === 2) ? 1 : 0;
    const earPhase = this.tick % 110;
    const earTwitch = earPhase < 5 ? 1 : (earPhase >= 55 && earPhase < 60 ? 2 : 0);

    let gazeX = 0, gazeY = 0;
    const gPhase = Math.floor(this.tick / 24) % 5;
    if (gPhase === 1) gazeX = -1;
    else if (gPhase === 3) gazeX = 1;
    else if (gPhase === 4) gazeY = -1;

    const cx = 64;

    switch (this.mood) {
      case 'sleepy': {
        const br = Math.floor(this.tick / 10) % 4;
        const breath = (br === 1 || br === 2) ? 1 : 0;
        const y = 34 + breath;
        const lx = 48;
        const dFold = (this.tick % 90 < 6) ? 1 : 0;
        d.drawHLine(lx - 13, y - 13 + dFold, 4);
        d.drawHLine(lx - 14, y - 12 + dFold, 6);
        d.drawHLine(lx + 9, y - 13, 4);
        d.drawHLine(lx + 8, y - 12, 6);
        d.drawHLine(lx - 8, y - 11, 17);
        d.drawVLine(lx - 16, y - 10, 15 - breath);
        d.drawVLine(lx + 16, y - 10, 7);
        d.drawHLine(lx + 16, y - 3, 24);
        d.drawVLine(lx + 40, y - 3, 8 - breath);
        d.drawHLine(lx - 15, 40, 56);
        const tSway = Math.floor(this.tick / 8) % 2 === 0 ? 0 : 1;
        d.drawHLine(lx + 38, 38, 6);
        d.drawVLine(lx + 44, 34 - tSway, 4 + tSway);
        d.drawHLine(lx - 11, y - 4, 5);
        d.setPixel(lx - 12, y - 5);
        d.setPixel(lx - 6, y - 5);
        d.drawHLine(lx + 6, y - 4, 5);
        d.setPixel(lx + 5, y - 5);
        d.setPixel(lx + 11, y - 5);
        const bPhase = Math.floor(this.tick / 10) % 3;
        const bRad = bPhase === 0 ? 1 : (bPhase === 1 ? 2 : 3);
        d.drawCircle(lx + 1, y + 1, bRad);
        const z1 = Math.floor(this.tick / 3) % 12;
        const z2 = (z1 + 4) % 12;
        const z3 = (z1 + 8) % 12;
        d.drawText(92, 30 - z1, 'z');
        d.drawText(101, 24 - z2, 'Z');
        d.drawText(111, 18 - z3, 'Z');
        break;
      }

      case 'celebrate': {
        const jump = Math.floor(this.tick / 4) % 2 === 0 ? -2 : 1;
        const cy = 22 + jump;
        this.drawKawaiiHead(cx, cy, this.tick % 6 < 3 ? 1 : 2);
        if (this.isBlinking) {
          d.drawHLine(cx - 13, cy - 4, 7);
          d.drawHLine(cx + 6, cy - 4, 7);
        } else {
          d.drawHLine(cx - 12, cy - 6, 5);
          d.setPixel(cx - 13, cy - 5);
          d.setPixel(cx - 7, cy - 5);
          d.drawHLine(cx + 7, cy - 6, 5);
          d.setPixel(cx + 6, cy - 5);
          d.setPixel(cx + 12, cy - 5);
        }
        this.drawCatMouth(cx, cy, 1);
        d.drawVLine(cx - 13, cy + 6, 49 - (cy + 6));
        d.drawVLine(cx + 13, cy + 6, 49 - (cy + 6));
        const wave = Math.floor(this.tick / 3) % 2 === 0 ? 2 : -1;
        d.fillRoundRect(cx - 24, cy + 1 - wave, 8, 5, 2, '#FFFFFF');
        d.fillRoundRect(cx + 16, cy + 1 + wave, 8, 5, 2, '#FFFFFF');
        const spBig = Math.floor(this.tick / 4) % 2 === 0;
        this.drawMiniSparkle(22, 14, spBig);
        this.drawMiniSparkle(106, 16, !spBig);
        this.drawMiniSparkle(30, 36, !spBig);
        this.drawMiniSparkle(98, 36, spBig);
        break;
      }

      case 'love': {
        const purrX = (this.tick % 4) < 2 ? -1 : 1;
        const cy = 23 + breathY;
        this.drawKawaiiHead(cx, cy, earTwitch, purrX);
        if (this.isBlinking) {
          d.drawHLine(cx - 13 + purrX, cy - 4, 7);
          d.drawHLine(cx + 6 + purrX, cy - 4, 7);
        } else {
          this.drawMiniHeart(cx - 13 + purrX, cy - 7);
          this.drawMiniHeart(cx + 6 + purrX, cy - 7);
        }
        d.setPixel(cx - 16 + purrX, cy + 1);
        d.setPixel(cx - 14 + purrX, cy + 1);
        d.setPixel(cx + 14 + purrX, cy + 1);
        d.setPixel(cx + 16 + purrX, cy + 1);
        this.drawCatMouth(cx + purrX, cy, 0);
        this.drawBodyAndPaws(cx + purrX, cy + 6, 1, 1);
        this.drawAnimatedTail(cx + 15 + purrX, 42, 3);
        const hFloat = Math.floor(this.tick / 3) % 10;
        this.drawMiniHeart(18, 22 - hFloat);
        this.drawMiniHeart(102, 26 - ((hFloat + 5) % 10));
        break;
      }

      case 'wink': {
        const cy = 23 + breathY;
        this.drawKawaiiHead(cx, cy, 2);
        if (this.isBlinking) {
          d.drawHLine(cx - 13, cy - 4, 7);
        } else {
          this.drawShinyEye(cx - 14, cy - 8, 1, 0, false);
        }
        d.setPixel(cx + 6, cy - 6);
        d.setPixel(cx + 8, cy - 5);
        d.setPixel(cx + 10, cy - 4);
        d.setPixel(cx + 8, cy - 3);
        d.setPixel(cx + 6, cy - 2);
        this.drawCatMouth(cx, cy, 0);
        this.drawBodyAndPaws(cx, cy + 6, 2, 0);
        this.drawAnimatedTail(cx + 15, 42, 3);
        const pFloat = Math.floor(this.tick / 3) % 6;
        this.drawMiniSparkle(24, 18, (this.tick % 8 < 4));
        d.drawText(98, 16 - pFloat, '+1');
        break;
      }

      case 'study': {
        const cy = 22 + breathY;
        this.drawKawaiiHead(cx, cy, earTwitch);
        d.drawCircle(cx - 9, cy - 4, 5);
        d.drawCircle(cx + 9, cy - 4, 5);
        d.drawHLine(cx - 4, cy - 4, 9);
        if (this.isBlinking) {
          d.drawHLine(cx - 12, cy - 4, 6);
          d.drawHLine(cx + 6, cy - 4, 6);
        } else {
          d.drawRect(cx - 10 + gazeX, cy - 5, 3, 3, true);
          d.drawRect(cx + 8 + gazeX, cy - 5, 3, 3, true);
          if (Math.floor(this.tick / 6) % 6 === 0) {
            d.drawHLine(cx - 12, cy - 6, 2);
            d.drawHLine(cx + 6, cy - 6, 2);
          }
        }
        this.drawCatMouth(cx, cy, 0);
        this.drawBodyAndPaws(cx, cy + 6);
        this.drawAnimatedTail(cx + 15, 42, 6);
        d.drawRect(14, 38, 18, 10, false);
        d.drawVLine(23, 38, 10);
        d.drawHLine(16, 41, 5);
        d.drawHLine(25, 41, 5);
        d.drawHLine(16, 44, 4);
        break;
      }

      case 'intro': {
        // Kitty positioned slightly left, waving paw + speech bubble introducing itself!
        const icx = 34;
        const jump = Math.floor(this.tick / 6) % 2 === 0 ? 0 : 1;
        const cy = 23 + jump;
        this.drawKawaiiHead(icx, cy, this.tick % 10 < 5 ? 2 : 0);
        if (this.isBlinking) {
          d.drawHLine(icx - 14, cy - 4, 8);
          d.drawHLine(icx + 6, cy - 4, 8);
        } else {
          this.drawShinyEye(icx - 14, cy - 8, 1, 0, false);
          this.drawShinyEye(icx + 6, cy - 8, 1, 0, false);
        }
        this.drawCatMouth(icx, cy, 1);

        // Body + left resting paw + waving right greeting paw!
        d.drawVLine(icx - 14, cy + 6, 49 - (cy + 6));
        d.drawVLine(icx + 14, cy + 6, 49 - (cy + 6));
        d.fillRoundRect(icx - 11, 43, 7, 6, 2, '#FFFFFF');
        const waveShift = Math.floor(this.tick / 4) % 2 === 0 ? -2 : 2;
        d.drawLine(icx + 14, cy + 11, icx + 21 + waveShift, cy + 3);
        d.fillRoundRect(icx + 18 + waveShift, cy - 1, 6, 6, 2, '#FFFFFF');

        // Crisp Speech Bubble on Right ("HI! I'M <NAME>")
        d.drawRect(64, 6, 60, 26, false);
        d.drawLine(64, 22, 58, 25);
        d.drawLine(64, 26, 58, 25);
        d.drawText(70, 10, "HI! I'M");
        d.drawText(70, 20, `${this.petName}!`);
        this.drawMiniSparkle(114, 40, (this.tick % 8 < 4));
        break;
      }

      case 'curious': {
        const cy = 22 + breathY;
        this.drawKawaiiHead(cx, cy, 0);
        if (this.isBlinking) {
          d.drawHLine(cx - 14, cy - 4, 8);
          d.drawHLine(cx + 6, cy - 4, 8);
        } else {
          this.drawShinyEye(cx - 14, cy - 9, gazeX, gazeY, true);
          this.drawShinyEye(cx + 5, cy - 9, gazeX, gazeY, true);
        }
        this.drawCatMouth(cx, cy, 2);
        this.drawBodyAndPaws(cx, cy + 6);
        this.drawAnimatedTail(cx + 15, 42, 4);
        const bob = Math.floor(this.tick / 5) % 2 === 0 ? -1 : 1;
        d.drawText(98, 14 + bob, '!?');
        this.drawMiniSparkle(24, 18, true);
        break;
      }

      case 'excited': {
        const cy = 21 + (Math.floor(this.tick / 4) % 2);
        this.drawKawaiiHead(cx, cy, earTwitch);
        if (this.isBlinking) {
          d.drawHLine(cx - 13, cy - 4, 7);
          d.drawHLine(cx + 6, cy - 4, 7);
        } else {
          d.setPixel(cx - 13, cy - 6); d.setPixel(cx - 11, cy - 5); d.setPixel(cx - 9, cy - 4); d.setPixel(cx - 11, cy - 3); d.setPixel(cx - 13, cy - 2);
          d.setPixel(cx + 13, cy - 6); d.setPixel(cx + 11, cy - 5); d.setPixel(cx + 9, cy - 4); d.setPixel(cx + 11, cy - 3); d.setPixel(cx + 13, cy - 2);
        }
        this.drawCatMouth(cx, cy, 1);
        const pAlt = Math.floor(this.tick / 3) % 2 === 0 ? 2 : 0;
        this.drawBodyAndPaws(cx, cy + 6, pAlt, 2 - pAlt);
        this.drawAnimatedTail(cx + 15, 42, 2);
        this.drawMiniSparkle(22, 18, (this.tick % 6 < 3));
        this.drawMiniSparkle(104, 16, (this.tick % 6 >= 3));
        break;
      }

      case 'cranky': {
        const cy = 23 + breathY;
        this.drawKawaiiHead(cx, cy, 0);
        if (this.isBlinking) {
          d.drawHLine(cx - 13, cy - 4, 7);
          d.drawHLine(cx + 6, cy - 4, 7);
        } else {
          d.drawLine(cx - 14, cy - 7, cx - 7, cy - 4);
          d.drawRect(cx - 11, cy - 4, 4, 3, true);
          d.drawLine(cx + 14, cy - 7, cx + 7, cy - 4);
          d.drawRect(cx + 7, cy - 4, 4, 3, true);
        }
        this.drawCatMouth(cx, cy, 3);
        const tap = Math.floor(this.tick / 3) % 2 === 0 ? 2 : 0;
        this.drawBodyAndPaws(cx, cy + 6, 0, tap);
        this.drawAnimatedTail(cx + 15, 42, 2);
        const ax = 96 + (Math.floor(this.tick / 4) % 2);
        d.drawHLine(ax, 14, 7);
        d.drawHLine(ax, 17, 7);
        d.drawVLine(ax + 2, 12, 7);
        d.drawVLine(ax + 5, 12, 7);
        break;
      }

      case 'thirsty': {
        const cy = 23 + breathY;
        this.drawKawaiiHead(cx - 6, cy, 1);
        if (this.isBlinking) {
          d.drawHLine(cx - 19, cy - 4, 7);
          d.drawHLine(cx, cy - 4, 7);
        } else {
          d.drawLine(cx - 20, cy - 3, cx - 13, cy - 6);
          d.drawRect(cx - 17, cy - 3, 3, 2, true);
          d.drawLine(cx + 7, cy - 3, cx, cy - 6);
          d.drawRect(cx + 2, cy - 3, 3, 2, true);
        }
        this.drawCatMouth(cx - 6, cy, 3);
        this.drawBodyAndPaws(cx - 6, cy + 6);
        const dropY = 12 + (Math.floor(this.tick / 2) % 14);
        d.setPixel(104, dropY);
        d.drawRect(103, dropY + 1, 3, 3, true);
        d.drawRect(98, 30, 13, 16, false);
        d.drawRect(100, 38, 9, 6, true);
        break;
      }

      default: {
        const cy = 23 + breathY;
        this.drawKawaiiHead(cx, cy, earTwitch);
        if (this.isBlinking) {
          d.drawHLine(cx - 14, cy - 4, 8);
          d.drawHLine(cx + 6, cy - 4, 8);
        } else {
          this.drawShinyEye(cx - 14, cy - 8, gazeX, gazeY, false);
          this.drawShinyEye(cx + 6, cy - 8, gazeX, gazeY, false);
        }
        d.setPixel(cx - 16, cy + 1);
        d.setPixel(cx + 16, cy + 1);
        this.drawCatMouth(cx, cy, 0);
        this.drawBodyAndPaws(cx, cy + 6);
        this.drawAnimatedTail(cx + 15, 42, 5);
        this.drawMiniSparkle(22, 18, (this.tick % 16 < 8));
        break;
      }
    }

    // Clean Bottom Habit Strip (y = 52..63, zero unwanted text!)
    d.drawHLine(0, 52, d.width);
    if (this.studySecondsLeft > 0) {
      const m = String(Math.floor(this.studySecondsLeft / 60)).padStart(2, '0');
      const s = String(this.studySecondsLeft % 60).padStart(2, '0');
      d.drawText(2, 55, `FOCUS ${m}:${s}`);
      const elapsed = Math.max(0, (this.studyTotalSeconds || 1) - this.studySecondsLeft);
      d.drawProgressBar(74, 55, 52, 7, elapsed, this.studyTotalSeconds || 1);
    } else {
      d.drawText(2, 55, '> WATER');
      d.drawProgressBar(70, 55, 32, 7, 3, 8);
      d.drawText(105, 55, '3/8');
    }
  }
}

window.CatExpressions = CatExpressions;
