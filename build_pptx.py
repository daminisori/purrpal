import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

# =============================================================================
# PURRPAL DESIGN SYSTEM — Refined Navy + PurrPal Pastel Highlights
# =============================================================================
C_BG          = RGBColor(12, 21, 46)    # #0C152E Deep Midnight Navy
C_SURFACE     = RGBColor(21, 34, 70)    # #152246 Elevated Card Navy
C_SURFACE_ALT = RGBColor(28, 44, 88)    # #1C2C58 Highlight Surface
C_BORDER      = RGBColor(49, 73, 130)   # #314982 Subtle Card Border
C_WHITE       = RGBColor(255, 255, 255)
C_SLATE       = RGBColor(190, 202, 226) # Body secondary text
C_MUTED       = RGBColor(138, 155, 190)

C_AMBER       = RGBColor(246, 186, 68)  # Primary Warm Accent
C_MINT        = RGBColor(124, 217, 186) # APDS / Healthy Mint
C_SKY         = RGBColor(120, 194, 245) # Study / OLED Sky
C_PINK        = RGBColor(244, 154, 178) # PIR / Cranky Coral-Pink
C_OLED_BG     = RGBColor(7, 12, 18)     # True SSD1306 Black
C_OLED_CYAN   = RGBColor(115, 238, 255) # Crisp SSD1306 Pixel Glow

FONT = "Calibri"
TOTAL_SLIDES = 10

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def set_bg(slide, color=C_BG):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_chrome(slide, slide_num, kicker, title_text):
    """Consistent top bar: kicker pill, bold headline, top accent line, slide number."""
    # Top accent hairline
    bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(0.32), Inches(0.48), Inches(0.06))
    bar.fill.solid()
    bar.fill.fore_color.rgb = C_AMBER
    bar.line.fill.background()

    # Kicker
    tk = slide.shapes.add_textbox(Inches(1.18), Inches(0.22), Inches(8.5), Inches(0.3))
    tfk = tk.text_frame
    tfk.margin_left = tfk.margin_top = tfk.margin_right = tfk.margin_bottom = 0
    pk = tfk.paragraphs[0]
    pk.text = kicker.upper()
    pk.font.name = FONT
    pk.font.size = Pt(11)
    pk.font.bold = True
    pk.font.color.rgb = C_AMBER

    # Slide counter badge top-right
    tn = slide.shapes.add_textbox(Inches(11.3), Inches(0.22), Inches(1.43), Inches(0.3))
    tfn = tn.text_frame
    tfn.margin_left = tfn.margin_top = tfn.margin_right = tfn.margin_bottom = 0
    pn = tfn.paragraphs[0]
    pn.text = f"{slide_num:02d} / {TOTAL_SLIDES:02d}"
    pn.font.name = FONT
    pn.font.size = Pt(12)
    pn.font.bold = True
    pn.font.color.rgb = C_MUTED
    pn.alignment = PP_ALIGN.RIGHT

    # Main Slide Title
    tt = slide.shapes.add_textbox(Inches(0.6), Inches(0.52), Inches(12.13), Inches(0.65))
    tft = tt.text_frame
    tft.word_wrap = True
    tft.margin_left = tft.margin_top = tft.margin_right = tft.margin_bottom = 0
    pt = tft.paragraphs[0]
    pt.text = title_text
    pt.font.name = FONT
    pt.font.size = Pt(34)
    pt.font.bold = True
    pt.font.color.rgb = C_WHITE

    # Subtle bottom footer
    tf_foot = slide.shapes.add_textbox(Inches(0.6), Inches(7.12), Inches(12.13), Inches(0.26))
    ff = tf_foot.text_frame
    ff.margin_left = ff.margin_top = ff.margin_right = ff.margin_bottom = 0
    pf = ff.paragraphs[0]
    pf.text = "PurrPal  |  COMET Ideathon 1.0  |  Damini Sori (IIIT Naya Raipur)"
    pf.font.name = FONT
    pf.font.size = Pt(10)
    pf.font.color.rgb = C_MUTED


def add_rounded_card(slide, left, top, width, height, fill=C_SURFACE, border=C_BORDER, border_pt=1.0):
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    box.adjustments[0] = 0.06
    box.fill.solid()
    box.fill.fore_color.rgb = fill
    if border:
        box.line.color.rgb = border
        box.line.width = Pt(border_pt)
    else:
        box.line.fill.background()
    return box


def add_picture_fit(slide, path, left_in, top_in, max_w_in, max_h_in, align_center=True):
    """Places image preserving exact native aspect ratio inside max_w x max_h."""
    with Image.open(path) as im:
        iw, ih = im.size
    ratio = iw / ih
    w = max_w_in
    h = w / ratio
    if h > max_h_in:
        h = max_h_in
        w = h * ratio
    x = left_in + ((max_w_in - w) / 2.0 if align_center else 0.0)
    y = top_in + ((max_h_in - h) / 2.0 if align_center else 0.0)
    return slide.shapes.add_picture(path, Inches(x), Inches(y), width=Inches(w), height=Inches(h))


