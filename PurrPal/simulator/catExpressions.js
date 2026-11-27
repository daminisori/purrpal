/**
 * PurrPal Simulator — catExpressions.js
 * 
 * Procedural 8-Bit Monochrome Pixel-Art Cat Graphics & Blinking Animation Engine.
 * 7 Defined States: Happy, Curious, Excited, Cranky, Sleepy, Thirsty, Celebrate.
 * All graphics are drawn strictly using 128x64 framebuffer primitives (no external images).
 */

class CatExpressions {
  constructor(display) {
    this.d = display;
    this.mood = 'happy';
    this.tick = 0;

    // Blinking animation state
    this.isBlinking = false;
    this.blinkTimer = 0;
    this.nextBlinkTime = 2500;
    this.autoBlink = true;
  }

  setMood(newMood) {
    const validMoods = ['happy', 'curious', 'excited', 'cranky', 'sleepy', 'thirsty', 'celebrate'];
    if (validMoods.includes(newMood.toLowerCase())) {
      this.mood = newMood.toLowerCase();
    }
  }

  triggerBlink() {
    this.isBlinking = true;
    this.blinkTimer = 0;
  }

  update(deltaMs = 16) {
    this.tick++;

    // Automatic organic blink timer (blinks every 2.5 - 4.5 seconds for ~180ms)
    if (this.autoBlink) {
      this.blinkTimer += deltaMs;
      if (!this.isBlinking && this.blinkTimer > this.nextBlinkTime) {
        this.isBlinking = true;
        this.blinkTimer = 0;
      } else if (this.isBlinking && this.blinkTimer > 180) {
        this.isBlinking = false;
        this.blinkTimer = 0;
        this.nextBlinkTime = 2200 + Math.random() * 2500;
      }
    }
  }

  // =========================================================================
  // SPRITE BUILDERS (Reusable procedural pixel-art components)
  // =========================================================================

  /**
   * 1. Curled Loaf Cat (Used for Happy & Sleepy)
   * Base width: ~62px, height: ~28px
   */
  drawLoaf(baseX, baseY, eyesType = 'curved', breathing = true) {
    const d = this.d;
    const yBreath = breathing ? Math.round(Math.sin(this.tick * 0.08) * 1) : 0;
    const y = baseY + yBreath;

    // Left Pointed Ear
    d.setPixel(baseX + 11, y - 8);
    d.drawHLine(baseX + 10, y - 7, 3);
    d.drawHLine(baseX + 9, y - 6, 5);
    d.drawHLine(baseX + 8, y - 5, 7);

    // Right Pointed Ear
    d.setPixel(baseX + 27, y - 8);
    d.drawHLine(baseX + 26, y - 7, 3);
    d.drawHLine(baseX + 25, y - 6, 5);
    d.drawHLine(baseX + 24, y - 5, 7);

    // Head Crown & Perimeter
    d.drawHLine(baseX + 14, y - 4, 11);
    d.drawHLine(baseX + 6, y - 4, 3);
    d.drawHLine(baseX + 30, y - 4, 3);
    d.drawVLine(baseX + 5, y - 3, 11);
    d.drawVLine(baseX + 33, y - 3, 11);

    // Eyes Handling (with Blink override)
    if (this.isBlinking) {
      // Closed flat blink lines --
      d.drawHLine(baseX + 9, y + 1, 5);
      d.drawHLine(baseX + 25, y + 1, 5);
    } else if (eyesType === 'curved') {
      // Happy smiling curved arches ^^
      d.drawHLine(baseX + 10, y, 4);
      d.setPixel(baseX + 9, y + 1);
      d.setPixel(baseX + 14, y + 1);

      d.drawHLine(baseX + 25, y, 4);
      d.setPixel(baseX + 24, y + 1);
      d.setPixel(baseX + 29, y + 1);
    } else if (eyesType === 'flat') {
      // Sleepy resting flat lines
      d.drawHLine(baseX + 9, y + 1, 6);
      d.drawHLine(baseX + 24, y + 1, 6);
    }

    // Nose & Whiskers
    d.setPixel(baseX + 19, y + 2);
    d.setPixel(baseX + 18, y + 4);
    d.setPixel(baseX + 20, y + 4);

    // Left Whiskers
    d.drawHLine(baseX, y + 2, 4);
    d.drawHLine(baseX + 1, y + 5, 3);

    // Right Whiskers
    d.drawHLine(baseX + 34, y + 2, 4);
    d.drawHLine(baseX + 34, y + 5, 3);

    // Curled Loaf Body & Paws
    d.drawHLine(baseX + 8, y + 8, 22);
    d.drawHLine(baseX + 30, y + 4, 25);
    d.drawVLine(baseX + 55, y + 4, 5);
    d.drawHLine(baseX + 12, y + 9, 44);

    // Paws tucked under
    d.drawHLine(baseX + 14, y + 6, 4);
    d.drawHLine(baseX + 21, y + 6, 4);

    // Resting Tail
    d.drawHLine(baseX + 53, y + 7, 7);
    d.drawVLine(baseX + 60, y + 5, 3);
  }

