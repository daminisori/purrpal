import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

# ----------------- DESIGN SYSTEM CONSTANTS -----------------
COLOR_BG = RGBColor(15, 27, 61)         # #0F1B3D Deep Navy
COLOR_TEXT = RGBColor(255, 255, 255)     # #FFFFFF White
COLOR_ACCENT = RGBColor(245, 181, 68)    # #F5B544 Warm Amber
COLOR_SECONDARY = RGBColor(184, 194, 217) # #B8C2D9 Slate Silver
COLOR_CARD = RGBColor(24, 38, 77)        # #18264D Navy Card Surface
COLOR_CARD_BORDER = RGBColor(45, 65, 115) # Border for cards

FONT_FAMILY = "Calibri"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Blank layout
blank_slide_layout = prs.slide_layouts[6]

def set_slide_background(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = COLOR_BG

def add_header(slide, title_text):
    # Consistent 0.6 in margin for all slide titles
    tb = slide.shapes.add_textbox(Inches(0.6), Inches(0.55), Inches(12.133), Inches(0.9))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(40)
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

# Prepare 55% Navy Overlay Composite over 02_hero.png
hero_path = "images/02_hero.png"
hero_overlay_path = "images/02_hero_overlay.png"

im_hero = Image.open(hero_path).convert("RGBA")
# Target 16:9
im_hero_resized = im_hero.resize((1920, 1080))
# Create 55% Navy overlay (255 * 0.55 = 140 alpha)
overlay = Image.new("RGBA", im_hero_resized.size, (15, 27, 61, 140))
comp = Image.alpha_composite(im_hero_resized, overlay)
comp.save(hero_overlay_path)

# Insert full-bleed hero image
s1.shapes.add_picture(hero_overlay_path, Inches(0), Inches(0), Inches(13.333), Inches(7.5))
add_caption(s1, Inches(10.5), Inches(7.05), Inches(2.2), "Concept render")

# Foreground Text Box on Slide 1
tb1 = s1.shapes.add_textbox(Inches(0.8), Inches(2.2), Inches(11.5), Inches(3.5))
tf1 = tb1.text_frame
tf1.word_wrap = True

p_badge = tf1.paragraphs[0]
p_badge.text = "HARDWARE IDEA TRACK | COMET IDEATHON 1.0"
p_badge.font.name = FONT_FAMILY
p_badge.font.size = Pt(18)
p_badge.font.bold = True
p_badge.font.color.rgb = COLOR_ACCENT
p_badge.space_after = Pt(14)

p_title = tf1.add_paragraph()
p_title.text = "PurrPal: Touchless Ambient Habit Pet"
p_title.font.name = FONT_FAMILY
p_title.font.size = Pt(44)
p_title.font.bold = True
p_title.font.color.rgb = COLOR_TEXT
p_title.space_after = Pt(18)

p_sub = tf1.add_paragraph()
p_sub.text = "Damini Sori  |  IIIT Naya Raipur  |  November 2026"
p_sub.font.name = FONT_FAMILY
p_sub.font.size = Pt(22)
p_sub.font.color.rgb = COLOR_SECONDARY

add_speaker_notes(
    s1,
    "Good morning, respected judges. How many times have you unlocked your smartphone just to log a glass of water or check a habit, only to find yourself 20 minutes later mindlessly scrolling? Smartphone habit trackers fail because the phone itself is the biggest engine of distraction. Today, I introduce PurrPal: a touchless, context-aware desk companion that builds healthy daily habits without touching a phone.\n\n[Note for Damini: Review and adjust speaker script if any specific hardware detail changes before live presentation]."
)

# =========================================================================
# SLIDE 2: Problem Slide
# =========================================================================
s2 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s2)
add_header(s2, "Your phone is the distraction")

# Left Column: 3 Bullets (max 12 words per bullet) + Sourced Stat Box
tb2 = s2.shapes.add_textbox(Inches(0.6), Inches(1.8), Inches(6.0), Inches(3.0))
tf2 = tb2.text_frame
tf2.word_wrap = True

