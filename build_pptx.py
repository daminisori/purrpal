import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

# ----------------- DESIGN SYSTEM CONSTANTS -----------------
COLOR_BG = RGBColor(15, 27, 61)           # #0F1B3D Deep Navy
COLOR_TEXT = RGBColor(255, 255, 255)      # #FFFFFF White
COLOR_ACCENT = RGBColor(245, 181, 68)     # #F5B544 Warm Amber
COLOR_SECONDARY = RGBColor(184, 194, 217) # #B8C2D9 Slate Silver
COLOR_CARD = RGBColor(24, 38, 77)         # #18264D Navy Card Surface
COLOR_CARD_BORDER = RGBColor(45, 65, 115) # Border for cards

FONT_FAMILY = "Calibri"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

blank_slide_layout = prs.slide_layouts[6]


def set_slide_background(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = COLOR_BG


def add_header(slide, title_text):
    tb = slide.shapes.add_textbox(Inches(0.6), Inches(0.5), Inches(12.133), Inches(0.85))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(38)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT
    return tb


def add_caption(slide, left, top, width, text="Concept render"):
    tb = slide.shapes.add_textbox(left, top, width, Inches(0.35))
    tf = tb.text_frame
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(12)
    p.font.color.rgb = COLOR_SECONDARY
    p.alignment = PP_ALIGN.RIGHT
    return tb


def add_speaker_notes(slide, notes_text):
    notes_slide = slide.notes_slide
    text_frame = notes_slide.notes_text_frame
    text_frame.text = notes_text


# =========================================================================
# SLIDE 1: Hero / Title Slide
# =========================================================================
s1 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s1)

hero_path = "images/02_hero.png"
hero_overlay_path = "images/02_hero_overlay.png"

im_hero = Image.open(hero_path).convert("RGBA")
im_hero_resized = im_hero.resize((1920, 1080))
overlay = Image.new("RGBA", im_hero_resized.size, (15, 27, 61, 145))
comp = Image.alpha_composite(im_hero_resized, overlay)
comp.save(hero_overlay_path)

s1.shapes.add_picture(hero_overlay_path, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
add_caption(s1, Inches(9.7), Inches(7.05), Inches(3.0), "Concept render + Live Hardware")

tb1 = s1.shapes.add_textbox(Inches(0.8), Inches(2.0), Inches(11.6), Inches(3.9))
tf1 = tb1.text_frame
tf1.word_wrap = True

p_badge = tf1.paragraphs[0]
p_badge.text = "HARDWARE IDEA TRACK  |  COMET IDEATHON 1.0"
p_badge.font.name = FONT_FAMILY
p_badge.font.size = Pt(18)
p_badge.font.bold = True
p_badge.font.color.rgb = COLOR_ACCENT
p_badge.space_after = Pt(14)

p_title = tf1.add_paragraph()
p_title.text = "PurrPal: Touchless Ambient Habit Pet"
p_title.font.name = FONT_FAMILY
p_title.font.size = Pt(46)
p_title.font.bold = True
p_title.font.color.rgb = COLOR_TEXT
p_title.space_after = Pt(16)

p_sub = tf1.add_paragraph()
p_sub.text = "Damini Sori  |  IIIT Naya Raipur  |  November 2026"
p_sub.font.name = FONT_FAMILY
p_sub.font.size = Pt(22)
p_sub.font.color.rgb = COLOR_SECONDARY
p_sub.space_after = Pt(14)

p_stack = tf1.add_paragraph()
p_stack.text = "ESP8266 · SSD1306 OLED · APDS-9960 Optical & IR Gestures · PIR Sentinel · purrpal-studio.vercel.app"
p_stack.font.name = FONT_FAMILY
p_stack.font.size = Pt(16)
p_stack.font.bold = True
p_stack.font.color.rgb = COLOR_ACCENT

add_speaker_notes(
    s1,
    "Good morning, respected judges. How many times have you unlocked your smartphone just to log a glass of water or set a timer, only to find yourself 20 minutes later mindlessly scrolling? Smartphone habit trackers fail because the phone itself is the biggest engine of distraction. Today, I present PurrPal: a touchless, context-aware desk companion built on ESP8266 that builds healthy study habits, guards focus with PIR presence sensing, and rewards breaks with a hands-free gesture mini-game."
)


# =========================================================================
# SLIDE 2: Problem Slide
# =========================================================================
s2 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s2)
add_header(s2, "Your phone is the distraction")

