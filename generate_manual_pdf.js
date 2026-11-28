const fs = require('fs');

class OnePageManualPDF {
  constructor() {
    this.stream = [];
    this.y = 800; // A4 height = 841.89 pt, top margin ~42 pt
    this.fonts = {
      F1: 'Helvetica',
      F2: 'Helvetica-Bold',
      F3: 'Helvetica-Oblique',
      F4: 'Courier-Bold'
    };
  }

  escape(str) {
    if (!str) return '';
    return String(str).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  drawBanner() {
    // Deep Navy rounded-feel header bar
    this.stream.push('0.06 0.11 0.24 rg 36 756 523 58 re f');
    this.stream.push('0.96 0.71 0.27 RG 2 w 36 756 m 559 756 l S');
    this.stream.push(`BT /F2 17 Tf 1 1 1 rg 48 792 Td (${this.escape('PurrPal - 1-Page Gesture & Interaction User Manual')}) Tj ET`);
    this.stream.push(`BT /F1 8.5 Tf 0.85 0.90 0.98 rg 48 776 Td (${this.escape('ESP8266 NodeMCU | SSD1306 OLED (0x3C) | APDS-9960 Optical & IR (0x39) | PIR Sentinel (D0 / GPIO 16)')}) Tj ET`);
    this.stream.push(`BT /F2 8.5 Tf 0.96 0.71 0.27 rg 48 764 Td (${this.escape('Offline Portal: Wi-Fi "PurrPal-Cat" (192.168.4.1)   |   Live Web Studio: purrpal-studio.vercel.app')}) Tj ET`);
    this.y = 740;
  }

  drawSectionHeader(num, title) {
    this.stream.push('0.93 0.95 0.99 rg 36 ' + (this.y - 16) + ' 523 17 re f');
    this.stream.push('0.10 0.22 0.50 RG 1 w 36 ' + (this.y - 16) + ' m 36 ' + (this.y + 1) + ' l S');
    this.stream.push(`BT /F2 10.5 Tf 0.08 0.16 0.38 rg 44 ${this.y - 11.5} Td (${this.escape(`${num}. ${title}`)}) Tj ET`);
    this.y -= 23;
  }

  drawTable(headers, rows, colWidths, rowH = 19) {
    const startX = 36;
    const totalW = colWidths.reduce((a, b) => a + b, 0);

    // Header row
    this.stream.push(`0.10 0.18 0.40 rg ${startX} ${this.y - rowH} ${totalW} ${rowH} re f`);
    let cx = startX;
    for (let i = 0; i < headers.length; i++) {
      this.stream.push(`BT /F2 8.5 Tf 1 1 1 rg ${cx + 6} ${this.y - 13} Td (${this.escape(headers[i])}) Tj ET`);
      cx += colWidths[i];
    }
    this.y -= rowH;

    // Body rows
    for (let r = 0; r < rows.length; r++) {
      const bg = r % 2 === 0 ? '0.98 0.98 1.0' : '1 1 1';
      this.stream.push(`${bg} rg ${startX} ${this.y - rowH} ${totalW} ${rowH} re f`);
      this.stream.push(`0.85 0.88 0.93 RG 0.5 w ${startX} ${this.y - rowH} ${totalW} ${rowH} re S`);
      cx = startX;
      for (let c = 0; c < rows[r].length; c++) {
        const font = c === 0 ? 'F2' : 'F1';
        const color = c === 0 ? '0.08 0.16 0.38' : '0.18 0.20 0.25';
        this.stream.push(`BT /${font} 8.2 Tf ${color} rg ${cx + 6} ${this.y - 13} Td (${this.escape(rows[r][c])}) Tj ET`);
        cx += colWidths[c];
      }
      this.y -= rowH;
    }
    this.y -= 12;
  }

  drawCalloutCards(leftTitle, leftLines, rightTitle, rightLines, cardH = 122) {
    const w = 255;
    const gap = 13;
    const leftX = 36;
    const rightX = 36 + w + gap;

    const drawOne = (x, title, lines, fillRgb, borderRgb) => {
      this.stream.push(`${borderRgb} RG ${fillRgb} rg 1 w ${x} ${this.y - cardH} ${w} ${cardH} re B`);
      this.stream.push(`BT /F2 9.5 Tf 0.08 0.16 0.38 rg ${x + 10} ${this.y - 16} Td (${this.escape(title)}) Tj ET`);
      let ly = this.y - 31;
      for (const line of lines) {
        const isBold = line.startsWith('* ');
        const txt = isBold ? line.slice(2) : line;
        this.stream.push(`BT /${isBold ? 'F2' : 'F1'} 8.1 Tf 0.18 0.20 0.25 rg ${x + 10} ${ly} Td (${this.escape(txt)}) Tj ET`);
        ly -= 12.2;
      }
    };

    drawOne(leftX, leftTitle, leftLines, '0.96 0.98 1.0', '0.68 0.78 0.94');
    drawOne(rightX, rightTitle, rightLines, '1.0 0.98 0.93', '0.92 0.72 0.30');
    this.y -= (cardH + 12);
  }

  drawBox(title, lines, bg = '0.96 0.97 0.99', border = '0.78 0.82 0.90') {
    const h = 24 + lines.length * 13;
    this.stream.push(`${border} RG ${bg} rg 0.8 w 36 ${this.y - h} 523 ${h} re B`);
    this.stream.push(`BT /F2 9.2 Tf 0.08 0.16 0.38 rg 46 ${this.y - 15} Td (${this.escape(title)}) Tj ET`);
    let ly = this.y - 29;
    for (const line of lines) {
      this.stream.push(`BT /F1 8.2 Tf 0.18 0.20 0.25 rg 46 ${ly} Td (${this.escape(line)}) Tj ET`);
      ly -= 13;
    }
    this.y -= (h + 10);
  }

  save(outputPath) {
    if (this.y < 38) {
      throw new Error(`Layout overflowed 1 page! Final y=${this.y}`);
    }
    // Footer
    this.stream.push('0.80 0.84 0.90 RG 0.5 w 36 38 m 559 38 l S');
    this.stream.push(`BT /F3 8 Tf 0.40 0.42 0.48 rg 36 26 Td (${this.escape('PurrPal Gesture Quick-Reference Manual (1 Page)  |  Damini Sori - IIIT Naya Raipur  |  COMET Ideathon 1.0')}) Tj ET`);
    this.stream.push('BT /F2 8 Tf 0.40 0.42 0.48 rg 515 26 Td (Page 1 of 1) Tj ET');

    const streamData = this.stream.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [4 0 R] /Count 1 >>\nendobj\n',
      `3 0 obj\n<<\n` +
        Object.entries(this.fonts)
          .map(([k, v]) => `  /${k} << /Type /Font /Subtype /Type1 /BaseFont /${v} >>`)
          .join('\n') +
        '\n>>\nendobj\n',
      '4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents 5 0 R /Resources << /Font 3 0 R >> >>\nendobj\n',
      `5 0 obj\n<< /Length ${Buffer.byteLength(streamData)} >>\nstream\n${streamData}\nendstream\nendobj\n`
    ];

    const header = '%PDF-1.4\n';
    let offset = Buffer.byteLength(header);
    const offsets = [];
    let body = '';
    for (const obj of objects) {
      offsets.push(offset);
      body += obj;
      offset += Buffer.byteLength(obj);
    }
    const startXref = offset;
    const totalObjs = objects.length + 1;
    let xref = `xref\n0 ${totalObjs}\n0000000000 65535 f \n`;
    for (const off of offsets) {
      xref += off.toString().padStart(10, '0') + ' 00000 n \n';
    }
    const trailer = `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    fs.writeFileSync(outputPath, header + body + xref + trailer);
    console.log(`Generated strictly 1-page PDF: ${outputPath} (${fs.statSync(outputPath).size} bytes, bottom y=${this.y})`);
  }
}

const pdf = new OnePageManualPDF();
pdf.drawBanner();

pdf.drawSectionHeader('1', 'APDS-9960 MID-AIR HAND GESTURES (Hold palm 3-15 cm above sensor)');
pdf.drawTable(
  ['Gesture', 'Exact Hand Motion', 'OLED & Companion Result'],
  [
    ['1x Quick Wave', '1 pass over sensor (60 - 600 ms)', 'Logs +1 on selected habit, +10 Bond XP & Winks (Celebrates at 100%)'],
    ['2x Double Wave', 'High-Five (2 passes, 0.25 - 1.1 s)', 'Flips OLED screen: Cat View <-> 3-Habit Dashboard'],
    ['3x Triple Wave', '3 quick waves in a row', 'Launches "Catch the Treat" 20-second Break Mini-Game!'],
    ['Short Palm Hover', 'Hold palm steady (0.7 - 1.7 s)', 'Touchless Petting: Love eyes (<3), +5 Bond XP (or Wakes if sleeping)'],
    ['Long Palm Cover', 'Cover sensor continuously (> 1.8 s)', 'Peek-a-Boo Nap: Enters Sleepy (zZZ) mode until next wave/hover']
  ],
  [105, 165, 253],
  20
);

pdf.drawSectionHeader('2', '"CATCH THE TREAT" BREAK MINI-GAME (100% Gesture Control - Zero Manual Buttons)');
pdf.drawCalloutCards(
  'On Real Hardware (APDS-9960 OLED)',
  [
    '* 1. Start: Wave 3x quickly over APDS-9960.',
    '   OLED shows FISH:0 (left) & 20s timer (right).',
    '* 2. Steer Mid-Air: Hold open palm 2-15 cm up:',
    '   - Raise palm higher  -> Cat glides LEFT',
    '   - Lower palm closer -> Cat glides RIGHT',
    '* 3. Score: Fish = +1 pt | Star = +3 pts.',
    '   Ends with BREAK OVER & +2x Bond XP bonus!',
    '* 4. Exit Early: Cover sensor close for 1.5 s.'
  ],
  'On PurrPal Studio (purrpal-studio.vercel.app)',
  [
    '* 1. Open Web Studio & click "Fish Game".',
    '* 2. Choose your hands-free gesture mode:',
    '   - Click "Hand Camera": Wave in front of your',
    '     webcam to steer cat via local motion tracking.',
    '   - Hover across OLED canvas: Optical air beam.',
    '   - Use APDS Gestures card (< / > swipe rig).',
    '* 3. Zero keyboard arrows or Left/Right buttons!',
    '   Syncs live to ESP8266 over USB / Wi-Fi Bridge.'
  ],
  130
);

pdf.drawSectionHeader('3', 'PIR DESK SENTINEL (D0 / GPIO 16) - AUTOMATIC PRESENCE & FOCUS GUARD');
pdf.drawTable(
  ['PIR Sensor State', 'Trigger Condition', 'Cat Mood & Wellness Response'],
  [
    ['At Desk (PIR HIGH)', 'Continuous sitting > 50 minutes', 'Triggers Cranky (>_<) posture reminder to stretch & hydrate'],
    ['Left Seat (Normal)', 'No desk motion for > 30 seconds', 'Quietly enters Sleepy (zZZ) loaf mode; wakes on your return'],
    ['Left Seat (Study Mode)', 'Away > 10 s during Focus Timer', 'STUDY GUARD: Cat turns Cranky (>_<) until you return to seat!']
  ],
  [120, 155, 248],
  20
);

pdf.drawSectionHeader('4', 'TACTILE BUTTON (D7), OFFLINE PORTAL (192.168.4.1) & CALIBRATION TIPS');
pdf.drawBox(
  'Quick Reference Controls & Lighting Setup',
  [
    '- Short Press (< 0.8 s) on D7 Button: Dismiss Cranky posture alert, or cycle active habit (WATER -> EYE REST -> POSTURE).',
    '- Long Press (>= 0.8 s) on D7 Button: Flip OLED between Cat View and Habits Dashboard.',
    '- Custom Pet Name & Focus Timer: Join Wi-Fi "PurrPal-Cat" -> 192.168.4.1 -> enter name for wave intro ("HI! I\'M MOCHI!").',
    '- Best Gesture Accuracy: Keep hand clear of APDS-9960 at power-on (auto-gains 4x/16x/64x); tap "Recalibrate APDS" if lights change.'
  ]
);

pdf.drawSectionHeader('5', '11 OLED MOOD EXPRESSIONS & HARDWARE PINOUT');
pdf.drawBox(
  'Emotive States (Moods 0-10) & ESP8266 NodeMCU Wiring',
  [
    '- Positive & Reward Moods: Happy (default), Curious (glance), Excited (>w<), Love (heart eyes), Wink (+1), Celebrate (100% / game end).',
    '- Wellness & Interactive: Self-Intro ("HI! I\'M <NAME>!"), Study (Pomodoro glasses), Cranky (>_<), Sleepy (zZZ), Thirsty (water cup).',
    '- Hardware Pin Map: D1/GPIO5 = SCL | D2/GPIO4 = SDA (OLED 0x3C + APDS-9960 0x39) | D0/GPIO16 = PIR | D6/GPIO12 = INT | D7/GPIO13 = Button.'
  ],
  '0.95 0.99 0.97',
  '0.55 0.78 0.68'
);

pdf.save('PurrPal_Gesture_User_Manual.pdf');
