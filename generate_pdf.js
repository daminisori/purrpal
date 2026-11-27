const fs = require('fs');

class PDFBuilder {
  constructor() {
    this.pages = [];
    this.currentPage = null;
    this.fonts = {
      'F1': 'Helvetica',
      'F2': 'Helvetica-Bold',
      'F3': 'Helvetica-Oblique',
      'F4': 'Courier',
      'F5': 'Courier-Bold'
    };
  }

  addPage() {
    this.currentPage = {
      stream: [],
      y: 790,
      pageNumber: this.pages.length + 1
    };
    this.pages.push(this.currentPage);
    return this.currentPage;
  }

  checkPageBreak(neededSpace) {
    if (this.currentPage.y - neededSpace < 50) {
      this.addPage();
    }
  }

  addHeaderFooter() {
    for (let p of this.pages) {
      p.stream.push('0.75 0.75 0.75 RG 0.5 w');
      p.stream.push('50 805 m 545 805 l S');
      p.stream.push('BT /F3 8 Tf 0.35 0.35 0.35 rg 50 810 Td (Desk Cat Companion - Refined Project Brief | COMET Ideathon 1.0) Tj ET');
      
      p.stream.push('50 45 m 545 45 l S');
      let pageStr = `Page ${p.pageNumber} of ${this.pages.length}`;
      p.stream.push(`BT /F1 8 Tf 0.35 0.35 0.35 rg 500 35 Td (${pageStr}) Tj ET`);
      p.stream.push('BT /F3 8 Tf 0.35 0.35 0.35 rg 50 35 Td (CONFIDENTIAL - Damini Sori | IIIT Naya Raipur) Tj ET');
    }
  }

  drawTitle(text, subtitle) {
    this.checkPageBreak(70);
    let p = this.currentPage;
    p.stream.push(`BT /F2 19 Tf 0.10 0.22 0.52 rg 50 ${p.y} Td (${this.escape(text)}) Tj ET`);
    p.y -= 19;
    if (subtitle) {
      p.stream.push(`BT /F3 10.5 Tf 0.35 0.35 0.35 rg 50 ${p.y} Td (${this.escape(subtitle)}) Tj ET`);
      p.y -= 17;
    }
    p.stream.push(`0.10 0.22 0.52 RG 2 w 50 ${p.y} m 545 ${p.y} l S`);
    p.y -= 14;
  }

  drawHeading(text) {
    this.checkPageBreak(40);
    let p = this.currentPage;
    p.y -= 7;
    p.stream.push(`BT /F2 12.5 Tf 0.12 0.23 0.50 rg 50 ${p.y} Td (${this.escape(text)}) Tj ET`);
    p.y -= 4;
    p.stream.push(`0.82 0.86 0.95 RG 1 w 50 ${p.y} m 545 ${p.y} l S`);
    p.y -= 11;
  }

  drawSubheading(text) {
    this.checkPageBreak(25);
    let p = this.currentPage;
    p.y -= 3;
    p.stream.push(`BT /F2 10 Tf 0.2 0.2 0.2 rg 50 ${p.y} Td (${this.escape(text)}) Tj ET`);
    p.y -= 13;
  }

  drawParagraph(text, font = 'F1', size = 9, color = '0.2 0.2 0.2', indent = 50) {
    let p = this.currentPage;
    let maxChars = Math.floor((545 - indent) / (size * 0.50));
    let words = text.split(' ');
    let lines = [];
    let currentLine = '';

    for (let w of words) {
      if ((currentLine + ' ' + w).trim().length <= maxChars) {
        currentLine = (currentLine + ' ' + w).trim();
      } else {
        lines.push(currentLine);
        currentLine = w;
      }
    }
    if (currentLine) lines.push(currentLine);

    this.checkPageBreak(lines.length * (size + 3) + 4);
    p = this.currentPage;
    for (let line of lines) {
      p.stream.push(`BT /${font} ${size} Tf ${color} rg ${indent} ${p.y} Td (${this.escape(line)}) Tj ET`);
      p.y -= (size + 3);
    }
    p.y -= 3;
  }

  drawBullet(text, level = 1) {
    let indent = level === 1 ? 62 : 75;
    let bulletChar = level === 1 ? '-' : '*';
    this.drawParagraph(`${bulletChar}  ${text}`, 'F1', 8.5, '0.2 0.2 0.2', indent);
  }