tb2 = s2.shapes.add_textbox(Inches(0.6), Inches(1.7), Inches(6.0), Inches(3.1))
tf2 = tb2.text_frame
tf2.word_wrap = True

bullets_s2 = [
    "Notifications interrupt study focus and break deep work flow.",
    "Manual buttons require touch, pull attention, and feel sterile on a desk.",
    "Quiet desk habits (water, eye rest, posture) are forgotten during long sessions."
]

for i, b_text in enumerate(bullets_s2):
    p = tf2.paragraphs[0] if i == 0 else tf2.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(21)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(18)

box2 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(5.05), Inches(6.0), Inches(1.75))
box2.fill.solid()
box2.fill.fore_color.rgb = COLOR_CARD
box2.line.color.rgb = COLOR_ACCENT
box2.line.width = Pt(1.5)

tf_box2 = box2.text_frame
tf_box2.word_wrap = True
tf_box2.margin_left = tf_box2.margin_right = Inches(0.3)
tf_box2.margin_top = Inches(0.22)

p_b2_title = tf_box2.paragraphs[0]
p_b2_title.text = "THE CONTEXT-SWITCHING TRAP"
p_b2_title.font.name = FONT_FAMILY
p_b2_title.font.size = Pt(14)
p_b2_title.font.bold = True
p_b2_title.font.color.rgb = COLOR_ACCENT
p_b2_title.space_after = Pt(6)

p_b2_body = tf_box2.add_paragraph()
p_b2_body.text = "Using a smartphone app to log a 5-second drink breaks concentration and invites social scrolling during study sprints."
p_b2_body.font.name = FONT_FAMILY
p_b2_body.font.size = Pt(18)
p_b2_body.font.color.rgb = COLOR_TEXT

s2.shapes.add_picture("images/01_problem.png", Inches(6.9), Inches(1.7), Inches(5.8), Inches(5.0))
add_caption(s2, Inches(10.5), Inches(6.75), Inches(2.2), "Concept render")

add_speaker_notes(
    s2,
    "Current productivity tools create attention friction. Picking up a phone to tap a habit tracker turns a 5-second water check-in into a 20-minute distraction loop. Even Pomodoro timers on phones sit beside social notifications. Students need an ambient, calm hardware companion right on the desk."
)


# =========================================================================
# SLIDE 3: Solution Slide
# =========================================================================
s3 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s3)
add_header(s3, "A calm, expressive cat on your desk")

features_s3 = [
    ("11-Mood Animated OLED Companion", "Clean 2-zone OLED cat introduces itself by name, studies with you, and celebrates 100% habits."),
    ("100% Touchless APDS-9960 Control", "Wave once to log +1, twice to flip views, hover to pet, and wave 3x for a hands-free break game."),
    ("PIR Focus & Posture Sentinel", "Detects desk presence silently — triggers Cranky alert if you abandon Study Mode or sit >50 min.")
]

card_top = 1.65
for title, desc in features_s3:
    c_box = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(card_top), Inches(6.0), Inches(1.58))
    c_box.fill.solid()
    c_box.fill.fore_color.rgb = COLOR_CARD
    c_box.line.color.rgb = COLOR_CARD_BORDER
    c_box.line.width = Pt(1)

    c_tf = c_box.text_frame
    c_tf.word_wrap = True
    c_tf.margin_left = c_tf.margin_right = Inches(0.25)
    c_tf.margin_top = Inches(0.16)

    p1 = c_tf.paragraphs[0]
    p1.text = title
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(20)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_ACCENT
    p1.space_after = Pt(4)

    p2 = c_tf.add_paragraph()
    p2.text = desc
    p2.font.name = FONT_FAMILY
    p2.font.size = Pt(17)
    p2.font.color.rgb = COLOR_TEXT

    card_top += 1.76

s3.shapes.add_picture("images/03_swipe.png", Inches(6.9), Inches(1.7), Inches(5.8), Inches(5.0))
add_caption(s3, Inches(10.5), Inches(6.75), Inches(2.2), "Concept render")

