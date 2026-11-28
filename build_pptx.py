"""
PurrPal — COMET Ideathon 1.0 Pitch Deck Builder
================================================
8-slide competition-ready pitch: startup-quality visual storytelling.
Narrative arc: Problem → Solution → Product → Hardware → Interaction → Demo → Privacy & Ergonomics → Roadmap & Close

Run:
    python build_pptx.py
Output:
    PurrPal_COMET_Ideathon_Final.pptx  (primary)
    PurrPal_COMET_Ideathon.pptx        (if not locked by PowerPoint)
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from PIL import Image

# =============================================================================
# DESIGN SYSTEM
# Deep Navy × Amber Gold × Accent Triad — hardware startup aesthetic
# =============================================================================
C_BG          = RGBColor(11, 21, 51)      # #0B1533  Deep Navy — slide background
C_SURFACE     = RGBColor(20, 32, 68)      # #142044  Card surface
C_SURFACE_ALT = RGBColor(26, 42, 86)      # #1A2A56  Elevated card / table row alt
C_BORDER      = RGBColor(44, 68, 128)     # #2C4480  Subtle card border
C_WHITE       = RGBColor(245, 245, 245)   # #F5F5F5  Body text
C_SLATE       = RGBColor(170, 180, 200)   # #AAB4C8  Secondary / caption text
C_MUTED       = RGBColor(110, 128, 165)   # #6E80A5  Muted footer text

C_GOLD        = RGBColor(244, 185, 66)    # #F4B942  Primary accent — amber gold
C_MINT        = RGBColor(100, 220, 180)   # #64DCB4  APDS / gesture — mint
C_SKY         = RGBColor(100, 190, 240)   # #64BEF0  Study / OLED — sky blue
C_CORAL       = RGBColor(240, 120, 140)   # #F0788C  PIR / alert — coral
C_OLED_BG     = RGBColor(6, 10, 16)       # True SSD1306 black
C_OLED_PIX    = RGBColor(100, 232, 255)   # SSD1306 pixel glow
C_HEADER_BG   = RGBColor(14, 24, 56)      # Table header rows

FONT          = "Calibri"
TOTAL_SLIDES  = 8
SLIDE_W       = Inches(13.333)
SLIDE_H       = Inches(7.5)

prs = Presentation()
prs.slide_width  = SLIDE_W
prs.slide_height = SLIDE_H
BLANK = prs.slide_layouts[6]


# =============================================================================
# HELPER UTILITIES
# =============================================================================

def set_bg(slide, color=C_BG):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def _tf_clear_margins(tf, l=0.14, t=0.14, r=0.14, b=0.08):
    tf.margin_left   = Inches(l)
    tf.margin_top    = Inches(t)
    tf.margin_right  = Inches(r)
    tf.margin_bottom = Inches(b)


def add_text(slide, left, top, width, height, text, size, bold=False,
             color=C_WHITE, align=PP_ALIGN.LEFT, wrap=True, font=FONT):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = wrap
    _tf_clear_margins(tf, 0, 0, 0, 0)
    p  = tf.paragraphs[0]
    p.text = text
    p.font.name  = font
    p.font.size  = Pt(size)
    p.font.bold  = bold
    p.font.color.rgb = color
    p.alignment  = align
    return tb


def rect(slide, left, top, width, height, fill=C_SURFACE, border=C_BORDER,
         border_pt=1.0, shape=MSO_SHAPE.RECTANGLE):
    s = slide.shapes.add_shape(shape, Inches(left), Inches(top),
                               Inches(width), Inches(height))
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    if border:
        s.line.color.rgb = border
        s.line.width = Pt(border_pt)
    else:
        s.line.fill.background()
    return s


def rrect(slide, left, top, width, height, fill=C_SURFACE, border=C_BORDER,
          border_pt=1.0, radius=0.05):
    """Rounded rectangle card."""
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                               Inches(left), Inches(top),
                               Inches(width), Inches(height))
    s.adjustments[0] = radius
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    if border:
        s.line.color.rgb = border
        s.line.width = Pt(border_pt)
    else:
        s.line.fill.background()
    return s


def add_picture_fit(slide, path, left_in, top_in, max_w, max_h, center=True):
    """Place image preserving native aspect ratio inside a max_w × max_h box."""
    with Image.open(path) as im:
        iw, ih = im.size
    ratio = iw / ih
    w = max_w
    h = w / ratio
    if h > max_h:
        h = max_h
        w = h * ratio
    x = left_in + ((max_w - w) / 2.0 if center else 0.0)
    y = top_in  + ((max_h - h) / 2.0 if center else 0.0)
    return slide.shapes.add_picture(path, Inches(x), Inches(y),
                                    width=Inches(w), height=Inches(h))


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def add_accent_bar(slide, left, top, height, color=C_GOLD, width=0.07):
    """Thin vertical gold accent bar."""
    r = rect(slide, left, top, width, height, fill=color, border=None)
    return r


def add_chrome(slide, num, kicker, title):
    """
    Consistent slide chrome:
      • Thin gold top bar   • Kicker label   • Large bold title
      • Slide counter (top-right)   • Footer
    """
    # Gold top hairline
    rect(slide, 0, 0, 13.333, 0.055, fill=C_GOLD, border=None)

    # Slide counter — top right
    add_text(slide, 11.1, 0.1, 2.1, 0.32,
             f"{num:02d} / {TOTAL_SLIDES:02d}",
             size=11, bold=True, color=C_MUTED, align=PP_ALIGN.RIGHT)

    # Kicker
    add_text(slide, 0.6, 0.12, 9.5, 0.3,
             kicker.upper(), size=11, bold=True, color=C_GOLD)

    # Main title
    add_text(slide, 0.6, 0.42, 12.13, 0.72,
             title, size=32, bold=True, color=C_WHITE)

    # Footer
    add_text(slide, 0.6, 7.14, 12.13, 0.26,
             "PurrPal  ·  COMET Ideathon 1.0  ·  Damini Sori, IIIT Naya Raipur",
             size=10, color=C_MUTED)


def card_with_text(slide, left, top, width, height,
                   title, body, accent_color,
                   title_size=16, body_size=13.5,
                   border_pt=1.2, fill=C_SURFACE):
    """Standard info card: accent top-border, bold title, body copy."""
    c = rrect(slide, left, top, width, height,
              fill=fill, border=accent_color, border_pt=border_pt, radius=0.06)
    tf = c.text_frame
    tf.word_wrap = True
    _tf_clear_margins(tf, l=0.22, t=0.18, r=0.18, b=0.1)
    p1 = tf.paragraphs[0]
    p1.text = title
    p1.font.name  = FONT
    p1.font.size  = Pt(title_size)
    p1.font.bold  = True
    p1.font.color.rgb = accent_color
    p1.space_after    = Pt(5)
    p2 = tf.add_paragraph()
    p2.text = body
    p2.font.name  = FONT
    p2.font.size  = Pt(body_size)
    p2.font.color.rgb = C_WHITE
    return c


def oled_bezel(slide, left, top, width,
               header, face_lines, footer="", accent=C_OLED_PIX):
    """
    Realistic SSD1306 OLED hardware mockup:
      blue PCB carrier → black glass panel → pixel-art text in Consolas.
    """
    # PCB carrier card
    pcb = rrect(slide, left, top, width, width * 0.70,
                fill=RGBColor(18, 46, 82), border=C_SKY, border_pt=1.0, radius=0.08)

    # Pin labels above glass
    add_text(slide, left, top + 0.04, width, 0.22,
             "GND    VCC    SCL    SDA",
             size=8, bold=True, color=C_SLATE,
             align=PP_ALIGN.CENTER, font="Consolas")

    # Black OLED glass
    glass_h = width * 0.50
    glass   = rrect(slide, left + 0.14, top + 0.26, width - 0.28, glass_h,
                    fill=C_OLED_BG, border=RGBColor(40, 60, 90), border_pt=1.0, radius=0.03)

    tf = glass.text_frame
    tf.word_wrap = True
    _tf_clear_margins(tf, l=0.1, t=0.08, r=0.1, b=0.08)

    p0 = tf.paragraphs[0]
    p0.text = header
    p0.font.name = "Consolas"
    p0.font.size = Pt(9)
    p0.font.bold = True
    p0.font.color.rgb = C_SLATE
    p0.alignment  = PP_ALIGN.CENTER
    p0.space_after = Pt(4)

    for line in face_lines:
        pl = tf.add_paragraph()
        pl.text = line
        pl.font.name  = "Consolas"
        pl.font.size  = Pt(13)
        pl.font.bold  = True
        pl.font.color.rgb = accent
        pl.alignment  = PP_ALIGN.CENTER
        pl.space_after = Pt(2)

    if footer:
        pf = tf.add_paragraph()
        pf.text = footer
        pf.font.name  = "Consolas"
        pf.font.size  = Pt(8.5)
        pf.font.color.rgb = C_GOLD
        pf.alignment  = PP_ALIGN.CENTER


def divider(slide, top, left=0.6, width=12.73, color=C_BORDER):
    """Horizontal rule divider."""
    rect(slide, left, top, width, 0.012, fill=color, border=None)


# =============================================================================
# SLIDE 1 — HERO COVER
# "Your desk companion for better habits."
# =============================================================================
s1 = prs.slides.add_slide(BLANK)
set_bg(s1)

# Full-bleed tinted hero image
_hero_path = "images/02_hero.png"
_hero_ov   = "images/02_hero_overlay.png"
_him = Image.open(_hero_path).convert("RGBA").resize((1920, 1080))
_ov  = Image.new("RGBA", _him.size, (8, 15, 40, 170))
Image.alpha_composite(_him, _ov).save(_hero_ov)
s1.shapes.add_picture(_hero_ov, Inches(0), Inches(0),
                       width=SLIDE_W, height=SLIDE_H)

# Left vertical gold accent bar
add_accent_bar(s1, left=0.72, top=1.3, height=4.0)

# Competition tag
add_text(s1, 1.0, 1.32, 11.0, 0.38,
         "COMET IDEATHON 1.0  ·  HARDWARE IDEA TRACK",
         size=14, bold=True, color=C_GOLD)

# Product name — bold hero type
add_text(s1, 1.0, 1.72, 11.0, 1.4,
         "PurrPal", size=66, bold=True, color=C_WHITE)

# Tagline
add_text(s1, 1.0, 3.14, 10.0, 0.52,
         "Your desk companion for better habits.",
         size=26, bold=True, color=C_GOLD)

# Sub-tagline
add_text(s1, 1.0, 3.70, 10.5, 0.42,
         "Touchless interaction.  Ambient accountability.  Distraction-free productivity.",
         size=17, color=C_SLATE)

# Presenter credit
add_text(s1, 1.0, 4.26, 10.0, 0.36,
         "Damini Sori  ·  IIIT Naya Raipur",
         size=15, bold=True, color=C_MINT)

# 3 KPI pills (bottom bar)
kpis = [
    ("100% TOUCHLESS",    "APDS-9960 Air Gestures",        C_MINT),
    ("7 EMOTIONAL STATES","Animated pixel-art OLED cat",   C_GOLD),
    ("OFFLINE-FIRST",     "No cloud needed. Zero accounts.", C_SKY),
    ("₹0 PERSONAL COST", "Built from lab components",      C_CORAL),
]
kx = 0.72
for kv, kl, kc in kpis:
    kcard = rrect(s1, kx, 5.52, 2.9, 1.08,
                  fill=RGBColor(10, 18, 44), border=kc, border_pt=1.4, radius=0.07)
    ktf = kcard.text_frame
    ktf.word_wrap = True
    _tf_clear_margins(ktf, l=0.18, t=0.16)
    pv = ktf.paragraphs[0]
    pv.text = kv
    pv.font.name  = FONT; pv.font.size = Pt(16); pv.font.bold = True
    pv.font.color.rgb = kc; pv.space_after = Pt(3)
    pl = ktf.add_paragraph()
    pl.text = kl
    pl.font.name = FONT; pl.font.size = Pt(12.5); pl.font.color.rgb = C_WHITE
    kx += 3.08

add_notes(s1, (
    "Good morning. Habit trackers live on the same smartphone that distracts us. "
    "PurrPal is a compact physical desk companion — an expressive pixel-art cat on "
    "a 128×64 OLED — that tracks your habits, guards your study sessions, and "
    "responds to touchless mid-air gestures. No app. No account. No screen unlock."
))


# =============================================================================
# SLIDE 2 — THE PROBLEM
# "Your productivity tool shouldn't become another distraction."
# =============================================================================
s2 = prs.slides.add_slide(BLANK)
set_bg(s2)
add_chrome(s2, 2, "01 · Problem", "Your productivity tool shouldn't become another distraction.")

# 3 problem statement cards — left column
problems = [
    ("Digital reminders create more screen time.",
     "Every phone notification to log a habit or drink water risks a 20-minute scroll session. "
     "The cure becomes the cause.",
     C_CORAL),
    ("Manual habit tracking is easy to abandon.",
     "Paper journals and app checkboxes demand deliberate effort. Without gentle ambient nudges, "
     "micro-habits vanish within days.",
     C_GOLD),
    ("Long study sessions encourage sedentary behaviour.",
     "Students sit for hours without movement reminders. No passive tool silently monitors desk "
     "presence and prompts posture breaks.",
     C_SKY),
]
py = 1.52
for pt_title, pt_body, pt_col in problems:
    # Accent strip
    rect(s2, 0.60, py + 0.14, 0.07, 1.22, fill=pt_col, border=None)
    c = rrect(s2, 0.60, py, 6.4, 1.52, fill=C_SURFACE, border=C_BORDER, radius=0.05)
    tf = c.text_frame
    tf.word_wrap = True
    _tf_clear_margins(tf, l=0.28, t=0.16, r=0.18)
    p1 = tf.paragraphs[0]
    p1.text = pt_title
    p1.font.name = FONT; p1.font.size = Pt(17); p1.font.bold = True
    p1.font.color.rgb = pt_col; p1.space_after = Pt(5)
    p2 = tf.add_paragraph()
    p2.text = pt_body
    p2.font.name = FONT; p2.font.size = Pt(13.5); p2.font.color.rgb = C_WHITE
    py += 1.62

# Design insight callout — bottom-left
ins = rrect(s2, 0.60, 6.46, 6.4, 0.78,
            fill=C_SURFACE_ALT, border=C_GOLD, border_pt=1.4, radius=0.05)
itf = ins.text_frame; itf.word_wrap = True
_tf_clear_margins(itf, l=0.22, t=0.14)
pi = itf.paragraphs[0]
pi.text = "INSIGHT:  Take habit accountability off the phone — deliver it through a silent ambient device."
pi.font.name = FONT; pi.font.size = Pt(13); pi.font.bold = True
pi.font.color.rgb = C_GOLD

# Right visual — problem photo
rrect(s2, 7.22, 1.52, 5.52, 5.72, fill=C_SURFACE, border=C_BORDER, radius=0.05)
add_picture_fit(s2, "images/01_problem.png", 7.38, 1.68, 5.20, 5.10)
add_text(s2, 7.38, 6.78, 5.20, 0.28,
         "Smartphone distraction breaks student deep-work flow  (concept render)",
         size=11, color=C_MUTED, align=PP_ALIGN.CENTER)

add_notes(s2, (
    "Three interlocking problems define the gap PurrPal fills. First: phone-based reminders "
    "pull students back into the distraction engine. Second: tracking apps fail because they "
    "require active engagement. Third: no passive ambient device monitors posture or sitting "
    "time silently. All three are addressed by a small physical desk companion."
))


# =============================================================================
# SLIDE 3 — THE SOLUTION
# "Meet the companion that keeps you on track."
# =============================================================================
s3 = prs.slides.add_slide(BLANK)
set_bg(s3)
add_chrome(s3, 3, "02 · Solution", "Meet the companion that keeps you on track.")

# Left large product image — hero
rrect(s3, 0.60, 1.52, 6.3, 5.5, fill=C_SURFACE, border=C_BORDER, radius=0.05)
add_picture_fit(s3, "images/03_swipe.png", 0.76, 1.65, 5.98, 5.0)
add_text(s3, 0.76, 6.70, 5.98, 0.28,
         "Touchless mid-air gesture above desk OLED  (concept render)",
         size=11, color=C_MUTED, align=PP_ALIGN.CENTER)

# Right: 3 pillars
pillars = [
    ("SEE",
     "Animated OLED expressions",
     "An 8-bit pixel-art cat on a 128×64 OLED changes expression in real time — happy, curious, "
     "cranky, celebrate — giving instant visual feedback without a phone.",
     C_GOLD),
    ("GESTURE",
     "Touchless habit interaction",
     "A single mid-air wave over the APDS-9960 optical sensor logs a habit and rewards +10 XP. "
     "No button press. No screen unlock. No context-switch.",
     C_MINT),
    ("SENSE",
     "Passive desk-presence detection",
     "A PIR motion sensor detects whether you are at your desk. If you leave mid-session, PurrPal "
     "turns cranky. When you return, it smiles again — silent accountability.",
     C_SKY),
]
py = 1.52
for p_icon, p_head, p_body, p_col in pillars:
    c = rrect(s3, 7.12, py, 5.62, 1.72,
              fill=C_SURFACE, border=p_col, border_pt=1.4, radius=0.06)
    tf = c.text_frame; tf.word_wrap = True
    _tf_clear_margins(tf, l=0.22, t=0.16)
    # Icon + heading on one line
    p1 = tf.paragraphs[0]
    p1.text = f"{p_icon}  —  {p_head}"
    p1.font.name = FONT; p1.font.size = Pt(17); p1.font.bold = True
    p1.font.color.rgb = p_col; p1.space_after = Pt(5)
    p2 = tf.add_paragraph()
    p2.text = p_body
    p2.font.name = FONT; p2.font.size = Pt(13); p2.font.color.rgb = C_WHITE
    py += 1.86

# 3-step user journey strip
journey = rrect(s3, 7.12, 6.44, 5.62, 0.80,
                fill=C_SURFACE_ALT, border=C_GOLD, border_pt=1.2, radius=0.05)
jtf = journey.text_frame; jtf.word_wrap = True
_tf_clear_margins(jtf, l=0.18, t=0.16)
pj = jtf.paragraphs[0]
pj.text = "Sit at desk  →  Wave to log a habit  →  Watch PurrPal respond"
pj.font.name = FONT; pj.font.size = Pt(14); pj.font.bold = True
pj.font.color.rgb = C_WHITE

add_notes(s3, (
    "PurrPal sits quietly on the desk beside your laptop. It sees you through PIR, responds to "
    "mid-air waves through APDS-9960, and shows emotional feedback on a monochrome OLED. "
    "Three capabilities — See, Gesture, Sense — form a closed loop of ambient accountability."
))


# =============================================================================
# SLIDE 4 — HARDWARE ARCHITECTURE
# "Small hardware. Intelligent interaction."
# =============================================================================
s4 = prs.slides.add_slide(BLANK)
set_bg(s4)
add_chrome(s4, 4, "03 · Hardware", "Small hardware. Intelligent interaction.")

# Left: Breadboard photograph
rrect(s4, 0.60, 1.52, 7.1, 4.3, fill=C_SURFACE, border=C_BORDER, radius=0.05)
add_picture_fit(s4, "images/esp8266_breadboard_wiring_diagram.jpg", 0.72, 1.60, 6.86, 4.0)
add_text(s4, 0.72, 5.60, 6.86, 0.28,
         "NodeMCU ESP-12E  ·  0.96\" OLED  ·  APDS-9960  ·  PIR HC-SR501  ·  Active Buzzer",
         size=10.5, color=C_SLATE, align=PP_ALIGN.CENTER)

# Architecture type badges (left-bottom)
hw_tags = [
    ("I²C SHARED BUS", "0x3C OLED + 0x39 APDS on D1/D2", C_SKY),
    ("EEPROM STORAGE",  "Habits, Bond XP & name persist offline", C_MINT),
]
hx = 0.60
for ht, hd, hc in hw_tags:
    hp = rrect(s4, hx, 6.0, 3.46, 0.80,
               fill=C_SURFACE_ALT, border=hc, border_pt=1.0, radius=0.05)
    htf = hp.text_frame; htf.word_wrap = True
    _tf_clear_margins(htf, l=0.16, t=0.12)
    ph1 = htf.paragraphs[0]
    ph1.text = ht; ph1.font.name = FONT; ph1.font.size = Pt(12)
    ph1.font.bold = True; ph1.font.color.rgb = hc; ph1.space_after = Pt(3)
    ph2 = htf.add_paragraph()
    ph2.text = hd; ph2.font.name = FONT; ph2.font.size = Pt(11.5)
    ph2.font.color.rgb = C_WHITE
    hx += 3.70

# Right: Verified Pin Map
rrect(s4, 7.90, 1.52, 4.84, 5.72, fill=C_SURFACE, border=C_BORDER, radius=0.05)

add_text(s4, 8.10, 1.60, 4.44, 0.34,
         "GPIO PIN MAPPING", size=12, bold=True, color=C_GOLD)

pin_tbl = s4.shapes.add_table(
    7, 3, Inches(8.10), Inches(2.00), Inches(4.44), Inches(3.10)
).table
pin_tbl.columns[0].width = Inches(0.76)
pin_tbl.columns[1].width = Inches(1.28)
pin_tbl.columns[2].width = Inches(2.40)

p_hdr  = ["Pin", "Signal", "Connected Module"]
p_rows = [
    ["D1", "GPIO 5 (SCL)", "OLED (0x3C) & APDS-9960 (0x39)"],
    ["D2", "GPIO 4 (SDA)", "OLED (0x3C) & APDS-9960 (0x39)"],
    ["D0", "GPIO 16",      "PIR HC-SR501 — desk presence"],
    ["D6", "GPIO 12",      "APDS-9960 Interrupt (INT)"],
    ["D7", "GPIO 13",      "Tactile button — silent override"],
    ["D8", "GPIO 15",      "Active buzzer — alerts & audio"],
]
for ci, h in enumerate(p_hdr):
    cell = pin_tbl.cell(0, ci)
    cell.fill.solid(); cell.fill.fore_color.rgb = C_HEADER_BG
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    p  = cell.text_frame.paragraphs[0]
    p.text = h; p.font.name = FONT; p.font.size = Pt(12)
    p.font.bold = True; p.font.color.rgb = C_GOLD

for ri, row in enumerate(p_rows):
    for ci, val in enumerate(row):
        cell = pin_tbl.cell(ri + 1, ci)
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SURFACE_ALT if ri % 2 == 0 else C_SURFACE
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        p  = cell.text_frame.paragraphs[0]
        p.text = val; p.font.name = FONT; p.font.size = Pt(11)
        p.font.bold = (ci == 0)
        p.font.color.rgb = C_GOLD if ci == 0 else C_WHITE

# Firmware architecture note
fw_box = rrect(s4, 8.10, 5.26, 4.44, 1.78,
               fill=C_SURFACE_ALT, border=C_SKY, border_pt=1.0, radius=0.05)
fwtf = fw_box.text_frame; fwtf.word_wrap = True
_tf_clear_margins(fwtf, l=0.18, t=0.14)
pfw1 = fwtf.paragraphs[0]
pfw1.text = "MODULAR FIRMWARE ARCHITECTURE"
pfw1.font.name = FONT; pfw1.font.size = Pt(12); pfw1.font.bold = True
pfw1.font.color.rgb = C_SKY; pfw1.space_after = Pt(5)
pfw2 = fwtf.add_paragraph()
pfw2.text = (
    "11 clean C++ header modules coordinate from PurrPal.ino:\n"
    "config · display · cat · animations · gestures · motion\n"
    "game · tasks · companion · webportal · wifi"
)
pfw2.font.name = FONT; pfw2.font.size = Pt(11.5); pfw2.font.color.rgb = C_WHITE

add_notes(s4, (
    "The hardware bill of materials is entirely drawn from lab inventory — zero personal cost. "
    "ESP8266 NodeMCU is the central controller. I²C on D1/D2 connects both the SSD1306 OLED "
    "and APDS-9960 to a single two-wire bus. PIR on D0 handles desk presence. D6 receives the "
    "APDS interrupt. D7 provides a physical override button. D8 drives the buzzer. Firmware "
    "is split into 11 single-responsibility C++ header files for clean separation of concerns."
))


# =============================================================================
# SLIDE 5 — INTERACTION & INTELLIGENCE
# "Every gesture creates a response."
# =============================================================================
s5 = prs.slides.add_slide(BLANK)
set_bg(s5)
add_chrome(s5, 5, "04 · Interaction", "Every gesture creates a response.")

# Left: Gesture table
rrect(s5, 0.60, 1.52, 7.5, 4.72, fill=C_SURFACE, border=C_BORDER, radius=0.05)
add_text(s5, 0.80, 1.60, 7.1, 0.34,
         "TOUCHLESS GESTURE CONTROL — APDS-9960", size=12, bold=True, color=C_GOLD)

g_tbl = s5.shapes.add_table(
    6, 3, Inches(0.80), Inches(2.00), Inches(7.10), Inches(4.0)
).table
g_tbl.columns[0].width = Inches(1.90)
g_tbl.columns[1].width = Inches(1.80)
g_tbl.columns[2].width = Inches(3.40)

g_hdr  = ["Gesture", "Hand Motion", "Result"]
g_rows = [
    ["Swipe UP",        "1 upward pass", "Log habit · +10 XP · cat Winks"],
    ["Swipe RIGHT",     "1 right pass",  "Next habit in task list"],
    ["Swipe LEFT",      "1 left pass",   "Previous habit in task list"],
    ["Hover CLOSE",     "Hold 0.7–1.7 s","Pet / silence alert · Love ♥ · +5 XP"],
    ["Palm COVER",      "Cover > 1.5 s", "Peek-a-Boo sleep / exit game"],
]
for ci, h in enumerate(g_hdr):
    cell = g_tbl.cell(0, ci)
    cell.fill.solid(); cell.fill.fore_color.rgb = C_HEADER_BG
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = cell.text_frame.paragraphs[0]
    p.text = h; p.font.name = FONT; p.font.size = Pt(13.5)
    p.font.bold = True; p.font.color.rgb = C_GOLD

for ri, row in enumerate(g_rows):
    for ci, val in enumerate(row):
        cell = g_tbl.cell(ri + 1, ci)
        cell.fill.solid()
        cell.fill.fore_color.rgb = C_SURFACE_ALT if ri % 2 == 0 else C_SURFACE
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = cell.text_frame.paragraphs[0]
        p.text = val; p.font.name = FONT; p.font.size = Pt(12.5)
        p.font.bold = (ci == 0)
        p.font.color.rgb = C_MINT if ci == 0 else C_WHITE

# millis() firmware note
fw_note = rrect(s5, 0.60, 6.38, 7.50, 0.86,
                fill=C_SURFACE_ALT, border=C_MINT, border_pt=1.0, radius=0.05)
fntf = fw_note.text_frame; fntf.word_wrap = True
_tf_clear_margins(fntf, l=0.18, t=0.14)
pfn = fntf.paragraphs[0]
pfn.text = (
    "NON-BLOCKING FIRMWARE:  Zero delay() calls — millis()-based cooperative scheduler keeps "
    "OLED at ~30 FPS, gesture polling, PIR sensing, Wi-Fi AP, and buzzer all running in parallel."
)
pfn.font.name = FONT; pfn.font.size = Pt(12.5); pfn.font.bold = True
pfn.font.color.rgb = C_MINT

# Right: 7 emotional states shown as OLED bezels in 2-column grid
add_text(s5, 8.26, 1.56, 4.47, 0.34,
         "7 EMOTIONAL STATES", size=12, bold=True, color=C_GOLD)

# Full moods image strip
rrect(s5, 8.26, 1.96, 4.47, 2.60, fill=C_OLED_BG, border=C_SKY, border_pt=1.2, radius=0.04)
add_picture_fit(s5, "images/06_moods.png", 8.30, 2.00, 4.39, 2.52)

# State legend cards (2×2 grid)
mood_legend = [
    ("Happy · Curious · Excited",   "Positive engagement states",     C_MINT),
    ("Cranky · Thirsty",            "Accountability alerts",           C_CORAL),
    ("Celebrate",                   "Daily target achieved",           C_GOLD),
    ("Sleepy",                      "Desk vacant — idle rest mode",    C_SKY),
]
mx_start = 8.26
my = 4.68
for idx, (mt, mb, mc) in enumerate(mood_legend):
    mx = mx_start if idx % 2 == 0 else mx_start + 2.30
    if idx % 2 == 0 and idx > 0:
        my += 1.08
    mc_card = rrect(s5, mx, my, 2.14, 0.98,
                    fill=C_SURFACE, border=mc, border_pt=1.0, radius=0.05)
    mctf = mc_card.text_frame; mctf.word_wrap = True
    _tf_clear_margins(mctf, l=0.14, t=0.12)
    pm1 = mctf.paragraphs[0]
    pm1.text = mt; pm1.font.name = FONT; pm1.font.size = Pt(12.5)
    pm1.font.bold = True; pm1.font.color.rgb = mc; pm1.space_after = Pt(3)
    pm2 = mctf.add_paragraph()
    pm2.text = mb; pm2.font.name = FONT; pm2.font.size = Pt(11.5)
    pm2.font.color.rgb = C_WHITE

add_notes(s5, (
    "Four directional gestures map to core habit actions: up to log, right/left to navigate, "
    "hover to pet. The firmware uses a 7-state finite state machine for mood management. "
    "No delay() calls — everything runs on millis() cooperative scheduling so OLED animation, "
    "gesture sensing, PIR, Wi-Fi, and buzzer all operate concurrently."
))


# =============================================================================
# SLIDE 6 — LIVE DEMONSTRATION
# "See PurrPal in action."
# =============================================================================
s6 = prs.slides.add_slide(BLANK)
set_bg(s6)
add_chrome(s6, 6, "05 · Demonstration", "See PurrPal in action.")

# 3 demo steps — large cards
demo_steps = [
    ("01", "Sit at the desk.",
     "PIR motion sensor detects your presence and transitions PurrPal from Sleepy to Curious. "
     "The cat wakes up, looks around, and greets you with an alert animation.",
     C_GOLD),
    ("02", "Swipe upward to log a habit.",
     "A single mid-air upward swipe over the APDS-9960 sensor logs the current habit, "
     "awards +10 XP, and triggers a brief Wink expression on the OLED.",
     C_MINT),
    ("03", "Watch PurrPal respond.",
     "The habit counter increments on the OLED task bar. Reach the daily target and "
     "PurrPal celebrates with a Celebrate animation and a short buzzer tone.",
     C_SKY),
]
dx = 0.60
for ds_num, ds_title, ds_body, ds_col in demo_steps:
    dc = rrect(s6, dx, 1.52, 3.90, 3.80,
               fill=C_SURFACE, border=ds_col, border_pt=1.8, radius=0.07)
    dctf = dc.text_frame; dctf.word_wrap = True
    _tf_clear_margins(dctf, l=0.24, t=0.22, r=0.20)
    p1 = dctf.paragraphs[0]
    p1.text = ds_num; p1.font.name = FONT; p1.font.size = Pt(44)
    p1.font.bold = True; p1.font.color.rgb = ds_col; p1.space_after = Pt(6)
    p2 = dctf.add_paragraph()
    p2.text = ds_title; p2.font.name = FONT; p2.font.size = Pt(20)
    p2.font.bold = True; p2.font.color.rgb = C_WHITE; p2.space_after = Pt(10)
    p3 = dctf.add_paragraph()
    p3.text = ds_body; p3.font.name = FONT; p3.font.size = Pt(13.5)
    p3.font.color.rgb = C_SLATE
    if dx < 7:
        # Arrow between steps
        add_text(s6, dx + 3.90, 3.10, 0.32, 0.46,
                 "→", size=28, bold=True, color=C_GOLD, align=PP_ALIGN.CENTER)
    dx += 4.22

# OLED live mockup during demo
oled_demo = rrect(s6, 0.60, 5.52, 5.80, 1.70,
                  fill=C_SURFACE, border=C_GOLD, border_pt=1.4, radius=0.06)
oled_dectf = oled_demo.text_frame; oled_dectf.word_wrap = True
_tf_clear_margins(oled_dectf, l=0.20, t=0.16)
pod1 = oled_dectf.paragraphs[0]
pod1.text = "WHAT JUDGES SEE ON THE OLED:"
pod1.font.name = FONT; pod1.font.size = Pt(12); pod1.font.bold = True
pod1.font.color.rgb = C_GOLD; pod1.space_after = Pt(5)
pod2 = oled_dectf.add_paragraph()
pod2.text = "Sleepy cat → PIR triggers Curious greeting → wave → Wink + counter increments → Celebrate on target"
pod2.font.name = FONT; pod2.font.size = Pt(13.5); pod2.font.color.rgb = C_WHITE

# Access channels
access = rrect(s6, 6.62, 5.52, 6.11, 1.70,
               fill=C_SURFACE_ALT, border=C_SKY, border_pt=1.2, radius=0.06)
acctf = access.text_frame; acctf.word_wrap = True
_tf_clear_margins(acctf, l=0.20, t=0.16)
pa1 = acctf.paragraphs[0]
pa1.text = "LIVE ACCESS:"
pa1.font.name = FONT; pa1.font.size = Pt(12); pa1.font.bold = True
pa1.font.color.rgb = C_SKY; pa1.space_after = Pt(6)
pa2 = acctf.add_paragraph()
pa2.text = "Hardware portal:  Connect to Wi-Fi \"PurrPal-Cat\"  →  192.168.4.1"
pa2.font.name = FONT; pa2.font.size = Pt(13.5); pa2.font.color.rgb = C_WHITE
pa2.space_after = Pt(4)
pa3 = acctf.add_paragraph()
pa3.text = "Web simulator:  purrpal-studio.vercel.app"
pa3.font.name = FONT; pa3.font.size = Pt(13.5); pa3.font.bold = True
pa3.font.color.rgb = C_MINT

add_notes(s6, (
    "Live demo flow — 90 seconds: First, place PurrPal on the desk and let judges see the OLED "
    "wake from Sleepy to Curious as the PIR detects motion. Second, make one upward swipe and "
    "point to the wink animation and XP counter. Third, reach the habit target and show Celebrate. "
    "Backup: open purrpal-studio.vercel.app on any phone browser for the full simulator."
))


# =============================================================================
# SLIDE 7 — ERGONOMICS, PRIVACY & IMPACT
# "Designed around people, not notifications."
# =============================================================================
s7 = prs.slides.add_slide(BLANK)
set_bg(s7)
add_chrome(s7, 7, "06 · Design Principles", "Designed around people, not notifications.")

# Top visual (ergonomics / focus image)
rrect(s7, 0.60, 1.52, 5.60, 3.50, fill=C_SURFACE, border=C_BORDER, radius=0.05)
add_picture_fit(s7, "images/05_ergonomics.png", 0.72, 1.60, 5.36, 3.26)
add_text(s7, 0.72, 5.08, 5.36, 0.28,
         "Focused work vs prolonged sitting — silent ambient accountability  (concept render)",
         size=11, color=C_MUTED, align=PP_ALIGN.CENTER)

# 3 principle cards — right column
principles = [
    ("Offline-First. Zero Accounts.",
     "All habit data, Bond XP, and the companion name are stored in EEPROM on the device itself. "
     "Connecting to Wi-Fi \"PurrPal-Cat\" opens a local portal at 192.168.4.1 — no internet required.",
     C_MINT),
    ("Configurable Sitting Reminder.",
     "PurrPal's sitting threshold is a user-adjustable design parameter (default: 50 minutes). "
     "It is an ergonomic reminder — not a medical prescription.",
     C_GOLD),
    ("Personal Data Stays Local.",
     "No cloud account, no personal data upload. The optional Vercel Studio sync is a "
     "simulator and task editor — not a data collection service.",
     C_SKY),
]
py = 1.52
for pri_title, pri_body, pri_col in principles:
    c = rrect(s7, 6.42, py, 6.31, 1.70,
              fill=C_SURFACE, border=pri_col, border_pt=1.4, radius=0.06)
    tf = c.text_frame; tf.word_wrap = True
    _tf_clear_margins(tf, l=0.22, t=0.18, r=0.18)
    p1 = tf.paragraphs[0]
    p1.text = pri_title; p1.font.name = FONT; p1.font.size = Pt(16)
    p1.font.bold = True; p1.font.color.rgb = pri_col; p1.space_after = Pt(5)
    p2 = tf.add_paragraph()
    p2.text = pri_body; p2.font.name = FONT; p2.font.size = Pt(13); p2.font.color.rgb = C_WHITE
    py += 1.84

# Bottom left impact summary
impact = rrect(s7, 0.60, 5.44, 5.60, 1.80,
               fill=C_SURFACE_ALT, border=C_CORAL, border_pt=1.2, radius=0.05)
imtf = impact.text_frame; imtf.word_wrap = True
_tf_clear_margins(imtf, l=0.20, t=0.16)
pim1 = imtf.paragraphs[0]
pim1.text = "WHAT CHANGES FOR THE USER:"
pim1.font.name = FONT; pim1.font.size = Pt(12.5); pim1.font.bold = True
pim1.font.color.rgb = C_CORAL; pim1.space_after = Pt(6)
for impact_pt in [
    "• Habit logging happens without unlocking a phone.",
    "• Prolonged sitting is flagged passively — no manual timer.",
    "• A physical presence makes digital habits feel tangible.",
]:
    pim2 = imtf.add_paragraph()
    pim2.text = impact_pt; pim2.font.name = FONT; pim2.font.size = Pt(13)
    pim2.font.color.rgb = C_WHITE; pim2.space_after = Pt(3)

add_notes(s7, (
    "Three design commitments distinguish PurrPal from app-based habit tools. "
    "Privacy: all data stays on-device in EEPROM — no account, no upload. "
    "Ergonomics: the sitting reminder is a configurable threshold, not a medical claim. "
    "Locality: even the portal works without internet — a true offline-first companion."
))


# =============================================================================
# SLIDE 8 — FEASIBILITY, ROADMAP & CLOSING
# "Less screen time. Better habits. A happier desk."
# =============================================================================
s8 = prs.slides.add_slide(BLANK)
set_bg(s8)
add_chrome(s8, 8, "07 · Roadmap & Close", "Less screen time. Better habits. A happier desk.")

# Left: Feasibility — why it works now
feas = rrect(s8, 0.60, 1.52, 5.70, 4.60,
             fill=C_SURFACE, border=C_GOLD, border_pt=1.4, radius=0.06)
feastf = feas.text_frame; feastf.word_wrap = True
_tf_clear_margins(feastf, l=0.22, t=0.18)
pfe0 = feastf.paragraphs[0]
pfe0.text = "WHY IT IS FEASIBLE TODAY"
pfe0.font.name = FONT; pfe0.font.size = Pt(14); pfe0.font.bold = True
pfe0.font.color.rgb = C_GOLD; pfe0.space_after = Pt(10)
feasibility_pts = [
    ("All components from lab inventory.",
     "ESP8266, OLED, APDS-9960, PIR, buzzer — zero personal cost."),
    ("Firmware fully implemented.",
     "11-module Arduino C++ firmware flashed and tested on hardware."),
    ("Simulator deployed live.",
     "purrpal-studio.vercel.app — OLED sim, task manager, webcam game."),
    ("Offline portal verified.",
     "Connect any phone to 'PurrPal-Cat' Wi-Fi → 192.168.4.1 works without internet."),
]
for ft, fb in feasibility_pts:
    pfe1 = feastf.add_paragraph()
    pfe1.text = f"✓  {ft}"; pfe1.font.name = FONT; pfe1.font.size = Pt(14)
    pfe1.font.bold = True; pfe1.font.color.rgb = C_MINT; pfe1.space_after = Pt(3)
    pfe2 = feastf.add_paragraph()
    pfe2.text = f"    {fb}"; pfe2.font.name = FONT; pfe2.font.size = Pt(12.5)
    pfe2.font.color.rgb = C_WHITE; pfe2.space_after = Pt(10)

# Right: 3-stage roadmap
add_text(s8, 6.60, 1.56, 6.13, 0.36,
         "DEVELOPMENT ROADMAP", size=12, bold=True, color=C_GOLD)
roadmap = [
    ("Stage 1  —  CURRENT",
     "Functional hardware prototype",
     "Breadboard ESP8266 build with all sensors, full firmware, offline portal, "
     "and Vercel simulator. Demonstrated at COMET Ideathon 1.0.",
     C_MINT, "COMPLETED"),
    ("Stage 2  —  NEAR-TERM",
     "Custom PCB & 3D-printed enclosure",
     "Compact single-board PCB eliminates breadboard fragility. Cat-ear-inspired "
     "white enclosure with integrated OLED window and sensor cutout.",
     C_GOLD, "PROPOSED"),
    ("Stage 3  —  FUTURE",
     "BLE sync & expanded habit ecosystem",
     "Multi-device BLE pairing, mobile companion app, expanded habit categories, "
     "and community pet customisation themes.",
     C_SKY, "ROADMAP"),
]
ry = 1.98
for rm_stage, rm_title, rm_body, rm_col, rm_badge in roadmap:
    rc = rrect(s8, 6.60, ry, 6.13, 1.46,
               fill=C_SURFACE, border=rm_col, border_pt=1.3, radius=0.06)
    rctf = rc.text_frame; rctf.word_wrap = True
    _tf_clear_margins(rctf, l=0.22, t=0.14, r=0.18)
    pr1 = rctf.paragraphs[0]
    pr1.text = rm_stage; pr1.font.name = FONT; pr1.font.size = Pt(11)
    pr1.font.bold = True; pr1.font.color.rgb = rm_col; pr1.space_after = Pt(2)
    pr2 = rctf.add_paragraph()
    pr2.text = rm_title; pr2.font.name = FONT; pr2.font.size = Pt(15.5)
    pr2.font.bold = True; pr2.font.color.rgb = C_WHITE; pr2.space_after = Pt(4)
    pr3 = rctf.add_paragraph()
    pr3.text = rm_body; pr3.font.name = FONT; pr3.font.size = Pt(12.5)
    pr3.font.color.rgb = C_SLATE
    ry += 1.60

# Closing card
close = rrect(s8, 0.60, 6.28, 12.13, 0.96,
              fill=C_SURFACE_ALT, border=C_GOLD, border_pt=2.0, radius=0.06)
cltf = close.text_frame; cltf.word_wrap = True
_tf_clear_margins(cltf, l=0.30, t=0.20)
pc1 = cltf.paragraphs[0]
pc1.text = "Thank You  ·  Questions?       Damini Sori  ·  IIIT Naya Raipur  ·  github.com/daminisori/purrpal"
pc1.font.name = FONT; pc1.font.size = Pt(20); pc1.font.bold = True
pc1.font.color.rgb = C_WHITE; pc1.alignment = PP_ALIGN.CENTER

add_notes(s8, (
    "PurrPal is not a concept. It is a working prototype — firmware flashed, portal verified, "
    "simulator deployed. The next step is a custom PCB and 3D-printed enclosure. "
    "The long-term vision is a small connected ecosystem of physical desk companions. "
    "Thank you — the prototype is on the desk. I welcome you to try it."
))


# =============================================================================
# SAVE OUTPUT
# =============================================================================
primary = "PurrPal_COMET_Ideathon_Final.pptx"
prs.save(primary)
size = os.path.getsize(primary)
print(f"[OK]  Saved  {primary}  ({size:,} bytes)  — 8 slides")

try:
    prs.save("PurrPal_COMET_Ideathon.pptx")
    print("[OK]  Also saved  PurrPal_COMET_Ideathon.pptx")
except PermissionError:
    print("[WARN] PurrPal_COMET_Ideathon.pptx is open in PowerPoint — open _Final version instead.")
