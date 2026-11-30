from lib import *

SCENES = []

# Watak: AIMAN (simpan tunai, rambut spiky oren) & DANIAL (simpan emas, baju hijau)
AIMAN = DANISH
DANIAL = AMIR
BRIDE = dict(hijab='#f3ece0', shirt='#f3ece0', dress=True)


def scene(dur, subs=(), pops=(), zoom=0.04):
    def deco(fn):
        SCENES.append(dict(name=fn.__name__, dur=dur, fn=fn, subs=list(subs), pops=list(pops), zoom=zoom))
        return fn
    return deco


def disclaimer(ctx):
    text(ctx, '*Anggaran ikut harga semasa. Harga emas boleh naik & turun.', W / 2, 1180, 19,
         (1, 1, 1, 0.85), bold=False, shadow=False)


def park_bg(ctx):
    vgrad(ctx, 0, 0, W, 880, '#6fb3e8', '#dff0ff')
    for cx, cy in ((150, 520), (580, 480)):
        circle(ctx, cx, cy, 70, '#ffffff'); circle(ctx, cx + 60, cy + 10, 55, '#ffffff'); circle(ctx, cx - 55, cy + 15, 50, '#ffffff')
    vgrad(ctx, 0, 880, W, 400, '#7fb069', '#4d7d42')
    ctx.rectangle(0, 875, W, 10); setc(ctx, (0, 0, 0, 0.15)); ctx.fill()


def calendar(ctx, x, y, s, top, big, col='#e74c3c'):
    fillrr(ctx, x - 80 * s, y - 80 * s, 160 * s, 170 * s, 14 * s, '#ffffff', stroke=OUT, lw=4)
    fillrr(ctx, x - 80 * s, y - 80 * s, 160 * s, 50 * s, 14 * s, col)
    text(ctx, top, x, y - 55 * s, 24 * s, '#ffffff', shadow=False)
    text(ctx, big, x, y + 30 * s, 60 * s, '#222222', shadow=False)


def bank_card(ctx, x, y, s=1.0):
    fillrr(ctx, x - 90 * s, y - 55 * s, 180 * s, 110 * s, 14 * s, '#2d6cdf', stroke=OUT, lw=4)
    fillrr(ctx, x - 70 * s, y - 25 * s, 36 * s, 26 * s, 5 * s, '#f2c14e')
    line(ctx, x - 70 * s, y + 25 * s, x + 60 * s, y + 25 * s, '#cfe0ff', 6 * s)


def bag(ctx, x, y, s, c):
    ctx.new_path(); ctx.arc(x, y - 40 * s, 22 * s, math.pi, 0); setc(ctx, OUT); ctx.set_line_width(5 * s); ctx.stroke()
    fillrr(ctx, x - 45 * s, y - 40 * s, 90 * s, 100 * s, 10 * s, c, stroke=OUT, lw=3)


def desk_bg(ctx):
    room(ctx, '#efe7da', '#ddd2c0', '#9b7a5c', '#7a5c42', 980)
    lamp_glow(ctx, W / 2, 300, 420, 0.25)


# 1 HOOK
@scene(4.5, subs=[(0, 2.2, 'Dua kawan, sasaran sama.'), (2.2, 4.5, 'Kahwin dalam dua tahun.')], pops=[0.3, 2.3])
def s01_hook(ctx, t, ov=False):
    if not ov:
        park_bg(ctx)
        character(ctx, 220, 640, 95, AIMAN, 'happy', t)
        character(ctx, 500, 640, 95, DANIAL, 'smile', t)
        if t > 2.3:
            sc = back((t - 2.3) / 0.35)
            ctx.save(); ctx.translate(W / 2, 760); ctx.scale(sc, sc)
            ctx.new_path(); ctx.move_to(0, 18)
            ctx.curve_to(-40, -10, -20, -40, 0, -18); ctx.curve_to(20, -40, 40, -10, 0, 18)
            setc(ctx, '#e74c3c'); ctx.fill(); ctx.restore()
    else:
        pop_text(ctx, 'RM15,000', W / 2, 220, 110, t, 0.3, gold=True, outline='#3b2300', olw=12)
        pop_text(ctx, 'dalam 2 tahun?', W / 2, 320, 56, t, 0.5, color='#ffffff', outline='#222222', olw=9)