def add_oled_mockup(slide, left_in, top_in, width_in, title_top, face_lines, footer_text, accent=C_OLED_CYAN):
    """Draws a stylized SSD1306 128x64 OLED hardware bezel with pixel art text."""
    # PCB Blue/Dark carrier
    pcb = add_rounded_card(slide, left_in, top_in, width_in, width_in * 0.68, fill=RGBColor(21, 52, 92), border=C_SKY, border_pt=1.2)
    pcb.adjustments[0] = 0.08
    # 4 header pins label
    pins = slide.shapes.add_textbox(Inches(left_in), Inches(top_in + 0.05), Inches(width_in), Inches(0.22))
    pf = pins.text_frame
    pf.margin_top = pf.margin_bottom = 0
    pp = pf.paragraphs[0]
    pp.text = "GND    VCC    SCL    SDA"
    pp.font.name = "Consolas"
    pp.font.size = Pt(8)
    pp.font.bold = True
    pp.font.color.rgb = C_SLATE
    pp.alignment = PP_ALIGN.CENTER

    # Black OLED glass
    glass_h = width_in * 0.50
    glass = add_rounded_card(slide, left_in + 0.14, top_in + 0.28, width_in - 0.28, glass_h, fill=C_OLED_BG, border=RGBColor(45, 65, 95), border_pt=1)
    glass.adjustments[0] = 0.03
    tf = glass.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.12)
    tf.margin_top = Inches(0.1)

    p0 = tf.paragraphs[0]
    p0.text = title_top
    p0.font.name = "Consolas"
    p0.font.size = Pt(9.5)
    p0.font.bold = True
    p0.font.color.rgb = C_SLATE
    p0.alignment = PP_ALIGN.CENTER
    p0.space_after = Pt(6)

    for line in face_lines:
        pl = tf.add_paragraph()
        pl.text = line
        pl.font.name = "Consolas"
        pl.font.size = Pt(14)
        pl.font.bold = True
        pl.font.color.rgb = accent
        pl.alignment = PP_ALIGN.CENTER
        pl.space_after = Pt(2)

    if footer_text:
        pf2 = tf.add_paragraph()
        pf2.text = footer_text
        pf2.font.name = "Consolas"
        pf2.font.size = Pt(9.5)
        pf2.font.color.rgb = C_AMBER
        pf2.alignment = PP_ALIGN.CENTER


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


# =============================================================================
# SLIDE 1: HERO COVER
# =============================================================================
s1 = prs.slides.add_slide(BLANK)
set_bg(s1)

hero_src = "images/02_hero.png"
hero_ov = "images/02_hero_overlay.png"
im_h = Image.open(hero_src).convert("RGBA").resize((1920, 1080))
ov = Image.new("RGBA", im_h.size, (10, 18, 40, 165))
Image.alpha_composite(im_h, ov).save(hero_ov)
s1.shapes.add_picture(hero_ov, Inches(0), Inches(0), width=Inches(13.333), height=Inches(7.5))

# Left vertical accent bar
hbar = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(1.45), Inches(0.10), Inches(3.25))
hbar.fill.solid()
hbar.fill.fore_color.rgb = C_AMBER
hbar.line.fill.background()

# Hero title block
tb1 = s1.shapes.add_textbox(Inches(1.12), Inches(1.4), Inches(11.3), Inches(3.5))
tf1 = tb1.text_frame
tf1.word_wrap = True

p_tag = tf1.paragraphs[0]
p_tag.text = "COMET IDEATHON 1.0  ·  HARDWARE IDEA TRACK"
p_tag.font.name = FONT
p_tag.font.size = Pt(16)
p_tag.font.bold = True
p_tag.font.color.rgb = C_AMBER
p_tag.space_after = Pt(14)

p_h1 = tf1.add_paragraph()
p_h1.text = "PurrPal: Touchless Ambient Habit Pet"
p_h1.font.name = FONT
p_h1.font.size = Pt(48)
p_h1.font.bold = True
p_h1.font.color.rgb = C_WHITE
p_h1.space_after = Pt(14)

p_sub = tf1.add_paragraph()
p_sub.text = "An expressive ESP8266 OLED desk cat powered by APDS-9960 air gestures,\nPIR focus accountability, an offline Wi-Fi portal, and a touchless mini-game."
p_sub.font.name = FONT
p_sub.font.size = Pt(20)
p_sub.font.color.rgb = C_SLATE
p_sub.space_after = Pt(18)

p_auth = tf1.add_paragraph()
p_auth.text = "Damini Sori  |  IIIT Naya Raipur  |  Live Studio: purrpal-studio.vercel.app"
p_auth.font.name = FONT
p_auth.font.size = Pt(16)
p_auth.font.bold = True
p_auth.font.color.rgb = C_MINT

# Bottom 4 KPI Pills
kpis = [
    ("₹0 LAB BOM", "Built from institute components", C_AMBER),
    ("11 CAT MOODS", "Self-Intro, Study & Cranky Guard", C_SKY),
    ("100% TOUCHLESS", "APDS-9960 Wave + Air Slider", C_MINT),
    ("20s FISH GAME", "Zero Manual Buttons Needed", C_PINK),
]
kx = 0.8
for k_val, k_lbl, k_col in kpis:
    kc = add_rounded_card(s1, kx, 5.45, 2.8, 1.12, fill=RGBColor(14, 24, 52), border=k_col, border_pt=1.4)
    ktf = kc.text_frame
    ktf.word_wrap = True
    ktf.margin_left = ktf.margin_right = Inches(0.18)
    ktf.margin_top = Inches(0.18)
    pv = ktf.paragraphs[0]
    pv.text = k_val
    pv.font.name = FONT
    pv.font.size = Pt(18)
    pv.font.bold = True
    pv.font.color.rgb = k_col
    pv.space_after = Pt(4)
    pl = ktf.add_paragraph()
    pl.text = k_lbl
    pl.font.name = FONT
    pl.font.size = Pt(12.5)
    pl.font.color.rgb = C_WHITE
    kx += 2.98