  drawBox(title, lines, bgColor = '0.96 0.97 1.0', borderColor = '0.70 0.80 0.95') {
    let boxHeight = lines.length * 12.5 + (title ? 22 : 12);
    this.checkPageBreak(boxHeight + 8);
    let p = this.currentPage;

    p.stream.push(`${borderColor} RG ${bgColor} rg 0.75 w`);
    p.stream.push(`50 ${p.y - boxHeight} 495 ${boxHeight} re B`);

    let curY = p.y - 13;
    if (title) {
      p.stream.push(`BT /F2 9 Tf 0.1 0.2 0.5 rg 60 ${curY} Td (${this.escape(title)}) Tj ET`);
      curY -= 13;
    }

    for (let l of lines) {
      p.stream.push(`BT /F4 8.5 Tf 0.15 0.15 0.15 rg 60 ${curY} Td (${this.escape(l)}) Tj ET`);
      curY -= 12.5;
    }
    p.y -= (boxHeight + 7);
  }

  drawTable(headers, rows, colWidths) {
    let rowHeight = 15;
    let totalHeight = (rows.length + 1) * rowHeight;
    this.checkPageBreak(totalHeight + 8);
    let p = this.currentPage;

    let startX = 50;
    let curY = p.y;

    p.stream.push('0.12 0.22 0.48 rg 50 ' + (curY - rowHeight) + ' 495 ' + rowHeight + ' re f');

    let curX = startX;
    for (let i = 0; i < headers.length; i++) {
      p.stream.push(`BT /F2 8 Tf 1 1 1 rg ${curX + 3} ${curY - 10.5} Td (${this.escape(headers[i])}) Tj ET`);
      curX += colWidths[i];
    }
    curY -= rowHeight;

    for (let r = 0; r < rows.length; r++) {
      this.checkPageBreak(rowHeight);
      p = this.currentPage;
      if (p.y !== curY && r > 0) curY = p.y;

      let bg = r % 2 === 0 ? '0.96 0.97 1.0' : '1 1 1';
      p.stream.push(`${bg} rg 50 ${curY - rowHeight} 495 ${rowHeight} re f`);
      p.stream.push('0.85 0.85 0.85 RG 0.5 w 50 ' + (curY - rowHeight) + ' 495 ' + rowHeight + ' re S');

      curX = startX;
      for (let c = 0; c < rows[r].length; c++) {
        p.stream.push(`BT /F1 7.5 Tf 0.2 0.2 0.2 rg ${curX + 3} ${curY - 10.5} Td (${this.escape(rows[r][c])}) Tj ET`);
        curX += colWidths[c];
      }
      curY -= rowHeight;
      p.y = curY;
    }
    p.y -= 7;
  }