# 2 both save RM650
@scene(4.0, subs=[(0, 4.0, 'Dua-dua simpan RM650 sebulan.')], pops=[0.3])
def s02_both(ctx, t, ov=False):
    if not ov:
        room(ctx, '#f3e3c3', '#e9d2a6', '#c7a27c', '#a58260', 880)
        calendar(ctx, W / 2, 520, 1.0, '2026', '2028')
        character(ctx, 170, 620, 85, AIMAN, 'smile', t)
        character(ctx, 550, 620, 85, DANIAL, 'smile', t)
    else:
        pop_text(ctx, 'RM650 / BULAN', W / 2, 250, 76, t, 0.3, color='#7CFC9A', outline='#0d3a1c', olw=10)


# 3 Aiman cash
@scene(4.0, subs=[(0, 4.0, 'Aiman simpan tunai dalam akaun biasa.')], pops=[0.4, 1.4])
def s03_aiman_cash(ctx, t, ov=False):
    if not ov:
        room(ctx, '#ffd9b8', '#f5bf95', '#b98563', '#9a6b4c', 880)
        lamp_glow(ctx, 600, 200, 300, 0.4)
        character(ctx, 260, 580, 110, AIMAN, 'happy', t, hands=[(-0.9, 1.85), (0.9, 1.4)])
        sc = back((t - 0.4) / 0.35)
        if sc > 0:
            ctx.save(); ctx.translate(510, 640); ctx.scale(sc, sc); bank_card(ctx, 0, 0, 1.0); ctx.restore()
    else:
        text(ctx, 'AKAUN SIMPANAN', W / 2, 200, 40, '#ffffff', outline='#222222', olw=7, alpha=clamp((t - 0.2) / 0.3))
        pop_text(ctx, '+RM650', W / 2, 300, 96, t, 1.4, color='#7CFC9A', outline='#0d3a1c', olw=11)


# 4 Danial GAP
@scene(4.5, subs=[(0, 4.5, 'Danial pilih simpan emas, 1.25 gram sebulan.')], pops=[0.2, 1.4, 2.6, 3.6])
def s04_danial_gap(ctx, t, ov=False):
    g = 0.0
    for t0 in (1.4, 2.6, 3.6):
        g += 1.25 * ease_io((t - t0) / 0.5)
    if not ov:
        desk_bg(ctx)
        phone(ctx, W / 2, 660, 280, g, name='DANIAL')
    else:
        text(ctx, '1.25 GRAM / BULAN', W / 2, 200, 66, gold=True, outline='#3b2300', olw=10, scale=back(t / 0.35))
        for t0, lbl in ((1.4, 'Bulan 1'), (2.6, 'Bulan 2'), (3.6, 'Bulan 3')):
            if t0 <= t < t0 + 0.9:
                p = (t - t0) / 0.9
                text(ctx, '+1.25g', 570, 420 - 60 * p, 46, '#7CFC9A', outline='#0d3a1c', olw=8, alpha=1 - p ** 2)
                text(ctx, lbl, 150, 420 - 60 * p, 32, '#ffffff', outline='#222222', olw=6, alpha=1 - p ** 2)


