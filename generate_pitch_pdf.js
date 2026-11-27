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
      p.stream.push('BT /F3 8 Tf 0.35 0.35 0.35 rg 50 810 Td (Desk Cat Companion - Pitch Script & Judge Q&A Defense Guide | COMET Ideathon 1.0) Tj ET');
      
      p.stream.push('50 45 m 545 45 l S');
      let pageStr = `Page ${p.pageNumber} of ${this.pages.length}`;
      p.stream.push(`BT /F1 8 Tf 0.35 0.35 0.35 rg 500 35 Td (${pageStr}) Tj ET`);
      p.stream.push('BT /F3 8 Tf 0.35 0.35 0.35 rg 50 35 Td (PITCH & DEFENSE HANDBOOK - Damini Sori | IIIT Naya Raipur) Tj ET');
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

  drawParagraph(text, font = 'F1', size = 8.8, color = '0.2 0.2 0.2', indent = 50) {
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

  drawQA(question, answer, number) {
    this.checkPageBreak(55);
    let p = this.currentPage;
    this.drawParagraph(`Q${number}: ${question}`, 'F2', 9, '0.10 0.22 0.52', 50);
    this.drawParagraph(`Response: ${answer}`, 'F1', 8.5, '0.25 0.25 0.25', 60);
    p.y -= 3;
  }

  drawSlideBox(slideNum, title, visualContent, speakerScript) {
    this.checkPageBreak(110);
    let p = this.currentPage;

    this.drawSubheading(`Slide ${slideNum}: ${title}`);
    
    // Draw Box for Slide Content
    p.stream.push(`0.80 0.85 0.95 RG 0.97 0.98 1.0 rg 0.75 w`);
    p.stream.push(`50 ${p.y - 42} 495 42 re B`);
    
    p.stream.push(`BT /F2 8.5 Tf 0.15 0.25 0.5 rg 60 ${p.y - 12} Td (On-Screen Visual:) Tj ET`);
    p.stream.push(`BT /F1 8 Tf 0.2 0.2 0.2 rg 60 ${p.y - 24} Td (${this.escape(visualContent)}) Tj ET`);
    p.stream.push(`BT /F3 7.5 Tf 0.4 0.4 0.4 rg 60 ${p.y - 35} Td (Keep text minimal, use strong imagery and live hardware demo) Tj ET`);
    p.y -= 48;

    // Draw Speaker Script
    this.drawParagraph(`Speaker Script: "${speakerScript}"`, 'F3', 8.5, '0.15 0.25 0.25', 55);
    p.y -= 6;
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

const doc = new PDFBuilder();

// ================= PAGE 1: PITCH DECK SLIDES =================
doc.addPage();
doc.drawTitle('Desk Cat Companion (PurrPal)', 'Pitch Deck Master Script & Judge Q&A Defense Guide');

doc.drawParagraph(
  'This master guide provides the exact slide-by-slide verbal script for the 5-minute COMET Ideathon presentation, followed by 12 difficult technical questions anticipated from faculty and student judges with winning model answers.'
);

doc.drawHeading('Part 1: The 8-Slide Pitch Deck Presentation');

doc.drawSlideBox(
  1,
  'Title & Hook (The 30-Second Opening)',
  'Hero image of PurrPal on modern desk. Title: "PurrPal: Touchless Ambient Habit Pet". Subtitle: Damini Sori | IIIT-NR',
  'Good morning respected judges. How many times have you unlocked your phone just to log a glass of water, only to find yourself 20 minutes later mindlessly scrolling Instagram? Smartphone habit trackers fail because the phone itself is the distraction. Today, I introduce PurrPal: a touchless, context-aware desk companion that builds healthy habits without touching a phone.'
);

doc.drawSlideBox(
  2,
  'The Problem: The Attention Paradox',
  'Graphic: Smartphone notification flood vs Broken study flow state. Stat: 84% of mobile habit notifications are dismissed.',
  'Current productivity tools suffer from notification fatigue. Mobile alerts pull students out of deep work. Furthermore, physical buttons on desks collect dirt and require interruptive physical contact. We needed an unobtrusive, ambient physical presence that holds us accountable gently and seamlessly.'
);

doc.drawSlideBox(
  3,
  'The Solution: Physical, Ambient & Touchless',
  '3 Pillars: 1. Animated OLED Companion | 2. APDS-9960 Touchless Gestures | 3. Passive PIR Ergonomic Sentinel',
  'PurrPal sits right on your desk. Driven by an animated OLED screen, the cats mood directly reflects your daily habits: hydration, eye rests, and stretching. You interact with zero physical touch: a simple swipe up logs your habit, while an infrared PIR sensor passively tracks your continuous desk sitting time.'
);

doc.drawSlideBox(
  4,
  'System Architecture & Frugal Hardware',
  'Clean block diagram showing ESP8266 connecting to I2C Bus (OLED + APDS-9960), PIR Sensor, and Buzzer.',
  'The hardware architecture is engineered for frugal reproducibility. An ESP8266 microcontroller acts as the central brain. Both the 0.96 inch SSD1306 OLED and the APDS-9960 gesture sensor run on a shared hardware I2C bus. A PIR sensor detects human body heat motion, and an active buzzer produces lifelike purrs and meows. Total bill of materials: 100% issued from our institute IoT lab.'
);

// ================= PAGE 2: SLIDES 5-8 & DEMO =================
doc.addPage();
doc.drawSlideBox(
  5,
  'Technical Depth: Signal Processing & State Machine',
  'Diagram of APDS-9960 optical photodiode phase difference + Finite State Machine diagram of 7 Cat Moods.',
  'Beneath the cute exterior is robust embedded engineering. Gesture recognition uses optical phase-shift detection across four directional infrared photodiodes, processed via hardware interrupts. The cat runs a non-blocking Finite State Machine evaluating presence, time elapsed, and habit progress without a single blocking delay call, ensuring the Wi-Fi web server stays 100% responsive.'
);

doc.drawSlideBox(
  6,
  'Live Demonstration (The 45-Second Demo)',
  'LIVE PROTOTYPE ON TABLE: Camera feeds or judges gathering around hardware. Backup video on standby.',
  'Watch as I sit at the desk: the PIR sensor detects motion, and PurrPals eyes immediately open with a welcoming chime. Now, I take a sip of water. Without touching anything, I make a quick upward swipe over the sensor: the cat blinks happily, purrs, and the water progress counter advances. If I swipe right, I seamlessly browse to my 20-20-20 eye rest habit.'
);

doc.drawSlideBox(
  7,
  'Privacy, Ergonomics & Zero-Cloud Philosophy',
  'Feature highlights: Captive Portal phone setup, Auto-Time Sync, Air-gapped privacy, Sedentary Posture Alerts.',
  'Unlike commercial smart gadgets that sell your routine to the cloud, PurrPal is 100% air-gapped. You configure tasks once through its self-hosted Wi-Fi hotspot which auto-syncs your phones clock. Furthermore, if you sit continuously for over 50 minutes, the cat glares sternly to protect your spine and posture.'
);

doc.drawSlideBox(
  8,
  'Conclusion, Impact & Future Scope',
  'Summary metrics: 0 INR cost, 100% lab parts. Future: Custom PCB, 3D printed enclosure, BLE mesh sync.',
  'In conclusion, PurrPal bridges human-computer interaction, ergonomics, and frugal engineering. It proves that meaningful ambient hardware does not require expensive sensors or complex cloud servers. Thank you, and I am now ready for your questions.'
);

doc.drawHeading('Part 2: Top 12 Tough Judge Questions & Winning Answers');

doc.drawQA(
  'Why use an optical gesture sensor like APDS-9960 instead of cheap ultrasonic sensors (HC-SR04)?',
  'Ultrasonic sensors rely on sound echoes, which bounce unpredictably off laptop screens, coffee mugs, and clothing, causing frequent false triggers. The APDS-9960 uses four directional infrared photodiodes in silicon, detecting true optical phase difference. Furthermore, it operates on the I2C bus at native 3.3V, saving 4 GPIO pins and eliminating noisy 5V-to-3.3V resistor voltage dividers.',
  1
);

doc.drawQA(
  'Why did you choose an animated OLED over a standard 20x4 Character LCD?',
  'A character LCD is restricted to fixed 5x8 text blocks with visible gaps, making fluid facial animation impossible. The 0.96 inch SSD1306 OLED provides 8,192 addressable pixels, enabling the FluxGarage RoboEyes library to render procedural blinking, eye tracking, and emotional states that make the companion feel alive and engaging.',
  2
);

// ================= PAGE 3: QUESTIONS 3 TO 12 =================
doc.addPage();
doc.drawQA(
  'What prevents false gesture triggers from ambient room lighting or sunlight?',
  'The APDS-9960 incorporates built-in optical ambient light rejection and an optical filter that isolates the 950 nm infrared wavelength emitted by its internal LED. Additionally, our firmware enforces an interrupt threshold and gesture timeout window (300 ms), completely ignoring steady ambient sunlight or fluorescent office lights.',
  3
);

doc.drawQA(
  'Why does the user have to make a gesture to log water? Why not automate it with a load cell scale?',
  'We intentionally evaluated a load cell coaster, but in habit psychology, completely passive tracking fails to build conscious behavioral mindfulness. Taking a mindful sip followed by an intentional touchless flick creates a micro-reward dopamine loop (the cat purring). Practically, touchless logging also prevents wet fingers from smudging buttons or phones.',
  4
);

doc.drawQA(
  'How do you keep track of time and midnight resets without an external RTC module (DS3231)?',
  'When the user connects their phone to the PurrPal Wi-Fi hotspot to set tasks, our captive portal page executes a lightweight JavaScript snippet that grabs the phones local time and syncs it to the ESP8266 internal clock. The ESP8266 then tracks seconds accurately using hardware timers and resets the habit counters at 00:00 midnight.',
  5
);

doc.drawQA(
  'How does the PIR motion sensor differentiate between the user and someone walking past the desk?',
  'The PIR sensor is recessed inside the enclosure and fitted with a narrow-angle cone shield restricting its field of view to approximately 60 degrees directly in front of the chair. It only registers motion within 0.5 to 1 meter directly at the desk workstation, ignoring distant passersby.',
  6
);

doc.drawQA(
  'What happens if the device loses power? Are all my configured tasks deleted?',
  'No. All task names, daily target numbers, and active streaks are written directly to the ESP8266 non-volatile EEPROM/LittleFS flash memory upon saving. They persist indefinitely across power outages and reboots.',
  7
);

doc.drawQA(
  'Does the Wi-Fi hotspot create security vulnerabilities or require internet access?',
  'The device is completely offline and air-gapped; it does not connect to the campus network or internet, eliminating cloud data interception. The Access Point uses WPA2 password encryption, runs only for setup, and can automatically disable its Wi-Fi radio after 5 minutes of inactivity to save power and enhance security.',
  8
);

doc.drawQA(
  'Why use ESP8266 instead of Arduino Uno or Raspberry Pi?',
  'An Arduino Uno lacks built-in Wi-Fi, has insufficient flash memory for web server hosting, and operates at 5V which requires level shifting for 3.3V sensors. A Raspberry Pi is over-engineered, draws 5 to 10 times more power, and takes 30 seconds to boot. The ESP8266 provides 3.3V logic, Wi-Fi SoftAP, 80 MHz processing speed, and costs a fraction of a Pi.',
  9
);

doc.drawQA(
  'How does the ergonomic sitting timer work?',
  'The firmware monitors PIR state transitions. If motion pulses continue regularly over a 50-minute window without an interruption of at least 5 minutes (indicating the user has not stood up), the cat transitions to the Cranky mood (=o_o=)! with an audible stretch alert, encouraging the user to take an ergonomic break.',
  10
);

doc.drawQA(
  'What was the single hardest engineering challenge you encountered during the build?',
  'Balancing the non-blocking I2C bus timing. Reading high-rate gesture data from the APDS-9960 while refreshing the OLED display and serving HTTP packets from the WebServer required replacing all standard delay() calls with non-blocking millis() state tracking to ensure the display never flickers and gestures register instantly.',
  11
);

doc.drawQA(
  'What is the total production cost if manufactured at scale?',
  'In single-unit lab prototyping, the parts total under 1,000 INR. If mass-produced on a custom PCB with SMD components and an injection-molded enclosure, the bill of materials drops to approximately 450 to 550 INR ($5 to $6 USD), making it an affordable student consumer product.',
  12
);

const outputPath = 'C:\\Users\\Damini sori\\ideathon cat\\Desk_Cat_Companion_Pitch_and_QA_Guide.pdf';
doc.buildPDF(outputPath);