  escape(str) {
    if (!str) return '';
    return str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  buildPDF(outputPath) {
    this.addHeaderFooter();

    let objects = [];
    let offsets = [];

    objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    let kids = this.pages.map((p, idx) => `${idx + 4} 0 R`).join(' ');
    objects.push(`2 0 obj\n<< /Type /Pages /Kids [${kids}] /Count ${this.pages.length} >>\nendobj\n`);

    let fontsObj = '3 0 obj\n<<\n';
    for (let [k, v] of Object.entries(this.fonts)) {
      fontsObj += `  /${k} << /Type /Font /Subtype /Type1 /BaseFont /${v} >>\n`;
    }
    fontsObj += '>>\nendobj\n';
    objects.push(fontsObj);

    let contentObjStartIndex = 4 + this.pages.length;
    for (let i = 0; i < this.pages.length; i++) {
      let pageObjNum = 4 + i;
      let contentObjNum = contentObjStartIndex + i;
      objects.push(`${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents ${contentObjNum} 0 R /Resources << /Font 3 0 R >> >>\nendobj\n`);
    }

    for (let i = 0; i < this.pages.length; i++) {
      let contentObjNum = contentObjStartIndex + i;
      let streamData = this.pages[i].stream.join('\n');
      let streamLen = Buffer.byteLength(streamData);
      objects.push(`${contentObjNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamData}\nendstream\nendobj\n`);
    }

    let header = '%PDF-1.4\n';
    let currentOffset = Buffer.byteLength(header);

    let body = '';
    for (let obj of objects) {
      offsets.push(currentOffset);
      body += obj;
      currentOffset += Buffer.byteLength(obj);
    }

    let startXref = currentOffset;
    let totalObjs = objects.length + 1;
    let xref = `xref\n0 ${totalObjs}\n0000000000 65535 f \n`;
    for (let off of offsets) {
      xref += off.toString().padStart(10, '0') + ' 00000 n \n';
    }

    let trailer = `trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    fs.writeFileSync(outputPath, header + body + xref + trailer);
    console.log(`Successfully generated PDF: ${outputPath} (${fs.statSync(outputPath).size} bytes)`);
  }
}

// Generate the Refined Project Brief with OLED Display
const doc = new PDFBuilder();

// ================= PAGE 1 =================
doc.addPage();
doc.drawTitle('Desk Cat Companion (PurrPal)', 'Touchless, Context-Aware Ergonomic OLED Habit Pet | COMET Ideathon 1.0');

doc.drawSubheading('Project Identity & Team Details');
doc.drawTable(
  ['Parameter', 'Specification Details'],
  [
    ['Project Title', 'Desk Cat Companion (PurrPal) - Animated OLED Edition'],
    ['Owner / Builder', 'Damini Sori, final-year B.Tech (CS/IT), IIIT Naya Raipur (Solo)'],
    ['Event / Venue', 'COMET Ideathon 1.0 (Hardware Category), ACAD Building, Nov 2026'],
    ['Hardware Scope', 'ESP8266 NodeMCU, 0.96 inch I2C SSD1306 OLED, APDS-9960, PIR Sensor, Buzzer'],
    ['Total Cost / Budget', '0 INR (100% issued from institute IoT Lab inventory)'],
    ['Build Window', '5 working days from issuance of components']
  ],
  [140, 355]
);

doc.drawHeading('1. Executive Summary & Problem Statement');
doc.drawParagraph(
  'Phone-based habit trackers fail because the smartphone is the primary engine of modern distraction. Notifications are dismissed impulsively, and apps force the user into digital context switching. Desk Cat Companion is an ambient, offline physical desk pet that tracks habits (hydration, 20-20-20 eye rests, posture breaks) using touchless optical gestures and passive desk presence detection.'
);
doc.drawParagraph(
  'Featuring a 0.96-inch OLED screen driven by the FluxGarage RoboEyes library, the cat animates with fluid, lifelike expressions (blinking, glancing at tasks, sleeping, purring). The device operates completely offline with an air-gapped, zero-cloud architecture.'
);

doc.drawHeading('2. Final Hardware Bill of Materials (100% Lab Inventory)');
doc.drawParagraph('Every component below is available to issue from the IIIT Naya Raipur IoT Lab:');
doc.drawTable(
  ['Component', 'Model / Spec', 'Role in Project', 'Lab Stock / Status'],
  [
    ['Microcontroller', 'ESP8266 NodeMCU (12-E)', 'Master controller, Wi-Fi SoftAP, FSM', 'Available (63 in stock)'],
    ['Display', '0.96 in SSD1306 OLED (I2C)', 'Animated RoboEyes, task & progress UI', 'Available to issue'],
    ['Gesture Sensor', 'APDS-9960 (I2C module)', '4-way optical swipe (U/D/L/R) & hover', 'Available to issue'],
    ['Presence Sensor', 'PIR Sensor (HC-SR501/AM312)', 'Desk presence, ergonomics, sleep/wake', 'Available to issue'],
    ['Audio Feedback', 'Active Buzzer (3.3V-5V)', 'Purrs, meows, task completion chimes', 'Available (130 in stock)'],
    ['Manual Input', 'Tactile Push Button (6mm)', 'Hardware emergency reset / manual log', 'Available (270 in stock)'],
    ['Wiring / Power', 'Breadboard + Jumpers + USB', 'Circuit prototyping and 5V USB power', 'Available in IoT Lab']
  ],
  [95, 125, 185, 90]
);

// ================= PAGE 2 =================
doc.addPage();
doc.drawHeading('3. Complete Electrical Pinout & Schematic Mapping');
doc.drawParagraph(
  'The architecture maximizes the ESP8266 by chaining both the SSD1306 OLED (address 0x3C) and APDS-9960 (address 0x39) on the hardware I2C bus (D1/D2). Both devices run natively on 3.3V with zero address conflict.'
);

doc.drawTable(
  ['ESP8266 Pin', 'GPIO', 'Connected Device', 'Pin on Device', 'Electrical & Logic Notes'],
  [
    ['D1', 'GPIO 5', 'OLED (SSD1306) & APDS-9960', 'SCL / SCL', 'Shared I2C Clock (Native Hardware bus)'],
    ['D2', 'GPIO 4', 'OLED (SSD1306) & APDS-9960', 'SDA / SDA', 'Shared I2C Data (Native Hardware bus)'],
    ['D5', 'GPIO 14', 'PIR Motion Sensor', 'OUT', 'Digital Input (High = Motion / Desk Active)'],
    ['D6', 'GPIO 12', 'APDS-9960 Sensor', 'INT', 'Hardware Interrupt for zero-latency gesture trigger'],
    ['D0', 'GPIO 16', 'Active Buzzer', 'Signal (+)', 'High = sound trigger (Purr / Meow / Chimes)'],
    ['D7', 'GPIO 13', 'Tactile Push Button', 'Leg 1 (to GND)', 'Configured with INPUT_PULLUP for manual reset'],
    ['3V3', '3.3V Rail', 'OLED VCC & APDS-9960 VCC', 'VCC / VCC', 'Regulated 3.3V rail powers both I2C devices'],
    ['VIN / VU', '5.0V Rail', 'PIR Sensor VCC', 'VCC', 'Powered directly from 5V USB input rail'],
    ['GND', 'Common GND', 'All Modules GND', 'GND', 'Common ground reference for all components']
  ],
  [65, 45, 125, 80, 180]
);

doc.drawHeading('4. 128x64 OLED Layout & RoboEyes Animation Engine');
doc.drawParagraph(
  'The SSD1306 OLED runs the FluxGarage RoboEyes library for smooth procedural eye animations. The top portion (y: 0 to 44) renders animated eyes and mood expressions, while the lower portion (y: 45 to 64) displays active habit tracking:'
);

doc.drawBox(
  '128x64 OLED Screen Composition',
  [
    '+---------------------------------------------------+',
    '|                 ^             ^                   |  <-- Cat ears (drawn via Adafruit GFX)',
    '|               (  O           O  )                 |  <-- RoboEyes (Blinking, Looking L/R)',
    '|                                                   |',
    '| ------------------------------------------------- |  <-- Divider line',
    '|  WATER  [=======>     ]  3/8   14:20              |  <-- Active Habit, Progress Bar, Clock',
    '+---------------------------------------------------+'
  ]
);

doc.drawSubheading('RoboEyes Mood & Animation Matrix');
doc.drawTable(
  ['Mood State', 'Eye Expression (RoboEyes)', 'Trigger Condition', 'Buzzer Behavior', 'Screen Dialogue / Subtitle'],
  [
    ['Happy (Default)', 'Round pupils, smooth blinks', 'Habits on track, seated', 'Occasional silent blink', 'Doing great, human!'],
    ['Looking Left/Right', 'Pupils track swipe direction', 'Gesture Swipe Left / Right', 'Subtle click', 'Switches active habit'],
    ['Excited / Petting', 'Curved arches (smile) + hearts', 'Swipe UP or Hover close', 'Low frequency purr tone', '*Purrrr... +1 Done!*'],
    ['Thirsty / Nudge', 'Droopy half-closed eyelids', '> 90 min habit overdue', 'Soft 2-tone meow drop', 'Plz drink water ;_;'],
    ['Sleepy / Idle', 'Closed horizontal slit lines', 'PIR inactive > 10 mins', 'Silent, OLED dimmed', 'Human away. Sleeping...'],
    ['Curious / Welcome', 'Wide alert eyes (dilated)', 'PIR motion after sleep', 'Two-note greeting chime', 'Welcome back! Ready?'],
    ['Cranky (Ergo Alert)', 'Narrow stern glare', 'Seated > 50 min continuously', 'Insistent rhythm chime', 'Stretch! Move around!'],
    ['Celebrate / Win', 'Star sparkle eyes + confetti', 'All 5 daily targets reached', '8-bit victory melody', 'ALL GOALS MET! WINNER!']
  ],
  [85, 95, 105, 95, 115]
);

// ================= PAGE 3 =================
doc.addPage();
doc.drawHeading('5. Touchless Gesture Vocabulary (APDS-9960)');
doc.drawParagraph(
  'The APDS-9960 uses four directional infrared photodiodes and internal state-machine processing to recognize unambiguous directional gestures:'
);

doc.drawBullet('Swipe Right: Advance to the next task in the carousel (Water -> 20-20-20 Eyes -> Posture). Eyes glance right.');
doc.drawBullet('Swipe Left: Return to the previous habit in the task carousel. Eyes glance left.');
doc.drawBullet('Swipe UP (The Dedicated "Done" Gesture): Increments active task (+1), triggers celebration purr, flashes heart icons, and recalculates daily completion.');
doc.drawBullet('Hover Close (~1.5s): "Pet the cat" or acknowledge and silence an active ergonomic stretch/drink alert.');
doc.drawBullet('Swipe Down: Displays the Daily Statistics Summary Card (total habits completed, sitting hours, daily streak).');

doc.drawHeading('6. Zero-Cloud Task Configuration Portal (Captive Portal)');
doc.drawParagraph(
  'No third-party app or router connection is required. The ESP8266 broadcasts its own standalone Access Point and Captive Portal, guaranteeing 100% demo stability under congested campus Wi-Fi conditions:'
);

doc.drawBullet('Access Point Credentials: SSID "DeskCat-Companion" | WPA2 Password "meow1234".');
doc.drawBullet('Captive Portal Automation: Connecting triggers the smartphone OS "Sign in to network" prompt, immediately serving http://192.168.4.1 without manual URL entry.');
doc.drawBullet('Automatic Time Sync: Background client JS automatically transmits current phone time (new Date()) to ESP8266, eliminating the need for an external DS3231 RTC clock.');
doc.drawBullet('Quick-Add Habit Presets: 1-tap buttons for common student habits (Water, 20-20-20 Eyes, Posture Stretch, Pomodoro) plus custom names (up to 12 chars).');
doc.drawBullet('Non-Volatile Storage: Task profiles, daily targets, and streaks persist across power cuts using ESP8266 internal EEPROM / LittleFS.');

doc.drawHeading('7. COMET Ideathon 5-Day Execution Roadmap');
doc.drawTable(
  ['Day', 'Core Focus & Deliverables', 'Completion Verification Criteria'],
  [
    ['Day 1', 'Component Issuance & Base Hardware Verification', 'OLED displays RoboEyes demo; APDS-9960 prints Raw Gestures to Serial.'],
    ['Day 2', 'Gesture Engine & RoboEyes State Machine Integration', 'Swipe L/R switches tasks & moves pupils; Swipe UP increments counter & purrs.'],
    ['Day 3', 'PIR Motion Sensor & Ergonomic Presence Logic', 'Cat sleeps after 10m idle; Cranky glare alert triggers on 50m sitting.'],
    ['Day 4', 'Captive Portal Web Server & Auto-Time Sync', 'Phone connects, syncs time, updates tasks in EEPROM; midnight reset.'],
    ['Day 5', 'Cardboard Desk Enclosure, Pitch Deck & Demo Rehearsal', 'Three flawless end-to-end runs; 8-slide presentation & backup video.']
  ],
  [45, 230, 220]
);

doc.drawHeading('8. Pitch & Judging Criteria Strategy (55 Marks Total)');
doc.drawTable(
  ['Criterion', 'Marks', 'How This Refined Build Wins Maximum Score'],
  [
    ['Creativity of Idea', '10', 'Reframed from a passive pet into an active ergonomic companion with animated RoboEyes and touchless optical gestures.'],
    ['Presentation Ability', '15', 'Problem-first hook (phone distraction vs ambient hardware), 30-second live demo, pre-recorded backup video.'],
    ['Research & Depth', '15', 'Explain APDS-9960 optical photodiode phase difference, non-blocking millis() FSM, and passive ergonomic presence analytics.'],
    ['Prototype / Architecture', '15', 'Fully demonstrable physical prototype, smooth procedural OLED animations, zero cloud dependence, and clean breadboard pinout.']
  ],
  [110, 35, 350]
);

const outputPath = 'C:\\Users\\Damini sori\\ideathon cat\\Desk_Cat_Companion_Refined_Project_Brief.pdf';
doc.buildPDF(outputPath);