# 5 Aiman sale
@scene(4.5, subs=[(0, 4.5, '“Ambil sikit je, bulan depan ganti.”')], pops=[0.4, 1.6, 2.4, 3.2])
def s05_sale(ctx, t, ov=False):
    if not ov:
        room(ctx, '#ffd9b8', '#f5bf95', '#b98563', '#9a6b4c', 880)
        lamp_glow(ctx, 600, 200, 300, 0.4)
        character(ctx, W / 2, 560, 125, AIMAN, 'laugh' if int(t * 2) % 2 else 'happy', t, hands=[(-0.95, 1.9), (0.7, 1.3)])
        fillrr(ctx, W / 2 + 58, 690, 70, 120, 12, '#18181c'); fillrr(ctx, W / 2 + 64, 697, 58, 104, 8, '#6ec3ff')
        for t0, x, y, c in ((1.6, 120, 850, '#e74c3c'), (2.4, 600, 850, '#3498db'), (3.2, 130, 600, '#9b59b6')):
            if t > t0:
                sc = back((t - t0) / 0.35)
                ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); bag(ctx, 0, 0, 1, c); ctx.restore()
    else:
        ctx.save(); ctx.translate(W / 2, 250); ctx.rotate(-0.06)
        sc = back((t - 0.4) / 0.35)
        if t > 0.4:
            ctx.scale(sc, sc)
            fillrr(ctx, -170, -60, 340, 120, 18, '#e74c3c', stroke='#ffffff', lw=6)
            text(ctx, 'SALE 50%', 0, 0, 64, '#ffffff', shadow=False)
        ctx.restore()


# 6 withdrawals
@scene(4.0, subs=[(0, 4.0, 'Tapi “sikit” tu jadi kerap…')], pops=[0.4, 1.3, 2.2])
def s06_withdraw(ctx, t, ov=False):
    if not ov:
        room(ctx, '#e9d7c4', '#d6bfa6', '#9b7a5c', '#7a5c42', 880)
        character(ctx, 250, 600, 100, AIMAN, 'neutral', t)
        bank_card(ctx, 520, 650, 1.0)
    else:
        for k, (t0, amt) in enumerate(((0.4, '–RM300'), (1.3, '–RM500'), (2.2, '–RM1,200'))):
            pop_text(ctx, amt, W / 2 + (k - 1) * 40, 170 + k * 85, 58, t, t0, color='#ff4d4d', outline='#3a0a0a', olw=9)


# 7 Danial doesn't touch
@scene(4.0, subs=[(0, 4.0, 'Danial tak usik. Emas bukan untuk belanja harian.')], pops=[0.6])
def s07_tak_usik(ctx, t, ov=False):
    if not ov:
        desk_bg(ctx)
        character(ctx, 200, 610, 95, DANIAL, 'smile', t, hands=[(-0.85, 1.85), (1.0, 1.4)])
        phone(ctx, 500, 640, 210, 3.75, name='DANIAL', tilt=0.05)
    else:
        pop_text(ctx, 'TAK USIK', W / 2, 250, 96, t, 0.6, gold=True, outline='#3b2300', olw=12)


# 8 24 months later
@scene(5.0, subs=[(0, 5.0, 'Dua tahun berlalu.')], pops=[0.2, 4.2])
def s08_time(ctx, t, ov=False):
    m = int(1 + 23 * ease_io((t - 0.4) / 3.6))
    g = 30 * ease_io((t - 0.4) / 3.6) + 3.75 * (1 - ease_io((t - 0.4) / 3.6)) * 0
    if not ov:
        vgrad(ctx, 0, 0, W, H, '#2c2a4a', '#5a4a7a')
        lamp_glow(ctx, W / 2, 640, 380, 0.35)
        calendar(ctx, W / 2, 600, 1.4, 'BULAN', str(m), '#8e44ad')
        n = min(6, int(g / 5) + 1)
        for k in range(n):
            gold_bar(ctx, W / 2, 900 - k * 30, 170, 36, label='')
    else:
        pop_text(ctx, '24 BULAN', W / 2, 200, 96, t, 0.2, color='#ffffff', outline='#222222', olw=11)
        text(ctx, 'KEMUDIAN', W / 2, 290, 48, '#ffe9a8', outline='#222222', olw=7, alpha=clamp((t - 0.4) / 0.3))