add_speaker_notes(
    s3,
    "PurrPal replaces noisy phone notifications with a silent, expressive pixelated cat on a 0.96-inch OLED. Its mood responds to your daily hydration, eye-rest, and study progress. A single mid-air wave logs habits, a triple-wave launches a break game, and the PIR sensor quietly watches over both your posture and study accountability."
)


# =========================================================================
# SLIDE 4: Architecture Slide
# =========================================================================
s4 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s4)
add_header(s4, "Frugal, offline-first architecture")

s4.shapes.add_picture("images/04_exploded.png", Inches(0.6), Inches(1.55), Inches(7.5), Inches(5.3))
add_caption(s4, Inches(5.8), Inches(6.95), Inches(2.2), "Concept render")

esp_box = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(9.35), Inches(2.25), Inches(2.45), Inches(0.82))
esp_box.fill.solid()
esp_box.fill.fore_color.rgb = COLOR_CARD
esp_box.line.color.rgb = COLOR_ACCENT
esp_box.line.width = Pt(1.5)
esp_tf = esp_box.text_frame
esp_tf.margin_top = Inches(0.1)
p_esp = esp_tf.paragraphs[0]
p_esp.text = "ESP8266 (NodeMCU)"
p_esp.font.name = FONT_FAMILY
p_esp.font.size = Pt(13)
p_esp.font.bold = True
p_esp.font.color.rgb = COLOR_ACCENT
p_esp.alignment = PP_ALIGN.CENTER
p_esp_sub = esp_tf.add_paragraph()
p_esp_sub.text = "Wi-Fi AP+STA + EEPROM"
p_esp_sub.font.name = FONT_FAMILY
p_esp_sub.font.size = Pt(10)
p_esp_sub.font.color.rgb = COLOR_TEXT
p_esp_sub.alignment = PP_ALIGN.CENTER


def add_small_block(left, top, w, h, text, sub):
    b = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(w), Inches(h))
    b.fill.solid()
    b.fill.fore_color.rgb = COLOR_CARD
    b.line.color.rgb = COLOR_CARD_BORDER
    b.line.width = Pt(1)
    tf = b.text_frame
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT
    p.alignment = PP_ALIGN.CENTER
    if sub:
        p2 = tf.add_paragraph()
        p2.text = sub
        p2.font.name = FONT_FAMILY
        p2.font.size = Pt(9)
        p2.font.color.rgb = COLOR_SECONDARY
        p2.alignment = PP_ALIGN.CENTER
    return b


add_small_block(8.3, 1.5, 2.15, 0.56, "I2C Bus (D1/D2)", "OLED 0x3C + APDS 0x39")
add_small_block(10.6, 1.5, 2.1, 0.56, "PIR Sensor", "GPIO 16 (D0 Verified)")
add_small_block(8.3, 3.3, 2.15, 0.56, "Offline Portal", "PurrPal-Cat 192.168.4.1")
add_small_block(10.6, 3.3, 2.1, 0.56, "Studio Bridge", "Cloud API + USB Serial")

table_shape = s4.shapes.add_table(7, 3, Inches(8.3), Inches(4.15), Inches(4.4), Inches(2.65))
table = table_shape.table
table.columns[0].width = Inches(0.85)
table.columns[1].width = Inches(1.4)
table.columns[2].width = Inches(2.15)

headers = ["Pin", "Signal", "Connected Device"]
pin_rows = [
    ["D1", "GPIO 5 (SCL)", "OLED & APDS-9960"],
    ["D2", "GPIO 4 (SDA)", "OLED & APDS-9960"],
    ["D0", "GPIO 16", "PIR Motion Sentinel"],
    ["D6", "GPIO 12", "APDS Gesture INT"],
    ["D7", "GPIO 13", "Tactile Push Button"],
    ["Wi-Fi", "AP + STA", "Portal & Vercel Bridge"]
]

for col_idx, h_text in enumerate(headers):
    cell = table.cell(0, col_idx)
    cell.fill.solid()
    cell.fill.fore_color.rgb = COLOR_CARD_BORDER
    p = cell.text_frame.paragraphs[0]
    p.text = h_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_ACCENT