  /**
   * 2. Upright Sitting Cat (Used for Curious, Excited, Cranky, Thirsty)
   * Base width: ~36px, height: ~36px
   */
  drawUpright(x, y, expr = 'curious') {
    const d = this.d;

    // Pointed Triangular Ears
    d.setPixel(x + 5, y - 10);
    d.drawHLine(x + 4, y - 9, 3);
    d.drawHLine(x + 3, y - 8, 5);
    d.drawHLine(x + 2, y - 7, 7);
    d.drawHLine(x + 1, y - 6, 9);

    d.setPixel(x + 23, y - 10);
    d.drawHLine(x + 22, y - 9, 3);
    d.drawHLine(x + 21, y - 8, 5);
    d.drawHLine(x + 20, y - 7, 7);
    d.drawHLine(x + 19, y - 6, 9);

    // Head Outline
    d.drawHLine(x + 9, y - 6, 11);
    d.drawVLine(x, y - 5, 12);
    d.drawVLine(x + 28, y - 5, 12);
    d.drawHLine(x + 5, y + 7, 19); // Chin

    // Whiskers
    d.drawHLine(x - 4, y + 1, 4);
    d.drawHLine(x - 3, y + 4, 3);
    d.drawHLine(x + 29, y + 1, 4);
    d.drawHLine(x + 29, y + 4, 3);

    // Nose
    d.setPixel(x + 14, y + 1);

    // Body & Front Paws
    d.drawVLine(x + 4, y + 8, 12);
    d.drawVLine(x + 24, y + 8, 12);
    d.drawHLine(x + 4, y + 20, 21); // Base seat line

    // Front Paws
    d.drawVLine(x + 11, y + 11, 9);
    d.drawVLine(x + 17, y + 11, 9);
    d.drawHLine(x + 9, y + 19, 4);
    d.drawHLine(x + 16, y + 19, 4);

    // Tail on Right
    if (expr === 'excited') {
      const tailSwing = Math.round(Math.sin(this.tick * 0.22) * 2);
      d.drawVLine(x + 26 + tailSwing, y + 9, 9);
      d.drawHLine(x + 26 + tailSwing, y + 8, 4);
    } else {
      d.drawHLine(x + 25, y + 18, 5);
      d.drawVLine(x + 30, y + 12, 7);
    }

    // Expressions & Facial Features
    if (expr === 'curious') {
      if (this.isBlinking) {
        d.drawHLine(x + 5, y - 1, 6);
        d.drawHLine(x + 18, y - 1, 6);
      } else {
        // Wide alert round eyes
        d.drawRect(x + 5, y - 3, 6, 6, false);
        d.setPixel(x + 7, y - 2); // Highlight
        d.setPixel(x + 8, y - 1);
        d.setPixel(x + 8, y);

        d.drawRect(x + 18, y - 3, 6, 6, false);
        d.setPixel(x + 20, y - 2); // Highlight
        d.setPixel(x + 21, y - 1);
        d.setPixel(x + 21, y);
      }
      // Small open mouth
      d.setPixel(x + 13, y + 3);
      d.setPixel(x + 15, y + 3);
    } else if (expr === 'excited') {
      if (this.isBlinking) {
        d.drawHLine(x + 6, y - 1, 5);
        d.drawHLine(x + 18, y - 1, 5);
      } else {
        // Joyful chevrons > <
        d.setPixel(x + 6, y - 3);
        d.setPixel(x + 7, y - 2);
        d.setPixel(x + 8, y - 1);
        d.setPixel(x + 7, y);
        d.setPixel(x + 6, y + 1);

        d.setPixel(x + 22, y - 3);
        d.setPixel(x + 21, y - 2);
        d.setPixel(x + 20, y - 1);
        d.setPixel(x + 21, y);
        d.setPixel(x + 22, y + 1);
      }
      // Cheerful open smile
      d.drawHLine(x + 12, y + 3, 5);
      d.drawHLine(x + 13, y + 4, 3);
    } else if (expr === 'cranky') {
      if (this.isBlinking) {
        d.drawHLine(x + 6, y, 6);
        d.drawHLine(x + 17, y, 6);
      } else {
        // Angry slanted brows \ /
        d.setPixel(x + 6, y - 3);
        d.setPixel(x + 7, y - 2);
        d.drawHLine(x + 8, y - 1, 3);
        d.drawHLine(x + 7, y, 4);

        d.setPixel(x + 22, y - 3);
        d.setPixel(x + 21, y - 2);
        d.drawHLine(x + 18, y - 1, 3);
        d.drawHLine(x + 18, y, 4);
      }
      // Stern flat frown
      d.drawHLine(x + 12, y + 4, 5);
    } else if (expr === 'thirsty') {
      if (this.isBlinking) {
        d.drawHLine(x + 6, y, 5);
        d.drawHLine(x + 18, y, 5);
      } else {
        // Droopy weary eyes
        d.drawHLine(x + 6, y - 2, 5);
        d.drawHLine(x + 5, y - 1, 3);
        d.setPixel(x + 9, y);

        d.drawHLine(x + 18, y - 2, 5);
        d.drawHLine(x + 21, y - 1, 3);
        d.setPixel(x + 19, y);
      }
      // Small wavy frown
      d.setPixel(x + 13, y + 4);
      d.setPixel(x + 14, y + 3);
      d.setPixel(x + 15, y + 4);
    }
  }