# 9 Aiman broke
@scene(4.5, subs=[(0, 4.5, 'Aiman: “Mana pergi semua duit aku?”')], pops=[0.6])
def s09_aiman_sad(ctx, t, ov=False):
    if not ov:
        room(ctx, '#3a4257', '#2b3144', '#3b3328', '#2a241c', 880)
        window(ctx, 80, 230, 150, 170, night=True)
        lamp_glow(ctx, 560, 380, 260, 0.25)
        character(ctx, W / 2, 560, 120, AIMAN, 'sad', t, hands=[(-0.55, -0.2), (0.55, -0.2)])
        ctx.rectangle(0, 0, W, H); setc(ctx, (0.05, 0.08, 0.2, 0.25)); ctx.fill()
        vignette(ctx, 0.6)
    else:
        text(ctx, 'BAKI', W / 2, 180, 44, '#ff6b6b', outline='#3a0a0a', olw=7, alpha=clamp((t - 0.4) / 0.2))
        pop_text(ctx, 'RM4,800', W / 2, 270, 100, t, 0.6, color='#ff4d4d', outline='#3a0a0a', olw=12)
        text(ctx, 'daripada RM15,600', W / 2, 345, 30, '#ffffff', outline='#222222', olw=6, alpha=clamp((t - 1.2) / 0.3))


# 10 Danial 30g
@scene(5.5, subs=[(0, 5.5, 'Danial: 30 gram emas, cukup untuk bajet nikah.')], pops=[0.3, 2.0])
def s10_danial_30g(ctx, t, ov=False):
    g = 3.75 + 26.25 * ease_io((t - 0.3) / 1.5)
    if not ov:
        vgrad(ctx, 0, 0, W, H, '#1d1a14', '#3a2e17')
        lamp_glow(ctx, W / 2, 700, 420, 0.5)
        phone(ctx, W / 2, 690, 250, g, name='DANIAL')
    else:
        pop_text(ctx, '30 GRAM', W / 2, 190, 96, t, 0.3, gold=True, outline='#3b2300', olw=12)
        pop_text(ctx, '≈ RM15,600', W / 2, 290, 70, t, 2.0, color='#7CFC9A', outline='#0d3a1c', olw=10)
        disclaimer(ctx)


# 11 wedding
@scene(4.5, subs=[(0, 4.5, 'Majlis berlangsung tanpa hutang.')], pops=[0.4])
def s11_nikah(ctx, t, ov=False):
    if not ov:
        vgrad(ctx, 0, 0, W, 880, '#fbe9ec', '#f3cfd6')
        # pelamin arch
        ctx.new_path(); ctx.arc(W / 2, 560, 300, math.pi, 0)
        setc(ctx, '#f2b632'); ctx.set_line_width(18); ctx.stroke()
        for k in range(9):
            a = math.pi + k * math.pi / 8
            circle(ctx, W / 2 + 300 * math.cos(a), 560 + 300 * math.sin(a), 22, '#ffffff', stroke='#e8a0b0', lw=4)
        vgrad(ctx, 0, 880, W, 400, '#d9b38c', '#b88c62')
        character(ctx, 260, 600, 95, dict(DANIAL, songkok=True, shirt='#f3ece0'), 'happy', t)
        character(ctx, 460, 600, 95, BRIDE, 'happy', t)
        confetti(ctx, t, 45, seed=11)
    else:
        pop_text(ctx, 'TANPA HUTANG', W / 2, 190, 76, t, 0.4, gold=True, outline='#3b2300', olw=11)


# 12 split moral
@scene(6.0, subs=[], pops=[0.2, 3.0], zoom=0.0)
def s12_moral(ctx, t, ov=False):
    if not ov:
        ctx.rectangle(0, 0, W / 2, H); setc(ctx, '#2c3e70'); ctx.fill()
        ctx.rectangle(W / 2, 0, W / 2, H); setc(ctx, '#f07b22'); ctx.fill()
        character(ctx, 180, 690, 85, AIMAN, 'sad', t)
        bank_card(ctx, 180, 950, 0.7)
        character(ctx, 540, 690, 85, DANIAL, 'happy', t)
        gold_bar(ctx, 540, 950, 130, 50, label='30g', glow=0.6)
        line(ctx, W / 2, 0, W / 2, H, '#ffe58a', 6)
        ctx.rectangle(0, 0, W / 2, H); setc(ctx, (0, 0, 0.1, 0.25)); ctx.fill()
        text(ctx, 'SIMPAN TUNAI', 180, 1100, 30, '#c7d3ff', shadow=False)
        text(ctx, 'SIMPAN EMAS', 540, 1100, 30, '#fff6d6', shadow=False)
    else:
        pop_text(ctx, 'Bukan soal', W / 2, 200, 62, t, 0.2, color='#ffffff', outline='#222222', olw=9)
        pop_text(ctx, 'gaji.', W / 2, 280, 62, t, 0.35, color='#ffffff', outline='#222222', olw=9)
        pop_text(ctx, 'Soal di mana', W / 2, 390, 62, t, 3.0, color='#ffffff', outline='#222222', olw=9)
        pop_text(ctx, 'KITA SIMPAN.', W / 2, 475, 76, t, 3.15, color='#7CFC9A', outline='#0d3a1c', olw=11)