bullets_s2 = [
    "Notifications constantly interrupt study focus and break deep work flow.",
    "Physical buttons gather grime and require annoying manual contact.",
    "Small daily habits are forgotten without persistent physical accountability."
]

for i, b_text in enumerate(bullets_s2):
    p = tf2.paragraphs[0] if i == 0 else tf2.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(21)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(20)

# Sourced Statistic Box
box2 = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(5.1), Inches(6.0), Inches(1.7))
box2.fill.solid()
box2.fill.fore_color.rgb = COLOR_CARD
box2.line.color.rgb = COLOR_ACCENT
box2.line.width = Pt(1.5)

tf_box2 = box2.text_frame
tf_box2.word_wrap = True
tf_box2.margin_left = tf_box2.margin_right = Inches(0.3)
tf_box2.margin_top = Inches(0.2)

p_b2_title = tf_box2.paragraphs[0]
p_b2_title.text = "ATTENTION FRICTION:"
p_b2_title.font.name = FONT_FAMILY
p_b2_title.font.size = Pt(14)
p_b2_title.font.bold = True
p_b2_title.font.color.rgb = COLOR_ACCENT
p_b2_title.space_after = Pt(6)

p_b2_body = tf_box2.add_paragraph()
p_b2_body.text = "[add sourced statistic: insert published % of notifications dismissed without action]"
p_b2_body.font.name = FONT_FAMILY
p_b2_body.font.size = Pt(18)
p_b2_body.font.color.rgb = COLOR_TEXT

# Right Column: 01_problem.png
s2.shapes.add_picture("images/01_problem.png", Inches(6.9), Inches(1.7), Inches(5.8), Inches(5.0))
add_caption(s2, Inches(10.5), Inches(6.75), Inches(2.2), "Concept render")

add_speaker_notes(
    s2,
    "Current habit tools suffer from notification fatigue. Mobile popups pull students out of deep work. Furthermore, physical buttons on desk gadgets collect grime and require interruptive contact. We needed an unobtrusive, ambient physical presence on the desk that holds us accountable gently and seamlessly.\n\n[Note for Damini: Insert a verified peer-reviewed citation for the mobile distraction statistic before the final presentation]."
)

# =========================================================================
# SLIDE 3: Solution Slide
# =========================================================================
s3 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s3)
add_header(s3, "A calm cat on your desk")

# Left Column: Three distinct feature cards (labels >= 20 pt)
features_s3 = [
    ("Animated OLED companion", "Procedural RoboEyes express hydration, fatigue, and habit completion."),
    ("Touchless swipe gestures", "Log water and habits with a natural upward hand flick."),
    ("Passive PIR sentinel", "Monitors desk presence and sitting duration automatically.")
]

card_top = 1.7
for title, desc in features_s3:
    c_box = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(card_top), Inches(6.0), Inches(1.5))
    c_box.fill.solid()
    c_box.fill.fore_color.rgb = COLOR_CARD
    c_box.line.color.rgb = COLOR_CARD_BORDER
    c_box.line.width = Pt(1)

    c_tf = c_box.text_frame
    c_tf.word_wrap = True
    c_tf.margin_left = c_tf.margin_right = Inches(0.25)
    c_tf.margin_top = Inches(0.18)

    p1 = c_tf.paragraphs[0]
    p1.text = title
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(21)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_ACCENT
    p1.space_after = Pt(4)

    p2 = c_tf.add_paragraph()
    p2.text = desc
    p2.font.name = FONT_FAMILY
    p2.font.size = Pt(20)
    p2.font.color.rgb = COLOR_TEXT

    card_top += 1.75

# Right Column: 03_swipe.png
s3.shapes.add_picture("images/03_swipe.png", Inches(6.9), Inches(1.7), Inches(5.8), Inches(5.0))
add_caption(s3, Inches(10.5), Inches(6.75), Inches(2.2), "Concept render")