for row_idx, row_data in enumerate(pin_rows):
    for col_idx, cell_data in enumerate(row_data):
        cell = table.cell(row_idx + 1, col_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = COLOR_CARD
        p = cell.text_frame.paragraphs[0]
        p.text = cell_data
        p.font.name = FONT_FAMILY
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT

add_speaker_notes(
    s4,
    "The hardware is built from institute-lab components around an ESP8266 NodeMCU. Both the 0.96-inch SSD1306 OLED (0x3C) and APDS-9960 optical + IR proximity sensor (0x39) share the I2C bus on D1 and D2. The PIR motion sensor runs on GPIO 16 (D0), while EEPROM saves habit progress, custom pet name, and Bond XP across reboots. Dual Wi-Fi AP+STA supports an offline 192.168.4.1 captive portal plus an optional cloud bridge to PurrPal Studio."
)


# =========================================================================
# SLIDE 5: Gestures and Moods Slide
# =========================================================================
s5 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s5)
add_header(s5, "Touchless gestures and 11-state cat FSM")

tb_g_header = s5.shapes.add_textbox(Inches(0.6), Inches(1.45), Inches(5.8), Inches(0.38))
p_gh = tb_g_header.text_frame.paragraphs[0]
p_gh.text = "APDS-9960 OPTICAL & IR PROXIMITY GESTURES"
p_gh.font.name = FONT_FAMILY
p_gh.font.size = Pt(15)
p_gh.font.bold = True
p_gh.font.color.rgb = COLOR_ACCENT

gestures_data = [
    ("1x WAVE (60–600 ms)", "Log Habit (+1)", "Advances selected habit, +10 Bond XP & Winks"),
    ("2x WAVE (High-Five)", "Flip OLED View", "Switches between Cat Companion & 3-Habit Dashboard"),
    ("3x WAVE (Triple Wave)", "Launch Break Game", "Starts 20s 'Catch the Treat' — air-steer via palm!"),
    ("PALM HOVER / COVER", "Pet / Sleep / Exit", "0.7s Purr (+5 XP) · 1.8s Nap · 1.5s Exits Fish Game")
]

g_top = 1.9
for g_title, g_action, g_sub in gestures_data:
    g_box = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(g_top), Inches(5.8), Inches(1.02))
    g_box.fill.solid()
    g_box.fill.fore_color.rgb = COLOR_CARD
    g_box.line.color.rgb = COLOR_CARD_BORDER
    g_box.line.width = Pt(1)

    gtf = g_box.text_frame
    gtf.word_wrap = True
    gtf.margin_left = Inches(0.2)
    gtf.margin_top = Inches(0.1)

    p1 = gtf.paragraphs[0]
    p1.text = f"{g_title}  →  {g_action}"
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(15)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_TEXT

    p2 = gtf.add_paragraph()
    p2.text = g_sub
    p2.font.name = FONT_FAMILY
    p2.font.size = Pt(12)
    p2.font.color.rgb = COLOR_SECONDARY

    g_top += 1.15

tb_m_header = s5.shapes.add_textbox(Inches(6.8), Inches(1.45), Inches(5.9), Inches(0.38))
p_mh = tb_m_header.text_frame.paragraphs[0]
p_mh.text = "11-STATE EMOTIVE FINITE STATE MACHINE"
p_mh.font.name = FONT_FAMILY
p_mh.font.size = Pt(15)
p_mh.font.bold = True
p_mh.font.color.rgb = COLOR_ACCENT

moods_data = [
    ("Happy / Curious / Wink", "Cozy baseline, glance animations & +1 habit check-in"),
    ("Excited / Love / Celebrate", "Touchless petting purrs, Bond XP & 100% target confetti"),
    ("Self-Intro (Custom Name)", "Animated waving kitty greets you: 'HI! I'M MOCHI!'"),
    ("Study Mode (Glasses+Book)", "Custom Pomodoro / 20s sprint countdown bar on OLED"),
    ("Cranky (PIR Focus Guard)", "Angry >_< glare if PIR sees you leave study seat (>10s) or sit >50m"),
    ("Sleepy (30s Idle) / Thirsty", "Loaf nap zZZ when desk is empty; water cup reminder"),
]