# 13 lesson
@scene(5.5, subs=[(0, 5.5, 'Emas berpotensi naik nilai dalam jangka masa panjang.')], pops=[0.3, 1.8])
def s13_lesson(ctx, t, ov=False):
    if not ov:
        vgrad(ctx, 0, 0, W, H, '#1d1a14', '#3a2e17')
        lamp_glow(ctx, W / 2, 760, 420, 0.5)
        rows = [4, 3, 2, 1]
        for ri, n in enumerate(rows):
            for k in range(n):
                gold_bar(ctx, W / 2 + (k - (n - 1) / 2) * 120, 880 - ri * 48, 116, 46, label='')
        p = ease_out((t - 2.4) / 0.8)
        if p > 0:
            line(ctx, 150, 650, 150 + 420 * p, 650 - 130 * p, '#41d97a', 12)
    else:
        pop_text(ctx, 'Tunai mudah', W / 2, 190, 64, t, 0.3, color='#ffffff', outline='#222222', olw=9)
        pop_text(ctx, 'DIBELANJA.', W / 2, 270, 70, t, 0.45, color='#ff6b6b', outline='#3a0a0a', olw=10)
        pop_text(ctx, 'Emas mudah', W / 2, 380, 64, t, 1.8, color='#ffffff', outline='#222222', olw=9)
        pop_text(ctx, 'DIJAGA.', W / 2, 460, 76, t, 1.95, gold=True, outline='#3b2300', olw=11)
        disclaimer(ctx)


# 14 CTA
@scene(7.7, subs=[(0, 3.2, 'Nak simpan untuk hari besar? Mula hari ni.')], pops=[0.3, 3.3])
def s14_cta(ctx, t, ov=False):
    if not ov:
        vgrad(ctx, 0, 0, W, 860, '#f6f1ea', '#e6ddd0')
        for k in range(6):
            line(ctx, 0, 120 + k * 130, W, 160 + k * 130, (0.7, 0.65, 0.6, 0.25), 3)
        for px in (40, 560):
            for k in range(8):
                line(ctx, px + k * 15, 300, px + k * 15, 700, '#b8862f', 7)
        text(ctx, 'PUBLIC GOLD', W / 2, 470, 58, '#c0392b', shadow=False)
        vgrad(ctx, 0, 860, W, 420, '#e9e4dc', '#cfc7bb')
        fillrr(ctx, 70, 740, 580, 120, 10, '#3a3530'); line(ctx, 80, 860, 640, 860, '#f2c14e', 6)
        character(ctx, 150, 720, 75, AIMAN, 'smile', t)
        character(ctx, 360, 720, 75, dict(DANIAL, songkok=True, shirt='#f3ece0'), 'happy', t)
        character(ctx, 560, 720, 75, BRIDE, 'happy', t)
    else:
        pop_text(ctx, 'JOM MULA SIMPAN', W / 2, 190, 66, t, 0.3, 3.3, gold=True, outline='#3b2300', olw=10)
        pop_text(ctx, 'Klik bio / PM', W / 2, 160, 66, t, 3.3, gold=True, outline='#3b2300', olw=10)
        pop_text(ctx, 'Izzat Farhan', W / 2, 245, 62, t, 3.5, color='#ffffff', outline='#3b2300', olw=10)
        pop_text(ctx, '& Cikgu Al', W / 2, 320, 62, t, 3.65, color='#ffffff', outline='#3b2300', olw=10)