add_speaker_notes(
    s3,
    "PurrPal sits right on your desk. Driven by an animated 0.96-inch OLED screen, the cat's mood directly reflects your daily habits: hydration, 20-20-20 eye rests, and stretching. You interact with zero physical touch: a simple upward swipe logs your habit, while an infrared PIR sensor passively tracks your continuous desk sitting time.\n\n[Note for Damini: Demonstrate the calm ambient aesthetic during live pitch]."
)

# =========================================================================
# SLIDE 4: Architecture Slide
# =========================================================================
s4 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s4)
add_header(s4, "Frugal, offline architecture")

# Left 2/3: 04_exploded.png
s4.shapes.add_picture("images/04_exploded.png", Inches(0.6), Inches(1.6), Inches(7.5), Inches(5.3))
add_caption(s4, Inches(5.8), Inches(6.95), Inches(2.2), "Concept render")

# Right 1/3 Top: Native-shape Block Diagram
# Center ESP8266
esp_box = s4.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(9.4), Inches(2.3), Inches(2.4), Inches(0.85))
esp_box.fill.solid()
esp_box.fill.fore_color.rgb = COLOR_CARD
esp_box.line.color.rgb = COLOR_ACCENT
esp_box.line.width = Pt(1.5)
esp_tf = esp_box.text_frame
esp_tf.margin_top = Inches(0.12)
p_esp = esp_tf.paragraphs[0]
p_esp.text = "ESP8266 (NodeMCU)"
p_esp.font.name = FONT_FAMILY
p_esp.font.size = Pt(13)
p_esp.font.bold = True
p_esp.font.color.rgb = COLOR_ACCENT
p_esp.alignment = PP_ALIGN.CENTER
p_esp_sub = esp_tf.add_paragraph()
p_esp_sub.text = "Master Controller"
p_esp_sub.font.name = FONT_FAMILY
p_esp_sub.font.size = Pt(10)
p_esp_sub.font.color.rgb = COLOR_TEXT
p_esp_sub.alignment = PP_ALIGN.CENTER

# Peripherals around ESP8266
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

add_small_block(8.3, 1.55, 2.2, 0.55, "I2C Bus (D1/D2)", "OLED + APDS-9960")
add_small_block(10.7, 1.55, 2.0, 0.55, "PIR Sensor", "GPIO 14 (D5)")
add_small_block(8.3, 3.35, 2.2, 0.55, "Active Buzzer", "GPIO 16 (D0)")
add_small_block(10.7, 3.35, 2.0, 0.55, "Wi-Fi Hotspot", "Phone Portal (Zero Cloud)")

# Right 1/3 Bottom: Pin Map Table
table_shape = s4.shapes.add_table(7, 3, Inches(8.3), Inches(4.2), Inches(4.4), Inches(2.6))
table = table_shape.table
table.columns[0].width = Inches(1.0)
table.columns[1].width = Inches(1.3)
table.columns[2].width = Inches(2.1)

headers = ["Pin", "Signal", "Connected Device"]
pin_rows = [
    ["D1", "SCL (I2C)", "OLED & APDS-9960"],
    ["D2", "SDA (I2C)", "OLED & APDS-9960"],
    ["D5", "GPIO 14", "PIR Motion Sensor"],
    ["D6", "GPIO 12", "APDS Gesture INT"],
    ["D0", "GPIO 16", "Active Buzzer"],
    ["D7", "GPIO 13", "Tactile Push Button"]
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
    "The architecture is engineered for frugal reproducibility. An ESP8266 microcontroller acts as the central brain. Both the 0.96-inch SSD1306 OLED and the APDS-9960 gesture sensor run on a shared hardware I2C bus at native 3.3V. A PIR sensor detects human body heat motion, and an active buzzer produces lifelike purrs and meows. Total bill of materials: 100% issued from our institute IoT lab.\n\n[Note for Damini: Verify your breadboard pin wiring matches this exact table before presenting]."
)