add_notes(
    s1,
    "Good morning, respected judges. Smartphone habit trackers fail because the phone itself is the biggest engine of distraction. Today I present PurrPal — a touchless, expressive ESP8266 OLED desk cat built for 0 rupees personal budget that tracks habits with mid-air waves, enforces Study Mode with PIR presence sensing, and rewards breaks with a hands-free mini-game."
)


# =============================================================================
# SLIDE 2: THE PROBLEM
# =============================================================================
s2 = prs.slides.add_slide(BLANK)
set_bg(s2)
add_chrome(s2, 2, "01 · Problem Space", "Your phone is the distraction")

prob_cards = [
    ("Context-Switching Loop", "Opening a phone app to log a 5-second drink often turns into 20 minutes of social scrolling.", C_PINK),
    ("High Friction on Desk", "Noisy popups break deep study flow, while physical buttons collect dust and require contact.", C_AMBER),
    ("Invisible Micro-Habits", "Students forget hydration, 20-20-20 eye rests, and posture breaks without gentle ambient accountability.", C_SKY),
]

py = 1.45
for p_t, p_d, p_c in prob_cards:
    pc = add_rounded_card(s2, 0.6, py, 6.05, 1.38, fill=C_SURFACE, border=C_BORDER)
    accent_strip = s2.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(py + 0.16), Inches(0.08), Inches(1.06))
    accent_strip.fill.solid()
    accent_strip.fill.fore_color.rgb = p_c
    accent_strip.line.fill.background()

    ptf = pc.text_frame
    ptf.word_wrap = True
    ptf.margin_left = Inches(0.28)
    ptf.margin_right = Inches(0.2)
    ptf.margin_top = Inches(0.16)
    p1 = ptf.paragraphs[0]
    p1.text = p_t
    p1.font.name = FONT
    p1.font.size = Pt(18)
    p1.font.bold = True
    p1.font.color.rgb = p_c
    p1.space_after = Pt(4)
    p2 = ptf.add_paragraph()
    p2.text = p_d
    p2.font.name = FONT
    p2.font.size = Pt(14.5)
    p2.font.color.rgb = C_WHITE
    py += 1.54

# Bottom Insight Strip
ins = add_rounded_card(s2, 0.6, 6.12, 6.05, 0.82, fill=C_SURFACE_ALT, border=C_AMBER, border_pt=1.3)
itf = ins.text_frame
itf.word_wrap = True
itf.margin_left = Inches(0.22)
itf.margin_top = Inches(0.14)
pi = itf.paragraphs[0]
pi.text = "DESIGN INSIGHT: Keep habit tracking off the phone — move feedback onto an ambient, silent physical pet."
pi.font.name = FONT
pi.font.size = Pt(13.5)
pi.font.bold = True
pi.font.color.rgb = C_AMBER

# Right Visual Container (aspect-ratio safe!)
add_rounded_card(s2, 6.95, 1.45, 5.78, 5.49, fill=C_SURFACE, border=C_BORDER)
add_picture_fit(s2, "images/01_problem.png", 7.12, 1.65, 5.44, 4.75)
cap2 = s2.shapes.add_textbox(Inches(7.12), Inches(6.5), Inches(5.44), Inches(0.32))
p_c2 = cap2.text_frame.paragraphs[0]
p_c2.text = "Smartphone distraction breaks student flow  (Concept render)"
p_c2.font.name = FONT
p_c2.font.size = Pt(11.5)
p_c2.font.color.rgb = C_MUTED
p_c2.alignment = PP_ALIGN.CENTER

add_notes(
    s2,
    "Every time a student picks up their smartphone to check a timer or habit app, they invite distraction. Physical desk buttons are also easy to ignore. PurrPal solves this by taking habit logging, focus accountability, and break rewards completely off the smartphone."
)


# =============================================================================
# SLIDE 3: THE SOLUTION
# =============================================================================
s3 = prs.slides.add_slide(BLANK)
set_bg(s3)
add_chrome(s3, 3, "02 · Solution", "Meet PurrPal: calm ambient accountability")

sol_items = [
    ("Zero-Clutter Animated OLED", "128x64 display renders a clean 2-zone cat face (11 moods), custom name greeting & slim task bar.", C_SKY),
    ("Touchless APDS-9960 Control", "Single wave logs habits (+10 XP), double wave flips views, hover pets, triple wave plays Fish Game.", C_MINT),
    ("PIR Focus & Posture Sentinel", "Detects desk presence silently — triggers Cranky alert if you leave Study Mode or sit >50 min.", C_PINK),
    ("Dual Offline + Cloud Ecosystem", "Self-hosted Wi-Fi 'PurrPal-Cat' (192.168.4.1) works offline; optional sync to PurrPal Studio on Vercel.", C_AMBER),
]

sy = 1.42
for s_t, s_d, s_c in sol_items:
    sc = add_rounded_card(s3, 0.6, sy, 6.05, 1.24, fill=C_SURFACE, border=C_BORDER)
    dot = s3.shapes.add_shape(MSO_SHAPE.OVAL, Inches(0.8), Inches(sy + 0.24), Inches(0.18), Inches(0.18))
    dot.fill.solid()
    dot.fill.fore_color.rgb = s_c
    dot.line.fill.background()

    stf = sc.text_frame
    stf.word_wrap = True
    stf.margin_left = Inches(0.55)
    stf.margin_right = Inches(0.2)
    stf.margin_top = Inches(0.14)
    p1 = stf.paragraphs[0]
    p1.text = s_t
    p1.font.name = FONT
    p1.font.size = Pt(17)
    p1.font.bold = True
    p1.font.color.rgb = s_c
    p1.space_after = Pt(3)
    p2 = stf.add_paragraph()
    p2.text = s_d
    p2.font.name = FONT
    p2.font.size = Pt(13.5)
    p2.font.color.rgb = C_WHITE
    sy += 1.38