m_top = 1.9
for m_name, m_trigger in moods_data:
    m_box = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(m_top), Inches(5.9), Inches(0.66))
    m_box.fill.solid()
    m_box.fill.fore_color.rgb = COLOR_CARD
    m_box.line.color.rgb = COLOR_CARD_BORDER
    m_box.line.width = Pt(1)

    mtf = m_box.text_frame
    mtf.word_wrap = True
    mtf.margin_left = Inches(0.18)
    mtf.margin_top = Inches(0.08)

    p1 = mtf.paragraphs[0]
    p1.text = f"{m_name}: "
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(13)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_ACCENT

    run_trig = p1.add_run()
    run_trig.text = m_trigger
    run_trig.font.name = FONT_FAMILY
    run_trig.font.size = Pt(12)
    run_trig.font.bold = False
    run_trig.font.color.rgb = COLOR_TEXT

    m_top += 0.76

footer_box = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(6.58), Inches(12.133), Inches(0.45))
footer_box.fill.solid()
footer_box.fill.fore_color.rgb = COLOR_CARD
footer_box.line.color.rgb = COLOR_ACCENT
footer_box.line.width = Pt(1)
ftf = footer_box.text_frame
ftf.margin_top = Inches(0.08)
p_foot = ftf.paragraphs[0]
p_foot.text = "FIRMWARE ENGINE: Non-blocking millis() scheduler + auto-gain APDS calibration + EEPROM persistence (zero delay loops)."
p_foot.font.name = FONT_FAMILY
p_foot.font.size = Pt(13)
p_foot.font.bold = True
p_foot.font.color.rgb = COLOR_TEXT
p_foot.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s5,
    "Our gesture engine combines ambient shadow pulse with 4x/16x/64x auto-gain and APDS-9960 IR proximity, so it adapts to bright or dim classrooms without tuning. One wave logs a habit, two waves flip to the dashboard, three quick waves start our break mini-game, and holding your palm pets the cat or puts it to sleep. Behind it sits an 11-state non-blocking Finite State Machine stored cleanly across modular firmware headers."
)


# =========================================================================
# SLIDE 6: New Interactive Features & Gesture Mini-Game Slide
# =========================================================================
s6_new = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s6_new)
add_header(s6_new, "Personalized focus, game breaks & studio")

feature_cards = [
    (
        "👋 Custom Naming & Self-Intro",
        "OFfLINE PORTAL & WEB STUDIO",
        "Type any companion name in the offline 192.168.4.1 portal or Web Studio -> saved in EEPROM! Your cat waves its paw on the OLED with 'HI! I'M <NAME>!'."
    ),
    (
        "🍅 Study Mode + PIR Seat Guard",
        "DEEP WORK ACCOUNTABILITY",
        "Launch a 25m or 20s demo Study Timer: PurrPal puts on glasses with a countdown bar. If PIR detects you leaving your desk for >10s, it gets CRANKY (>_<)!"
    ),
    (
        "🐟 Gesture-Only Break Mini-Game",
        "ZERO MANUAL BUTTONS",
        "Wave 3x over APDS-9960 to play 'Catch the Treat' (20s). Raise or lower your palm in mid-air to steer the catcher cat (+1 fish, +3 star, +2x XP); cover 1.5s to exit."
    ),
    (
        "🌐 Offline Portal + PurrPal Studio",
        "WEBCAM GESTURES + USB/WI-FI SYNC",
        "Runs completely offline on 'PurrPal-Cat' (192.168.4.1), OR links to purrpal-studio.vercel.app for 128x64 simulation, Task Workbench & Webcam Hand Camera play."
    )
]

positions = [
    (0.6, 1.65),
    (6.8, 1.65),
    (0.6, 4.3),
    (6.8, 4.3)
]