# =========================================================================
# SLIDE 5: Gestures and Moods Slide
# =========================================================================
s5 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s5)
add_header(s5, "Inside: gestures and moods")

# Left Column: 4 Gestures (Native Shapes)
tb_g_header = s5.shapes.add_textbox(Inches(0.6), Inches(1.5), Inches(5.8), Inches(0.4))
p_gh = tb_g_header.text_frame.paragraphs[0]
p_gh.text = "FOUR OPTICAL GESTURES (APDS-9960)"
p_gh.font.name = FONT_FAMILY
p_gh.font.size = Pt(16)
p_gh.font.bold = True
p_gh.font.color.rgb = COLOR_ACCENT

gestures_data = [
    ("SWIPE UP", "Log Habit (+1)", "Dedicated habit done trigger; cat purrs"),
    ("SWIPE RIGHT", "Next Habit", "Carousel forward; eyes glance right"),
    ("SWIPE LEFT", "Previous Habit", "Carousel backward; eyes glance left"),
    ("HOVER CLOSE", "Pet / Silence", "Hold ~1.5 s to silence posture alerts")
]

g_top = 1.95
for g_title, g_action, g_sub in gestures_data:
    g_box = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.6), Inches(g_top), Inches(5.8), Inches(1.0))
    g_box.fill.solid()
    g_box.fill.fore_color.rgb = COLOR_CARD
    g_box.line.color.rgb = COLOR_CARD_BORDER
    g_box.line.width = Pt(1)

    gtf = g_box.text_frame
    gtf.margin_left = Inches(0.2)
    gtf.margin_top = Inches(0.12)

    p1 = gtf.paragraphs[0]
    p1.text = f"{g_title}  →  {g_action}"
    p1.font.name = FONT_FAMILY
    p1.font.size = Pt(16)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_TEXT

    p2 = gtf.add_paragraph()
    p2.text = g_sub
    p2.font.name = FONT_FAMILY
    p2.font.size = Pt(13)
    p2.font.color.rgb = COLOR_SECONDARY

    g_top += 1.15

# Right Column: Finite State Machine Moods
tb_m_header = s5.shapes.add_textbox(Inches(6.8), Inches(1.5), Inches(5.9), Inches(0.4))
p_mh = tb_m_header.text_frame.paragraphs[0]
p_mh.text = "SEVEN-STATE EMOTIVE FINITE STATE MACHINE"
p_mh.font.name = FONT_FAMILY
p_mh.font.size = Pt(16)
p_mh.font.bold = True
p_mh.font.color.rgb = COLOR_ACCENT

moods_data = [
    ("Happy (Default)", "Tasks on track, user working at desk"),
    ("Excited", "Swipe UP / Hover close (+1 habit done)"),
    ("Thirsty / Nudge", "Habit overdue > 90 min (droopy eyes)"),
    ("Sleepy / Idle", "PIR inactive > 10 min (closed eye slits)"),
    ("Curious / Welcome", "PIR detects motion after sleep state"),
    ("Cranky / Posture", "Continuous desk sitting > 50 min alert"),
    ("Celebrate", "All daily habit targets reached (100%)")
]

m_top = 1.95
for m_name, m_trigger in moods_data:
    m_box = s5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(m_top), Inches(5.9), Inches(0.58))
    m_box.fill.solid()
    m_box.fill.fore_color.rgb = COLOR_CARD
    m_box.line.color.rgb = COLOR_CARD_BORDER
    m_box.line.width = Pt(1)

    mtf = m_box.text_frame
    mtf.margin_left = Inches(0.2)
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

    m_top += 0.65