add_rounded_card(s3, 6.95, 1.42, 5.78, 5.4, fill=C_SURFACE, border=C_BORDER)
add_picture_fit(s3, "images/03_swipe.png", 7.12, 1.62, 5.44, 4.68)
cap3 = s3.shapes.add_textbox(Inches(7.12), Inches(6.42), Inches(5.44), Inches(0.32))
p_c3 = cap3.text_frame.paragraphs[0]
p_c3.text = "Touchless hand swipe interaction above desk OLED  (Concept render)"
p_c3.font.name = FONT
p_c3.font.size = Pt(11.5)
p_c3.font.color.rgb = C_MUTED
p_c3.alignment = PP_ALIGN.CENTER

add_notes(
    s3,
    "PurrPal sits calmly beside your laptop. Its OLED face reacts to your hydration, study focus, and presence. You never need to touch greasy buttons or unlock your phone: just wave in mid-air to check off habits, pet the cat, or launch a 20-second break game."
)


# =============================================================================
# SLIDE 4: EXPRESSIVE OLED COMPANION (Visual 06_moods.png + 11 States)
# =============================================================================
s4 = prs.slides.add_slide(BLANK)
set_bg(s4)
add_chrome(s4, 4, "03 · Personality Engine", "11-state emotive finite state machine")

# Top Hero Visual: 06_moods.png unstretched!
add_rounded_card(s4, 0.6, 1.38, 12.13, 3.65, fill=RGBColor(7, 14, 22), border=C_SKY, border_pt=1.2)
add_picture_fit(s4, "images/06_moods.png", 0.75, 1.46, 11.83, 3.48)

# Bottom 4 State Group Cards (aligned under visual)
mood_groups = [
    ("Positive & Reward", "Happy · Curious · Excited · Wink\nLove (<3) · Celebrate (100%)", C_MINT),
    ("Personal Self-Intro", "Custom name via Portal / Studio\nWaves paw: \"HI! I'M MOCHI!\"", C_AMBER),
    ("Study & Cranky Guard", "Study Mode: Glasses + Countdown\nCranky >_< if PIR sees you leave!", C_PINK),
    ("Ambient Wellness", "Thirsty cup nudge on backlog\nSleepy loaf zZZ after 30s idle", C_SKY),
]
mx = 0.6
for mg_t, mg_d, mg_c in mood_groups:
    mc = add_rounded_card(s4, mx, 5.22, 2.88, 1.65, fill=C_SURFACE, border=mg_c, border_pt=1.2)
    mtf = mc.text_frame
    mtf.word_wrap = True
    mtf.margin_left = mtf.margin_right = Inches(0.18)
    mtf.margin_top = Inches(0.18)
    p1 = mtf.paragraphs[0]
    p1.text = mg_t
    p1.font.name = FONT
    p1.font.size = Pt(16)
    p1.font.bold = True
    p1.font.color.rgb = mg_c
    p1.space_after = Pt(8)
    p2 = mtf.add_paragraph()
    p2.text = mg_d
    p2.font.name = FONT
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_WHITE
    mx += 3.08

add_notes(
    s4,
    "Our 11-state Finite State Machine gives PurrPal real personality on a monochrome 128x64 OLED. Moods cover everyday happiness, petting love hearts, custom-named self-introductions, Study Mode focus glasses, cranky alerts when you abandon your study chair, and cozy sleepy naps when the desk is empty."
)


# =============================================================================
# SLIDE 5: TOUCHLESS APDS-9960 GESTURE MATRIX
# =============================================================================
s5 = prs.slides.add_slide(BLANK)
set_bg(s5)
add_chrome(s5, 5, "04 · Touchless Sensing", "Zero buttons — pure mid-air APDS-9960 control")

# Left Table: All 5 Gestures cleanly formatted
g_table_card = add_rounded_card(s5, 0.6, 1.42, 7.6, 5.38, fill=C_SURFACE, border=C_BORDER)
tbl_shape = s5.shapes.add_table(6, 3, Inches(0.8), Inches(1.62), Inches(7.2), Inches(4.95))
gt = tbl_shape.table
gt.columns[0].width = Inches(1.85)
gt.columns[1].width = Inches(1.85)
gt.columns[2].width = Inches(3.50)

g_headers = ["Gesture", "Hand Motion", "System Action"]
g_rows = [
    ["1x Quick Wave", "1 pass (60-600 ms)", "Logs +1 habit, +10 XP & Winks"],
    ["2x Double Wave", "2 passes (0.25-1.1 s)", "Flips Cat View <-> Habits Dashboard"],
    ["3x Triple Wave", "3 rapid waves", "Launches 20s 'Catch the Treat' Game"],
    ["Short Palm Hover", "Hold ~0.7 - 1.7 s", "Touchless Pet: Love (<3) & +5 XP"],
    ["Long Palm Cover", "Cover > 1.8 s (1.5s game)", "Peek-a-Boo Sleep / Exit Fish Game"],
]

for ci, ht in enumerate(g_headers):
    cell = gt.cell(0, ci)
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    cell.fill.solid()
    cell.fill.fore_color.rgb = RGBColor(16, 28, 60)
    p = cell.text_frame.paragraphs[0]
    p.text = ht
    p.font.name = FONT
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_AMBER