  /**
   * 3. Standing Celebrating Cat (Raised Paws \O/)
   */
  drawCelebrate(x, y) {
    const d = this.d;
    const bounce = Math.round(Math.sin(this.tick * 0.16) * 1.5);
    const curY = y + bounce;

    // Ears
    d.setPixel(x + 5, curY - 10);
    d.drawHLine(x + 4, curY - 9, 3);
    d.drawHLine(x + 3, curY - 8, 5);
    d.drawHLine(x + 2, curY - 7, 7);

    d.setPixel(x + 23, curY - 10);
    d.drawHLine(x + 22, curY - 9, 3);
    d.drawHLine(x + 21, curY - 8, 5);
    d.drawHLine(x + 20, curY - 7, 7);

    // Crown & Outline
    d.drawHLine(x + 9, curY - 6, 11);
    d.drawVLine(x, curY - 5, 11);
    d.drawVLine(x + 28, curY - 5, 11);
    d.drawHLine(x + 4, curY + 6, 21);

    // Cheerful squinting eyes ^^
    if (this.isBlinking) {
      d.drawHLine(x + 6, curY - 1, 5);
      d.drawHLine(x + 18, curY - 1, 5);
    } else {
      d.drawHLine(x + 6, curY - 2, 4);
      d.setPixel(x + 5, curY - 1);
      d.setPixel(x + 10, curY - 1);

      d.drawHLine(x + 19, curY - 2, 4);
      d.setPixel(x + 18, curY - 1);
      d.setPixel(x + 23, curY - 1);
    }

    // Open mouth :D
    d.setPixel(x + 14, curY + 1);
    d.drawHLine(x + 12, curY + 3, 5);
    d.drawHLine(x + 13, curY + 4, 3);

    // Body
    d.drawVLine(x + 6, curY + 7, 14);
    d.drawVLine(x + 22, curY + 7, 14);
    d.drawHLine(x + 6, curY + 21, 17); // feet

    // Raised Paws In Air \ O /
    d.drawHLine(x - 5, curY - 2, 4);
    d.drawVLine(x - 2, curY - 2, 9);
    d.drawHLine(x - 6, curY - 3, 4);

    d.drawHLine(x + 29, curY - 2, 4);
    d.drawVLine(x + 30, curY - 2, 9);
    d.drawHLine(x + 30, curY - 3, 4);
  }