# Footer Bar: Non-blocking firmware note
footer_box = s5.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(6.6), Inches(12.133), Inches(0.45))
footer_box.fill.solid()
footer_box.fill.fore_color.rgb = COLOR_CARD
footer_box.line.color.rgb = COLOR_ACCENT
footer_box.line.width = Pt(1)
ftf = footer_box.text_frame
ftf.margin_top = Inches(0.08)
p_foot = ftf.paragraphs[0]
p_foot.text = "FIRMWARE ARCHITECTURE: 100% Non-blocking millis() loop with hardware interrupts — zero delay() calls."
p_foot.font.name = FONT_FAMILY
p_foot.font.size = Pt(13)
p_foot.font.bold = True
p_foot.font.color.rgb = COLOR_TEXT
p_foot.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s5,
    "Beneath the cute exterior is robust embedded engineering. Gesture recognition uses optical phase-shift detection across four directional infrared photodiodes, processed via hardware interrupts. The cat runs a non-blocking Finite State Machine evaluating presence, time elapsed, and habit progress without a single blocking delay() call, ensuring the Wi-Fi web server stays 100% responsive.\n\n[Note for Damini: Be prepared to explain how millis() prevents web server hangs]."
)

# =========================================================================
# SLIDE 6: Live Demo Slide
# =========================================================================
s6 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s6)
add_header(s6, "Live demo")

# Large empty rounded frame for Live Prototype / Backup Video
demo_frame = s6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.5), Inches(1.7), Inches(10.333), Inches(4.2))
demo_frame.fill.solid()
demo_frame.fill.fore_color.rgb = COLOR_CARD
demo_frame.line.color.rgb = COLOR_ACCENT
demo_frame.line.width = Pt(2.5)

d_tf = demo_frame.text_frame
d_tf.word_wrap = True
d_tf.margin_top = Inches(1.6)

p_df1 = d_tf.paragraphs[0]
p_df1.text = "Live prototype / backup video"
p_df1.font.name = FONT_FAMILY
p_df1.font.size = Pt(32)
p_df1.font.bold = True
p_df1.font.color.rgb = COLOR_TEXT
p_df1.alignment = PP_ALIGN.CENTER

p_df2 = d_tf.add_paragraph()
p_df2.text = "[Place live prototype on desk facing judges; pre-recorded video queued on laptop]"
p_df2.font.name = FONT_FAMILY
p_df2.font.size = Pt(18)
p_df2.font.color.rgb = COLOR_SECONDARY
p_df2.alignment = PP_ALIGN.CENTER

# Three-Step Caption Flow
step_box = s6.shapes.add_textbox(Inches(1.5), Inches(6.2), Inches(10.333), Inches(0.8))
stf = step_box.text_frame
stf.word_wrap = True
p_step = stf.paragraphs[0]
p_step.text = "1. Sit down.  →  2. Swipe up.  →  3. Cat purrs, counter advances."
p_step.font.name = FONT_FAMILY
p_step.font.size = Pt(22)
p_step.font.bold = True
p_step.font.color.rgb = COLOR_ACCENT
p_step.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s6,
    "Watch as I sit at the desk: the PIR sensor detects motion, and PurrPal's eyes immediately open with a welcoming chime. Now, I take a sip of water. Without touching anything, I make a quick upward swipe over the sensor: the cat blinks happily, purrs, and the water progress counter advances. If I swipe right, I seamlessly browse to my 20-20-20 eye rest habit.\n\n[Note for Damini: Rehearse this exact 3-step sequence 5 times before the live presentation; keep backup video queued in VLC]."
)

# =========================================================================
# SLIDE 7: Ergonomics and Privacy
# =========================================================================
s7 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s7)
add_header(s7, "Ergonomics and privacy")

# Top: 05_ergonomics.png full width
s7.shapes.add_picture("images/05_ergonomics.png", Inches(0.6), Inches(1.6), Inches(12.133), Inches(2.9))
add_caption(s7, Inches(10.5), Inches(4.15), Inches(2.2), "Concept render")

# Bottom: 3 Bullets (max 12 words per bullet, >= 20 pt)
tb7 = s7.shapes.add_textbox(Inches(0.6), Inches(4.7), Inches(12.133), Inches(2.3))
tf7 = tb7.text_frame
tf7.word_wrap = True