for ri, row in enumerate(g_rows):
    for ci, val in enumerate(row):
        cell = gt.cell(ri + 1, ci)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SURFACE_ALT if ri % 2 == 0 else C_SURFACE
        p = cell.text_frame.paragraphs[0]
        p.text = val
        p.font.name = FONT
        p.font.size = Pt(13)
        p.font.bold = (ci == 0)
        p.font.color.rgb = C_MINT if ci == 0 else C_WHITE

# Right Panel: Engineering Reliability Highlights
eng_cards = [
    ("Auto-Gain Calibration", "On boot, APDS-9960 cycles 4x -> 16x -> 64x ALS gain so shadow waves work in sunlit labs or dim hostels.", C_SKY),
    ("Dual IR + Light Engine", "Combines Clear Light shadow (CDATAL) with reflected IR Proximity (PDATA) for smooth height tracking.", C_MINT),
    ("Non-Blocking millis()", "Zero delay() loops in main executive loop(): OLED 30 FPS + Wi-Fi AP + Cloud Sync stay instant.", C_AMBER),
]
ey = 1.42
for et, ed, ec in eng_cards:
    rc = add_rounded_card(s5, 8.45, ey, 4.28, 1.68, fill=C_SURFACE, border=ec, border_pt=1.2)
    rtf = rc.text_frame
    rtf.word_wrap = True
    rtf.margin_left = rtf.margin_right = Inches(0.22)
    rtf.margin_top = Inches(0.18)
    p1 = rtf.paragraphs[0]
    p1.text = et
    p1.font.name = FONT
    p1.font.size = Pt(16)
    p1.font.bold = True
    p1.font.color.rgb = ec
    p1.space_after = Pt(6)
    p2 = rtf.add_paragraph()
    p2.text = ed
    p2.font.name = FONT
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_WHITE
    ey += 1.85

add_notes(
    s5,
    "Our optical gesture stack uses dual ambient shadow sensing plus reflected IR proximity on the APDS-9960. Auto-gain calibration on startup adjusts from 4x to 64x so room brightness never breaks detection. Three quick waves even start a break mini-game hands-free!"
)


# =============================================================================
# SLIDE 6: REAL BREADBOARD HARDWARE & PIN ARCHITECTURE
# =============================================================================
s6 = prs.slides.add_slide(BLANK)
set_bg(s6)
add_chrome(s6, 6, "05 · Hardware Architecture", "Frugal lab-built ESP8266 breadboard prototype")

# Left: Stunning Breadboard Render (1376x768 16:9 exact fit!)
add_rounded_card(s6, 0.6, 1.42, 7.35, 4.55, fill=C_SURFACE, border=C_BORDER)
add_picture_fit(s6, "images/esp8266_breadboard_wiring_diagram.jpg", 0.72, 1.54, 7.11, 4.0)
cap6 = s6.shapes.add_textbox(Inches(0.72), Inches(5.6), Inches(7.11), Inches(0.28))
p_c6 = cap6.text_frame.paragraphs[0]
p_c6.text = "NodeMCU ESP-12E · 0.96\" OLED · APDS-9960 · PIR Sensor · Pushbutton  (Silent Muted Mode)"
p_c6.font.name = FONT
p_c6.font.size = Pt(11)
p_c6.font.color.rgb = C_SLATE
p_c6.alignment = PP_ALIGN.CENTER

# Bottom-left Quick Stats strip
hw_pills = [
    ("I2C SHARED BUS", "0x3C OLED + 0x39 APDS on D1/D2", C_SKY),
    ("EEPROM PERSISTENCE", "Saves habits, Bond XP, name & Wi-Fi", C_MINT),
]
hx = 0.6
for ht, hd, hc in hw_pills:
    hp = add_rounded_card(s6, hx, 6.1, 3.6, 0.85, fill=C_SURFACE_ALT, border=hc, border_pt=1.0)
    htf = hp.text_frame
    htf.word_wrap = True
    htf.margin_left = Inches(0.16)
    htf.margin_top = Inches(0.1)
    p1 = htf.paragraphs[0]
    p1.text = ht
    p1.font.name = FONT
    p1.font.size = Pt(12)
    p1.font.bold = True
    p1.font.color.rgb = hc
    p2 = htf.add_paragraph()
    p2.text = hd
    p2.font.name = FONT
    p2.font.size = Pt(11.5)
    p2.font.color.rgb = C_WHITE
    hx += 3.75

# Right: Verified Pin Map Table + Firmware Modules Box
add_rounded_card(s6, 8.15, 1.42, 4.58, 5.53, fill=C_SURFACE, border=C_BORDER)
pin_tbl = s6.shapes.add_table(7, 3, Inches(8.35), Inches(1.62), Inches(4.18), Inches(3.25)).table
pin_tbl.columns[0].width = Inches(0.75)
pin_tbl.columns[1].width = Inches(1.30)
pin_tbl.columns[2].width = Inches(2.13)

p_headers = ["Pin", "Signal", "Connected Module"]
p_rows = [
    ["D1", "GPIO 5 (SCL)", "OLED & APDS-9960"],
    ["D2", "GPIO 4 (SDA)", "OLED & APDS-9960"],
    ["D0", "GPIO 16", "PIR Motion Sentinel"],
    ["D6", "GPIO 12", "APDS Gesture INT"],
    ["D7", "GPIO 13", "Tactile Button (Pullup)"],
    ["Wi-Fi", "AP + STA", "192.168.4.1 & Vercel"],
]

for ci, ht in enumerate(p_headers):
    cell = pin_tbl.cell(0, ci)
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    cell.fill.solid()
    cell.fill.fore_color.rgb = RGBColor(16, 28, 60)
    p = cell.text_frame.paragraphs[0]
    p.text = ht
    p.font.name = FONT
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = C_AMBER