for (c_title, c_kicker, c_desc), (left_in, top_in) in zip(feature_cards, positions):
    card = s6_new.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left_in), Inches(top_in), Inches(5.93), Inches(2.4))
    card.fill.solid()
    card.fill.fore_color.rgb = COLOR_CARD
    card.line.color.rgb = COLOR_ACCENT if "Mini-Game" in c_title or "Study" in c_title else COLOR_CARD_BORDER
    card.line.width = Pt(1.5 if "Mini-Game" in c_title or "Study" in c_title else 1.0)

    tf_c = card.text_frame
    tf_c.word_wrap = True
    tf_c.margin_left = tf_c.margin_right = Inches(0.28)
    tf_c.margin_top = Inches(0.2)

    pk = tf_c.paragraphs[0]
    pk.text = c_kicker.upper()
    pk.font.name = FONT_FAMILY
    pk.font.size = Pt(11)
    pk.font.bold = True
    pk.font.color.rgb = COLOR_ACCENT
    pk.space_after = Pt(4)

    pt = tf_c.add_paragraph()
    pt.text = c_title
    pt.font.name = FONT_FAMILY
    pt.font.size = Pt(21)
    pt.font.bold = True
    pt.font.color.rgb = COLOR_TEXT
    pt.space_after = Pt(8)

    pd = tf_c.add_paragraph()
    pd.text = c_desc
    pd.font.name = FONT_FAMILY
    pd.font.size = Pt(15)
    pd.font.color.rgb = COLOR_SECONDARY

add_speaker_notes(
    s6_new,
    "Here are four standout capabilities we built into both the ESP8266 firmware and PurrPal Studio. First, personalized naming lets your cat wave and introduce itself offline. Second, Study Mode pairs a Pomodoro countdown with the PIR sensor so leaving your seat triggers a cranky reminder. Third, a triple-wave opens Catch the Treat — played purely in mid-air via IR proximity and light shadow with zero manual controls. Finally, users can play offline over 192.168.4.1 or connect to PurrPal Studio on Vercel, including Webcam Hand Camera mode."
)


# =========================================================================
# SLIDE 7: Live Demo Slide
# =========================================================================
s6 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s6)
add_header(s6, "Live demo")

demo_frame = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.2), Inches(1.65), Inches(10.933), Inches(4.25))
demo_frame.fill.solid()
demo_frame.fill.fore_color.rgb = COLOR_CARD
demo_frame.line.color.rgb = COLOR_ACCENT
demo_frame.line.width = Pt(2.5)

d_tf = demo_frame.text_frame
d_tf.word_wrap = True
d_tf.margin_top = Inches(0.95)
d_tf.margin_left = d_tf.margin_right = Inches(0.5)

p_df1 = d_tf.paragraphs[0]
p_df1.text = "Live ESP8266 Prototype + PurrPal Studio"
p_df1.font.name = FONT_FAMILY
p_df1.font.size = Pt(32)
p_df1.font.bold = True
p_df1.font.color.rgb = COLOR_TEXT
p_df1.alignment = PP_ALIGN.CENTER
p_df1.space_after = Pt(14)

p_df2 = d_tf.add_paragraph()
p_df2.text = "• Offline Captive Portal: Wi-Fi 'PurrPal-Cat' → http://192.168.4.1\n• Live Web Simulator & Hand Camera: https://purrpal-studio.vercel.app"
p_df2.font.name = FONT_FAMILY
p_df2.font.size = Pt(18)
p_df2.font.color.rgb = COLOR_SECONDARY
p_df2.alignment = PP_ALIGN.CENTER

step_box = s6.shapes.add_textbox(Inches(0.6), Inches(6.18), Inches(12.133), Inches(0.85))
stf = step_box.text_frame
stf.word_wrap = True
p_step = stf.paragraphs[0]
p_step.text = "1. Name & Study Guard (PIR)  →  2. Wave 1x (+1 Habit)  →  3. Wave 3x (Air Fish Game!)"
p_step.font.name = FONT_FAMILY
p_step.font.size = Pt(21)
p_step.font.bold = True
p_step.font.color.rgb = COLOR_ACCENT
p_step.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s6,
    "Live Demo Script:\n1. Open 192.168.4.1 (offline AP) or purrpal-studio.vercel.app and enter a pet name — PurrPal waves 'HI! I'M MOCHI!'.\n2. Start a 20s Demo Study Timer and step away: PIR notices the empty chair after 10s and PurrPal switches to Cranky mood!\n3. Sit back down, swipe once over APDS-9960 to log Water (+1) & earn Bond XP, then wave twice to inspect the Habits Dashboard.\n4. Finally, wave 3x to start 'Catch the Treat' and steer the catcher cat purely with palm height over the sensor (or showcase Webcam Hand Camera on Vercel)."
)