bullets_s7 = [
    "50-minute sitting alert warns against sedentary spine fatigue and posture slouching.",
    "Fully offline, zero cloud architecture guarantees complete student habit and biometric privacy.",
    "Captive-portal setup with auto time sync runs without routers or internet."
]

for i, b_text in enumerate(bullets_s7):
    p = tf7.paragraphs[0] if i == 0 else tf7.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(21)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(12)

add_speaker_notes(
    s7,
    "Unlike commercial smart gadgets that sell your daily habits to the cloud, PurrPal is fully offline, zero cloud. You configure tasks once through its self-hosted Wi-Fi hotspot which automatically syncs your phone's clock. Furthermore, if you sit continuously for over 50 minutes, the cat glares sternly to protect your spine and remind you to stretch.\n\n[Note for Damini: Reiterate the ergonomic benefits strongly to judges]."
)

# =========================================================================
# SLIDE 8: Closing Slide
# =========================================================================
s8 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(s8)
add_header(s8, "Frugal, private, ergonomic")

# Left Column: Bullets (max 12 words per bullet, >= 20 pt)
tb8 = s8.shapes.add_textbox(Inches(0.6), Inches(1.8), Inches(6.5), Inches(4.8))
tf8 = tb8.text_frame
tf8.word_wrap = True

bullets_s8 = [
    "Built entirely from lab-issued components with zero personal budget expenditure.",
    "Future: custom PCB, 3D-printed enclosure, and multi-device BLE synchronization.",
    "Open-source frugal embedded design empowers fellow students to build habit companions."
]

for i, b_text in enumerate(bullets_s8):
    p = tf8.paragraphs[0] if i == 0 else tf8.add_paragraph()
    p.text = "•  " + b_text
    p.font.name = FONT_FAMILY
    p.font.size = Pt(21)
    p.font.color.rgb = COLOR_TEXT
    p.space_after = Pt(24)

# Right Column: Big Closing Card
close_card = s8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.5), Inches(1.8), Inches(5.2), Inches(4.8))
close_card.fill.solid()
close_card.fill.fore_color.rgb = COLOR_CARD
close_card.line.color.rgb = COLOR_ACCENT
close_card.line.width = Pt(2)

ctf = close_card.text_frame
ctf.word_wrap = True
ctf.margin_top = Inches(1.1)

p_c1 = ctf.paragraphs[0]
p_c1.text = "Thank you."
p_c1.font.name = FONT_FAMILY
p_c1.font.size = Pt(44)
p_c1.font.bold = True
p_c1.font.color.rgb = COLOR_TEXT
p_c1.alignment = PP_ALIGN.CENTER
p_c1.space_after = Pt(10)

p_c2 = ctf.add_paragraph()
p_c2.text = "Questions?"
p_c2.font.name = FONT_FAMILY
p_c2.font.size = Pt(40)
p_c2.font.bold = True
p_c2.font.color.rgb = COLOR_ACCENT
p_c2.alignment = PP_ALIGN.CENTER
p_c2.space_after = Pt(24)

p_c3 = ctf.add_paragraph()
p_c3.text = "Damini Sori  |  IIIT Naya Raipur\nCOMET Ideathon 1.0"
p_c3.font.name = FONT_FAMILY
p_c3.font.size = Pt(18)
p_c3.font.color.rgb = COLOR_SECONDARY
p_c3.alignment = PP_ALIGN.CENTER

add_speaker_notes(
    s8,
    "In conclusion, PurrPal bridges human-computer interaction, ergonomics, and frugal engineering. It proves that meaningful ambient hardware does not require expensive sensors or complex cloud servers. Thank you, and I am now ready for your questions.\n\n[Note for Damini: Take a breath, smile, and invite judges to inspect the hardware on your desk]."
)

output_pptx = "PurrPal_COMET_Ideathon.pptx"
prs.save(output_pptx)
print(f"Presentation successfully saved: {output_pptx} ({os.path.getsize(output_pptx)} bytes)")