for ri, row in enumerate(p_rows):
    for ci, val in enumerate(row):
        cell = pin_tbl.cell(ri + 1, ci)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SURFACE_ALT if ri % 2 == 0 else C_SURFACE
        p = cell.text_frame.paragraphs[0]
        p.text = val
        p.font.name = FONT
        p.font.size = Pt(11.5)
        p.font.bold = (ci == 0)
        p.font.color.rgb = C_AMBER if ci == 0 else C_WHITE

mod_box = add_rounded_card(s6, 8.35, 5.05, 4.18, 1.72, fill=C_SURFACE_ALT, border=C_SKY, border_pt=1.0)
mtf = mod_box.text_frame
mtf.word_wrap = True
mtf.margin_left = mtf.margin_right = Inches(0.18)
mtf.margin_top = Inches(0.14)
pm1 = mtf.paragraphs[0]
pm1.text = "MODULAR C++ HEADER ARCHITECTURE"
pm1.font.name = FONT
pm1.font.size = Pt(12)
pm1.font.bold = True
pm1.font.color.rgb = C_SKY
pm1.space_after = Pt(6)
pm2 = mtf.add_paragraph()
pm2.text = "PurrPal.ino coordinates 11 clean headers:\nconfig.h · display.h · cat.h · animations.h · gestures.h · motion.h · game.h · tasks.h · companion.h · webportal.h"
pm2.font.name = FONT
pm2.font.size = Pt(11.5)
pm2.font.color.rgb = C_WHITE

add_notes(
    s6,
    "Here is the verified breadboard wiring and modular firmware layout. Everything shares a compact ESP8266 NodeMCU: I2C on D1/D2 drives both the OLED and APDS-9960, D0 reads the PIR motion sensor, and D7 provides a fallback tactile button. Firmware is cleanly decoupled into 11 single-purpose headers."
)


# =============================================================================
# SLIDE 7: SIGNATURE FEATURES WITH NATIVE OLED SCREEN MOCKUPS
# =============================================================================
s7 = prs.slides.add_slide(BLANK)
set_bg(s7)
add_chrome(s7, 7, "06 · Smart Companion Modes", "Personalized greeting, study guard & studio sync")

cols_s7 = [
    (
        "0.6",
        "Custom Name & Wave Intro",
        C_AMBER,
        "HI! I'M MOCHI!",
        ["( ^ . ^ )/", ""],
        "SAVED IN EEPROM",
        "Set any companion name offline via 192.168.4.1 or Web Studio -> PurrPal waves & greets you on the OLED."
    ),
    (
        "4.7",
        "Study Timer + PIR Guard",
        C_PINK,
        "STUDY  24:35",
        ["( > _ < ) !", "AWAY > 10s!"],
        "FOCUS: CRANKY!",
        "Start 25m or 20s focus sprint with glasses + progress bar. Leaving your desk (>10s) turns PurrPal Cranky!"
    ),
    (
        "8.8",
        "Offline AP + Vercel Studio",
        C_MINT,
        "DASHBOARD  6/18",
        ["WATER  [###  ]", "EYE    [##   ]"],
        "PORTAL + CLOUD",
        "Captive portal 'PurrPal-Cat' edits OLED tasks & Bond XP offline — or mirrors live to purrpal-studio.vercel.app."
    ),
]

for cx_str, c_title, c_col, oled_hdr, oled_face, oled_foot, c_desc in cols_s7:
    cx = float(cx_str)
    add_rounded_card(s7, cx, 1.42, 3.93, 5.45, fill=C_SURFACE, border=c_col, border_pt=1.3)

    # Feature Header
    htb = s7.shapes.add_textbox(Inches(cx + 0.2), Inches(1.6), Inches(3.53), Inches(0.42))
    ph = htb.text_frame.paragraphs[0]
    ph.text = c_title
    ph.font.name = FONT
    ph.font.size = Pt(18)
    ph.font.bold = True
    ph.font.color.rgb = c_col
    ph.alignment = PP_ALIGN.CENTER

    # Real OLED Bezel Graphic inside card!
    add_oled_mockup(s7, cx + 0.24, 2.15, 3.45, oled_hdr, oled_face, oled_foot, accent=c_col)

    # Explanation copy underneath
    dtb = s7.shapes.add_textbox(Inches(cx + 0.22), Inches(4.78), Inches(3.49), Inches(1.9))
    dtf = dtb.text_frame
    dtf.word_wrap = True
    pd = dtf.paragraphs[0]
    pd.text = c_desc
    pd.font.name = FONT
    pd.font.size = Pt(14)
    pd.font.color.rgb = C_WHITE
    pd.alignment = PP_ALIGN.LEFT

add_notes(
    s7,
    "Here are three user-facing features judges can test live on our OLED mockups. First, type your pet's name offline to trigger a waving introduction. Second, start Study Mode: if PIR detects you left your chair mid-session for 10 seconds, the cat frowns crankily until you return. Third, manage tasks directly from either the offline 192.168.4.1 phone portal or Vercel Web Studio."
)


# =============================================================================
# SLIDE 8: "CATCH THE TREAT" BREAK MINI-GAME (Visual Game OLED Mockup)
# =============================================================================
s8 = prs.slides.add_slide(BLANK)
set_bg(s8)
add_chrome(s8, 8, "07 · Gesture-Only Break Game", "\"Catch the Treat\" — zero manual controls")

# Left: Large Live Game OLED Mockup Card
add_rounded_card(s8, 0.6, 1.42, 5.85, 5.45, fill=C_SURFACE, border=C_SKY, border_pt=1.4)
add_oled_mockup(
    s8, 0.85, 1.65, 5.35,
    "FISH: 8                     12s",
    ["  ><>         +          ><>", "", "      \\( ^ . ^ )/"],
    "20s ROUND  ->  +2x BOND XP",
    accent=C_OLED_CYAN
)