# =========================================================================
# SLIDE 8: Ergonomics and Privacy
# =========================================================================
s7 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s7)
add_header(s7, "Ergonomics and privacy")

s7.shapes.add_picture("images/05_ergonomics.png", Inches(0.6), Inches(1.55), Inches(12.133), Inches(2.9))
add_caption(s7, Inches(10.5), Inches(4.1), Inches(2.2), "Concept render")

tb7 = s7.shapes.add_textbox(Inches(0.6), Inches(4.65), Inches(12.133), Inches(2.35))
tf7 = tb7.text_frame
tf7.word_wrap = True

bullets_s7 = [
    "Study Focus Guard (10s absent = Cranky) & 50-minute sitting alert build healthy study posture.",
    "Offline-first Wi-Fi AP (192.168.4.1) & EEPROM keep all habit logs local with zero accounts required.",
    "Opt-in Cloud Bridge mirrors telemetry only when linked; webcam motion tracking never leaves the browser."
]

for i, b_text in enumerate(bullets_s7):
    p = tf7.paragraphs[0] if i == 0 else tf7.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(20)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(12)

add_speaker_notes(
    s7,
    "Unlike commercial smart gadgets that harvest habits to cloud servers, PurrPal defaults to a 100% offline Wi-Fi hotspot and EEPROM storage. Even our Web Studio webcam hand-tracking processes pixelated luma diffs strictly inside local browser memory. Meanwhile, the PIR sentinel protects both your study discipline and spinal posture."
)


# =========================================================================
# SLIDE 9: Closing Slide
# =========================================================================
s8 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s8)
add_header(s8, "Frugal, private, playful")

tb8 = s8.shapes.add_textbox(Inches(0.6), Inches(1.8), Inches(6.5), Inches(4.8))
tf8 = tb8.text_frame
tf8.word_wrap = True

bullets_s8 = [
    "Built entirely with lab-issued ESP8266, OLED, APDS-9960 & PIR sensors (zero personal spend).",
    "Silent calm UX by default paired with touchless games, Bond XP leveling & Web Studio.",
    "Next: 3D-printed desk shell, rechargeable battery dock & custom compact PCB."
]

for i, b_text in enumerate(bullets_s8):
    p = tf8.paragraphs[0] if i == 0 else tf8.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(21)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(24)

close_card = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.5), Inches(1.8), Inches(5.2), Inches(4.8))
close_card.fill.solid()
close_card.fill.fore_color.rgb = COLOR_CARD
close_card.line.color.rgb = COLOR_ACCENT
close_card.line.width = Pt(2)

ctf = close_card.text_frame
ctf.word_wrap = True
ctf.margin_top = Inches(0.95)

p_c1 = ctf.paragraphs[0]
p_c1.text = "Thank you."
p_c1.font.name = FONT_FAMILY
p_c1.font.size = Pt(42)
p_c1.font.bold = True
p_c1.font.color.rgb = COLOR_TEXT
p_c1.alignment = PP_ALIGN.CENTER
p_c1.space_after = Pt(8)

p_c2 = ctf.add_paragraph()
p_c2.text = "Questions?"
p_c2.font.name = FONT_FAMILY
p_c2.font.size = Pt(36)
p_c2.font.bold = True
p_c2.font.color.rgb = COLOR_ACCENT
p_c2.alignment = PP_ALIGN.CENTER
p_c2.space_after = Pt(22)

p_c3 = ctf.add_paragraph()
p_c3.text = "Damini Sori  |  IIIT Naya Raipur\nCOMET Ideathon 1.0\npurrpal-studio.vercel.app"
p_c3.font.name = FONT_FAMILY
p_c3.font.size = Pt(17)
p_c3.font.color.rgb = COLOR_SECONDARY
p_c3.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s8,
    "In conclusion, PurrPal combines calm embedded computing, ergonomic accountability, and playful touchless interaction in an affordable open-source package. Thank you, and I welcome your questions and live hardware inspection!"
)

output_pptx = "PurrPal_COMET_Ideathon.pptx"
prs.save(output_pptx)
print(f"Presentation successfully saved: {output_pptx} ({os.path.getsize(output_pptx)} bytes)")