  // =========================================================================
  // SCENE RENDERER
  // =========================================================================

  render() {
    const d = this.d;
    this.update();

    // Top Header Banner
    d.drawBitmap(6, 4, d.icons.paw);
    d.drawText(20, 3, 'PURRPAL');
    d.drawBitmap(114, 4, d.icons.paw);
    d.drawHLine(0, 12, d.width);

    // Render active expression
    switch (this.mood) {
      case 'happy':
        this.drawLoaf(32, 38, 'curved', true);
        d.drawBitmap(16, 18, d.icons.sparkle);
        d.drawBitmap(84, 22, d.icons.heart);
        d.drawBitmap(74, 30, d.icons.sparkle);
        d.drawText(30, 54, 'CALM & COZY');
        break;

      case 'curious':
        this.drawUpright(48, 30, 'curious');
        d.drawBitmap(18, 20, d.icons.sparkle);
        d.drawText(86, 20, '!?');
        d.drawText(46, 54, 'HMMM?');
        break;

      case 'excited':
        this.drawUpright(48, 28, 'excited');
        // Radiating joy rays \ ! /
        d.drawHLine(58, 14, 3);
        d.setPixel(53, 16);
        d.setPixel(65, 16);
        d.drawBitmap(20, 24, d.icons.sparkle);
        d.drawBitmap(92, 24, d.icons.sparkle);
        d.drawText(50, 54, 'YAY!');
        break;

      case 'cranky':
        this.drawUpright(48, 30, 'cranky');
        // Anime anger vein mark 💢
        d.drawHLine(88, 20, 7);
        d.drawHLine(88, 23, 7);
        d.drawVLine(90, 18, 7);
        d.drawVLine(93, 18, 7);
        d.drawText(48, 54, 'HMPH!');
        break;

      case 'sleepy':
        this.drawLoaf(32, 38, 'flat', true);
        d.drawBitmap(16, 20, d.icons.sparkle);
        // Floating Zs with rising animation
        const zRising = Math.floor((this.tick * 0.1) % 6);
        d.drawText(74, 32 - zRising, 'z');
        d.drawText(84, 25 - zRising, 'Z');
        d.drawText(95, 17 - zRising, 'Z');
        d.drawText(24, 54, 'TIME TO REST...');
        break;

      case 'thirsty':
        this.drawUpright(42, 30, 'thirsty');
        d.drawBitmap(88, 18, d.icons.drop);
        // Water Glass Icon with fill level
        d.drawRect(86, 36, 10, 13, false);
        d.drawHLine(88, 43, 6);
        d.drawHLine(88, 44, 6);
        d.drawHLine(88, 45, 6);
        d.drawHLine(88, 46, 6);
        d.drawText(28, 54, 'DRINK WATER!');
        break;

      case 'celebrate':
        this.drawCelebrate(48, 30);
        d.drawBitmap(92, 18, d.icons.heart);
        d.drawBitmap(18, 22, d.icons.sparkle);
        d.drawText(32, 54, 'YOU DID IT!');
        break;
    }
  }
}

window.CatExpressions = CatExpressions;