# Legend under Game OLED
lg = add_rounded_card(s8, 0.85, 5.48, 5.35, 1.15, fill=C_SURFACE_ALT, border=C_AMBER, border_pt=1.0)
ltf = lg.text_frame
ltf.word_wrap = True
ltf.margin_left = Inches(0.2)
ltf.margin_top = Inches(0.14)
pl1 = ltf.paragraphs[0]
pl1.text = "REWARD LOOP:  Pixel Fish (><>) = +1 pt   |   Star (+) = +3 pts"
pl1.font.name = FONT
pl1.font.size = Pt(13)
pl1.font.bold = True
pl1.font.color.rgb = C_AMBER
pl1.space_after = Pt(4)
pl2 = ltf.add_paragraph()
pl2.text = "End of round displays BREAK OVER! + earns 2x caught Bond XP, then returns to Celebrate."
pl2.font.name = FONT
pl2.font.size = Pt(12.5)
pl2.font.color.rgb = C_WHITE

# Right: 3 Clean Gesture Control Paths
game_steps = [
    ("1. Wave 3x to Start (Hands-Free)", "Triple quick wave over APDS-9960 enters VIEW_GAME immediately — pauses habit swipes during play.", C_MINT),
    ("2. Air Theremin Palm Steering", "Hold palm 2-15 cm above sensor: raise palm higher -> LEFT; lower palm closer -> RIGHT. Cover 1.5s to exit.", C_AMBER),
    ("3. Browser Webcam Hand Play", "On purrpal-studio.vercel.app, enable 'Hand Camera' to wave before your webcam — zero manual steer buttons or keys!", C_PINK),
]
gy = 1.42
for gt_title, gt_desc, gt_col in game_steps:
    gc = add_rounded_card(s8, 6.72, gy, 6.01, 1.66, fill=C_SURFACE, border=gt_col, border_pt=1.2)
    gtf = gc.text_frame
    gtf.word_wrap = True
    gtf.margin_left = gtf.margin_right = Inches(0.25)
    gtf.margin_top = Inches(0.2)
    p1 = gtf.paragraphs[0]
    p1.text = gt_title
    p1.font.name = FONT
    p1.font.size = Pt(18)
    p1.font.bold = True
    p1.font.color.rgb = gt_col
    p1.space_after = Pt(6)
    p2 = gtf.add_paragraph()
    p2.text = gt_desc
    p2.font.name = FONT
    p2.font.size = Pt(14)
    p2.font.color.rgb = C_WHITE
    gy += 1.89

add_notes(
    s8,
    "Healthy breaks shouldn't pull you back into mobile games either! With a triple wave, PurrPal launches a 20-second Catch the Treat mini-game right on the OLED. Move your palm up and down above the APDS-9960 sensor to slide the cat smoothly left and right — no buttons, no keyboard. And on PurrPal Studio, our Webcam Hand Camera lets anyone play directly in Chrome using local motion tracking."
)


# =============================================================================
# SLIDE 9: LIVE 90-SECOND IDEATHON DEMO FLOW
# =============================================================================
s9 = prs.slides.add_slide(BLANK)
set_bg(s9)
add_chrome(s9, 9, "08 · Live Prototype Walkthrough", "90-second live demo sequence for judges")

demo_steps = [
    ("STEP 01", "Self-Intro", "Enter name via 192.168.4.1\n-> OLED waves:\n\"HI! I'M MOCHI!\"", C_AMBER),
    ("STEP 02", "PIR Study Guard", "Start 20s Study Timer.\nStep away >10s ->\nCat turns CRANKY >_<", C_PINK),
    ("STEP 03", "Wave Habits", "Sit down -> 1x Wave logs\nWater (+10 XP).\n2x Wave -> Dashboard.", C_MINT),
    ("STEP 04", "3x Air Game", "Wave 3x over APDS!\nSteer cat with palm\nheight (or Webcam).", C_SKY),
]

dx = 0.6
for idx, (d_num, d_t, d_b, d_c) in enumerate(demo_steps):
    dc = add_rounded_card(s9, dx, 1.5, 2.82, 3.25, fill=C_SURFACE, border=d_c, border_pt=1.5)
    dtf = dc.text_frame
    dtf.word_wrap = True
    dtf.margin_left = dtf.margin_right = Inches(0.2)
    dtf.margin_top = Inches(0.22)
    p1 = dtf.paragraphs[0]
    p1.text = d_num
    p1.font.name = FONT
    p1.font.size = Pt(13)
    p1.font.bold = True
    p1.font.color.rgb = d_c
    p1.space_after = Pt(4)
    p2 = dtf.add_paragraph()
    p2.text = d_t
    p2.font.name = FONT
    p2.font.size = Pt(20)
    p2.font.bold = True
    p2.font.color.rgb = C_WHITE
    p2.space_after = Pt(12)
    p3 = dtf.add_paragraph()
    p3.text = d_b
    p3.font.name = FONT
    p3.font.size = Pt(14)
    p3.font.color.rgb = C_SLATE

    if idx < 3:
        arr = s9.shapes.add_textbox(Inches(dx + 2.82), Inches(2.85), Inches(0.28), Inches(0.45))
        pa = arr.text_frame.paragraphs[0]
        pa.text = "→"
        pa.font.name = FONT
        pa.font.size = Pt(22)
        pa.font.bold = True
        pa.font.color.rgb = C_AMBER
        pa.alignment = PP_ALIGN.CENTER
    dx += 3.1

# Bottom Live Endpoints Banner
live_bar = add_rounded_card(s9, 0.6, 5.1, 12.13, 1.72, fill=C_SURFACE_ALT, border=C_AMBER, border_pt=1.5)
lbtf = live_bar.text_frame
lbtf.word_wrap = True
lbtf.margin_left = Inches(0.35)
lbtf.margin_top = Inches(0.25)
plb1 = lbtf.paragraphs[0]
plb1.text = "LIVE ACCESS CHANNELS (FLASHED HARDWARE + DEPLOYED CLOUD STUDIO)"
plb1.font.name = FONT
plb1.font.size = Pt(14)
plb1.font.bold = True
plb1.font.color.rgb = C_AMBER
plb1.space_after = Pt(8)
plb2 = lbtf.add_paragraph()
plb2.text = "• Offline Hardware Portal:  Connect phone to Wi-Fi \"PurrPal-Cat\"  →  http://192.168.4.1 (Zero Internet Needed)\n• Deployed Web Studio:     https://purrpal-studio.vercel.app  (OLED Simulator + Task Manager + Webcam Hand Game + USB/Cloud Bridge)"
plb2.font.name = FONT
plb2.font.size = Pt(14.5)
plb2.font.color.rgb = C_WHITE

add_notes(
    s9,
    "During the live judge walkthrough, follow these four crisp beats: personalize Mochi's name, test Study Mode + PIR seat-leave detection, wave once and twice for habit tracking, and end on the showstopping Triple-Wave Fish Game."
)


# =============================================================================
# SLIDE 10: ERGONOMICS, PRIVACY & CLOSING
# =============================================================================
s10 = prs.slides.add_slide(BLANK)
set_bg(s10)
add_chrome(s10, 10, "09 · Impact & Roadmap", "Ergonomic, private, and built to scale")

# Top Visual Strip: 05_ergonomics.png aspect-safe
add_rounded_card(s10, 0.6, 1.38, 12.13, 2.38, fill=C_SURFACE, border=C_BORDER)
add_picture_fit(s10, "images/05_ergonomics.png", 0.8, 1.46, 5.2, 2.2)

erg_tb = s10.shapes.add_textbox(Inches(6.25), Inches(1.52), Inches(6.25), Inches(2.12))
etf = erg_tb.text_frame
etf.word_wrap = True
erg_pts = [
    ("Wellness & Privacy by Default:", "Study Guard + 50m sitting break protect focus & posture."),
    ("Zero-Account Local Storage:", "All habits & pet name persist locally in EEPROM + 192.168.4.1 AP."),
    ("Future Roadmap:", "3D-printed desk enclosure, LiPo battery dock & custom compact PCB."),
]
for idx, (eh, eb) in enumerate(erg_pts):
    p = etf.paragraphs[0] if idx == 0 else etf.add_paragraph()
    r1 = p.add_run()
    r1.text = f"• {eh} "
    r1.font.name = FONT
    r1.font.size = Pt(14.5)
    r1.font.bold = True
    r1.font.color.rgb = C_MINT
    r2 = p.add_run()
    r2.text = eb
    r2.font.name = FONT
    r2.font.size = Pt(14)
    r2.font.color.rgb = C_WHITE
    p.space_after = Pt(10)

# Bottom Split Closing Card
close_box = add_rounded_card(s10, 0.6, 4.02, 12.13, 2.85, fill=C_SURFACE_ALT, border=C_AMBER, border_pt=2.0)
ctf = close_box.text_frame
ctf.word_wrap = True
ctf.margin_top = Inches(0.45)

pc1 = ctf.paragraphs[0]
pc1.text = "Thank you.  Questions?"
pc1.font.name = FONT
pc1.font.size = Pt(40)
pc1.font.bold = True
pc1.font.color.rgb = C_WHITE
pc1.alignment = PP_ALIGN.CENTER
pc1.space_after = Pt(12)

pc2 = ctf.add_paragraph()
pc2.text = "PurrPal — Frugal Embedded Habit & Focus Companion"
pc2.font.name = FONT
pc2.font.size = Pt(20)
pc2.font.bold = True
pc2.font.color.rgb = C_AMBER
pc2.alignment = PP_ALIGN.CENTER
pc2.space_after = Pt(14)

pc3 = ctf.add_paragraph()
pc3.text = "Damini Sori  ·  IIIT Naya Raipur  ·  github.com/daminisori/purrpal  ·  purrpal-studio.vercel.app"
pc3.font.name = FONT
pc3.font.size = Pt(14.5)
pc3.font.color.rgb = C_SLATE
pc3.alignment = PP_ALIGN.CENTER

add_notes(
    s10,
    "In summary, PurrPal combines frugal student-accessible hardware, zero-cloud privacy, ergonomic study reminders, and joyful touchless interaction. Thank you — I welcome your questions and invite you to try the live prototype on the desk!"
)

# Save cleanly to new non-locked file AND update PurrPal_COMET_Ideathon.pptx if unlocked
primary_out = "PurrPal_COMET_Ideathon_Final.pptx"
prs.save(primary_out)
print(f"Saved redesigned 10-slide deck: {primary_out} ({os.path.getsize(primary_out)} bytes)")

try:
    prs.save("PurrPal_COMET_Ideathon.pptx")
    print("Also updated unlocked PurrPal_COMET_Ideathon.pptx!")
except PermissionError:
    print("Note: PurrPal_COMET_Ideathon.pptx is currently open in PowerPoint; open PurrPal_COMET_Ideathon_Final.pptx instead.")
