import cairo, math, random

W, H, FPS = 720, 1280, 30
FONT = "Poppins"


def hexc(h, a=1.0):
    h = h.lstrip('#')
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)


def setc(ctx, c):
    if isinstance(c, str):
        c = hexc(c)
    if len(c) == 3:
        ctx.set_source_rgb(*c)
    else:
        ctx.set_source_rgba(*c)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_io(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def back(x):
    x = clamp(x)
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def rr(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def fillrr(ctx, x, y, w, h, r, c, stroke=None, lw=4):
    rr(ctx, x, y, w, h, r)
    setc(ctx, c)
    if stroke:
        ctx.fill_preserve(); setc(ctx, stroke); ctx.set_line_width(lw); ctx.stroke()
    else:
        ctx.fill()


def circle(ctx, x, y, r, c, stroke=None, lw=4):
    ctx.new_path(); ctx.arc(x, y, r, 0, 2 * math.pi)
    setc(ctx, c)
    if stroke:
        ctx.fill_preserve(); setc(ctx, stroke); ctx.set_line_width(lw); ctx.stroke()
    else:
        ctx.fill()


def ellipse(ctx, x, y, rx, ry, c, stroke=None, lw=4):
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry)
    ctx.new_path(); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.restore()
    setc(ctx, c)
    if stroke:
        ctx.fill_preserve(); setc(ctx, stroke); ctx.set_line_width(lw); ctx.stroke()
    else:
        ctx.fill()


def line(ctx, x1, y1, x2, y2, c, lw):
    ctx.new_path(); ctx.move_to(x1, y1); ctx.line_to(x2, y2)
    setc(ctx, c); ctx.set_line_width(lw); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()


def vgrad(ctx, x, y, w, h, c1, c2):
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgba(0, *hexc(c1) if isinstance(c1, str) else c1)
    g.add_color_stop_rgba(1, *hexc(c2) if isinstance(c2, str) else c2)
    ctx.rectangle(x, y, w, h); ctx.set_source(g); ctx.fill()


def gold_src(y0, y1):
    g = cairo.LinearGradient(0, y0, 0, y1)
    g.add_color_stop_rgb(0, 1.0, 0.92, 0.55)
    g.add_color_stop_rgb(0.5, 0.98, 0.76, 0.18)
    g.add_color_stop_rgb(1, 0.85, 0.55, 0.08)
    return g


def font(ctx, size, bold=True):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)


def text(ctx, s, x, y, size, color='#ffffff', outline=None, olw=8, bold=True,
         align='center', alpha=1.0, scale=1.0, gold=False, shadow=True):
    if alpha <= 0 or scale <= 0:
        return
    ctx.save()
    ctx.translate(x, y); ctx.scale(scale, scale)
    font(ctx, size, bold)
    ext = ctx.text_extents(s)
    if align == 'center':
        tx = -ext.x_advance / 2
    elif align == 'left':
        tx = 0
    else:
        tx = -ext.x_advance
    ty = size * 0.36
    if shadow:
        ctx.new_path(); ctx.move_to(tx + 3, ty + 5); ctx.text_path(s)
        ctx.set_source_rgba(0, 0, 0, 0.35 * alpha)
        if outline:
            ctx.set_line_width(olw); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
        ctx.fill()
    ctx.new_path(); ctx.move_to(tx, ty); ctx.text_path(s)
    if outline:
        oc = hexc(outline) if isinstance(outline, str) else outline
        ctx.set_source_rgba(oc[0], oc[1], oc[2], alpha)
        ctx.set_line_width(olw); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve()
    if gold:
        ctx.push_group(); ctx.set_source(gold_src(-size * 0.5, size * 0.4)); ctx.fill()
        ctx.pop_group_to_source(); ctx.paint_with_alpha(alpha)
    else:
        c = hexc(color) if isinstance(color, str) else color
        ctx.set_source_rgba(c[0], c[1], c[2], alpha); ctx.fill()
    ctx.restore()


def text_width(ctx, s, size, bold=True):
    font(ctx, size, bold)
    return ctx.text_extents(s).x_advance


def wrap(ctx, s, size, maxw):
    words = s.split(); lines = []; cur = ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if text_width(ctx, t, size) <= maxw or not cur:
            cur = t
        else:
            lines.append(cur); cur = w_
    if cur:
        lines.append(cur)
    return lines


def subtitle(ctx, s, t, t0, t1, y=1010):
    if not (t0 <= t < t1):
        return
    a = min(1, (t - t0) / 0.12, (t1 - t) / 0.12)
    size = 40
    lines = [l.replace(' ', '  ') for l in wrap(ctx, s, size, 560)]
    for i, l in enumerate(lines):
        text(ctx, l, W / 2, y + i * 54 - (len(lines) - 1) * 27, size, '#ffffff',
             outline='#111111', olw=9, alpha=a, shadow=False)


def pop_text(ctx, s, x, y, size, t, t0, t1=99, color='#ffffff', gold=False, outline='#1a1a1a', olw=10):
    if t < t0 or t > t1:
        return
    sc = back((t - t0) / 0.35)
    a = min(1, (t1 - t) / 0.15) if t1 < 99 else 1
    text(ctx, s, x, y, size, color, outline=outline, olw=olw, scale=sc, alpha=a, gold=gold)


def watermark(ctx):
    text(ctx, "Izzat Farhan & Cikgu Al", 34, 62, 22, (1, 1, 1, 0.75), align='left', shadow=False)
    text(ctx, "Emas & Simpanan", 34, 88, 15, (1, 1, 1, 0.6), align='left', bold=False, shadow=False)


# ---------------- characters ----------------
SKIN = '#fbe3c8'
OUT = '#2a2a2a'


def face(ctx, x, y, r, expr, t=0):
    blink = (int(t * 30) % 110) < 4
    ex = 0.32 * r; ey = y - 0.02 * r; er = 0.085 * r
    lw = max(3, r * 0.06)
    if expr in ('happy', 'laugh') or blink and expr not in ('sad',):
        for s in (-1, 1):
            ctx.new_path(); ctx.arc(x + s * ex, ey + 0.04 * r, 0.11 * r, math.pi * 1.15, math.pi * 1.85)
            setc(ctx, OUT); ctx.set_line_width(lw); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    else:
        for s in (-1, 1):
            ellipse(ctx, x + s * ex, ey, er, er * 1.25, OUT)
            circle(ctx, x + s * ex + er * 0.3, ey - er * 0.4, er * 0.32, '#ffffff')
        if expr == 'sad':
            for s in (-1, 1):
                line(ctx, x + s * ex - s * 0.12 * r, ey - 0.22 * r, x + s * ex + s * 0.1 * r, ey - 0.3 * r, OUT, lw * 0.8)
    for s in (-1, 1):
        ellipse(ctx, x + s * 0.55 * r, y + 0.25 * r, 0.14 * r, 0.08 * r, (1, 0.45, 0.45, 0.55))
    my = y + 0.33 * r
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if expr == 'happy':
        ctx.new_path(); ctx.arc(x, my - 0.08 * r, 0.16 * r, 0.15 * math.pi, 0.85 * math.pi)
        setc(ctx, OUT); ctx.set_line_width(lw); ctx.stroke()
    elif expr == 'laugh':
        open_ = 0.14 + 0.04 * math.sin(t * 18)
        ctx.new_path(); ctx.move_to(x - 0.2 * r, my - 0.05 * r)
        ctx.curve_to(x - 0.2 * r, my + open_ * 2 * r, x + 0.2 * r, my + open_ * 2 * r, x + 0.2 * r, my - 0.05 * r)
        ctx.close_path(); setc(ctx, '#7a2230'); ctx.fill_preserve(); setc(ctx, OUT); ctx.set_line_width(lw * 0.8); ctx.stroke()
    elif expr == 'sad':
        ctx.new_path(); ctx.arc(x, my + 0.14 * r, 0.14 * r, 1.2 * math.pi, 1.8 * math.pi)
        setc(ctx, OUT); ctx.set_line_width(lw); ctx.stroke()
    elif expr == 'smile':
        ctx.new_path(); ctx.arc(x, my - 0.06 * r, 0.12 * r, 0.2 * math.pi, 0.8 * math.pi)
        setc(ctx, OUT); ctx.set_line_width(lw); ctx.stroke()
    else:
        line(ctx, x - 0.08 * r, my, x + 0.08 * r, my, OUT, lw)


def character(ctx, x, y, r, style, expr='neutral', t=0, hands=None, bob=True, legs=True):
    if bob:
        y += math.sin(t * 3.2 + x * 0.01) * r * 0.03
    lw = max(3, r * 0.07)
    shirt = style.get('shirt', '#5b7a3a')
    by0 = y + 0.8 * r; by1 = y + 1.95 * r
    if legs:
        for s in (-1, 1):
            line(ctx, x + s * 0.25 * r, by1 - 0.1 * r, x + s * 0.28 * r, y + 2.65 * r, OUT, lw * 1.1)
            ellipse(ctx, x + s * 0.32 * r, y + 2.7 * r, 0.17 * r, 0.09 * r, OUT)
    if hands is None:
        hands = [(-0.85, 1.85), (0.85, 1.85)]
    for s, hnd in zip((-1, 1), hands):
        sx, sy = x + s * 0.45 * r, by0 + 0.25 * r
        hx, hy = x + hnd[0] * r, y + hnd[1] * r
        line(ctx, sx, sy, hx, hy, OUT, lw)
    bw = 1.05 * r
    if style.get('gown'):
        ctx.new_path()
        ctx.move_to(x - 0.45 * r, by0); ctx.line_to(x + 0.45 * r, by0)
        ctx.line_to(x + 0.62 * r, by1 + 0.15 * r); ctx.line_to(x - 0.62 * r, by1 + 0.15 * r); ctx.close_path()
        setc(ctx, '#1d1d2b'); ctx.fill_preserve(); setc(ctx, OUT); ctx.set_line_width(lw * 0.6); ctx.stroke()
        ctx.new_path(); ctx.move_to(x - 0.4 * r, by0 + 0.02 * r); ctx.line_to(x, by0 + 0.5 * r); ctx.line_to(x + 0.4 * r, by0 + 0.02 * r)
        setc(ctx, '#f2b632'); ctx.set_line_width(lw * 1.2); ctx.stroke()
    elif style.get('dress'):
        ctx.new_path()
        ctx.move_to(x - 0.45 * r, by0); ctx.line_to(x + 0.45 * r, by0)
        ctx.line_to(x + 0.6 * r, y + 2.6 * r); ctx.line_to(x - 0.6 * r, y + 2.6 * r); ctx.close_path()
        setc(ctx, shirt); ctx.fill_preserve(); setc(ctx, OUT); ctx.set_line_width(lw * 0.6); ctx.stroke()
        for k in range(-2, 3):
            circle(ctx, x + k * 0.22 * r, y + 2.45 * r, 0.05 * r, '#ffffff')
    else:
        fillrr(ctx, x - bw / 2, by0, bw, by1 - by0, 0.25 * r, shirt, stroke=OUT, lw=lw * 0.6)
        for k in range(3):
            circle(ctx, x, by0 + (0.3 + k * 0.25) * r, 0.04 * r, '#f2c14e')
    if style.get('apron'):
        fillrr(ctx, x - 0.38 * r, by0 + 0.25 * r, 0.76 * r, 0.95 * r, 0.12 * r, '#ffffff', stroke=OUT, lw=lw * 0.4)
        fillrr(ctx, x - 0.2 * r, by0 + 0.55 * r, 0.4 * r, 0.25 * r, 0.06 * r, '#e9e9e9')
    for hnd in hands:
        circle(ctx, x + hnd[0] * r, y + hnd[1] * r, 0.13 * r, OUT)
    if style.get('hijab'):
        hc = style['hijab']
        ctx.new_path()
        ctx.move_to(x - 0.95 * r, y + 0.2 * r)
        ctx.curve_to(x - 1.05 * r, y + 1.0 * r, x - 0.6 * r, y + 1.35 * r, x, y + 1.4 * r)
        ctx.curve_to(x + 0.6 * r, y + 1.35 * r, x + 1.05 * r, y + 1.0 * r, x + 0.95 * r, y + 0.2 * r)
        ctx.close_path(); setc(ctx, hc); ctx.fill_preserve(); setc(ctx, OUT); ctx.set_line_width(lw * 0.6); ctx.stroke()
        circle(ctx, x, y - 0.05 * r, 1.08 * r, hc, stroke=OUT, lw=lw * 0.6)
        ellipse(ctx, x, y + 0.12 * r, 0.8 * r, 0.78 * r, SKIN)
        circle(ctx, x, y + 1.15 * r, 0.06 * r, '#f2c14e')
        face(ctx, x, y + 0.12 * r, 0.8 * r, expr, t)
    else:
        circle(ctx, x, y, r, SKIN, stroke=OUT, lw=lw * 0.6)
        hair = style.get('hair', 'short')
        if hair in ('short', 'spiky'):
            ctx.save(); ctx.new_path(); ctx.arc(x, y, r * 1.02, 0, 2 * math.pi); ctx.clip()
            ellipse(ctx, x, y - 0.62 * r, 1.15 * r, 0.62 * r, '#1e1e24')
            ellipse(ctx, x - 0.35 * r, y - 0.28 * r, 0.45 * r, 0.2 * r, '#1e1e24')
            ctx.restore()
            if hair == 'spiky':
                for k in range(-2, 3):
                    ctx.new_path()
                    bx = x + k * 0.3 * r
                    ctx.move_to(bx - 0.2 * r, y - 0.85 * r); ctx.line_to(bx + 0.05 * r, y - 1.25 * r); ctx.line_to(bx + 0.2 * r, y - 0.85 * r)
                    ctx.close_path(); setc(ctx, '#1e1e24'); ctx.fill()
            else:
                ctx.new_path(); ctx.arc(x, y, r * 1.0, math.pi * 1.08, math.pi * 1.92)
                setc(ctx, '#1e1e24'); ctx.set_line_width(r * 0.18); ctx.stroke()
        if style.get('kopiah'):
            fillrr(ctx, x - 0.72 * r, y - 1.12 * r, 1.44 * r, 0.5 * r, 0.12 * r, '#f7f3ea', stroke=OUT, lw=lw * 0.5)
            line(ctx, x - 0.65 * r, y - 0.9 * r, x + 0.65 * r, y - 0.9 * r, '#d9cfb8', lw * 0.6)
        if style.get('songkok'):
            fillrr(ctx, x - 0.72 * r, y - 1.15 * r, 1.44 * r, 0.52 * r, 0.1 * r, '#15151f', stroke=OUT, lw=lw * 0.5)
        face(ctx, x, y, r, expr, t)
        if style.get('moustache'):
            ellipse(ctx, x - 0.12 * r, y + 0.22 * r, 0.14 * r, 0.06 * r, OUT)
            ellipse(ctx, x + 0.12 * r, y + 0.22 * r, 0.14 * r, 0.06 * r, OUT)
    if style.get('cap'):
        ctx.new_path()
        ctx.move_to(x - 1.15 * r, y - 0.92 * r); ctx.line_to(x, y - 1.2 * r)
        ctx.line_to(x + 1.15 * r, y - 0.92 * r); ctx.line_to(x, y - 0.66 * r); ctx.close_path()
        setc(ctx, '#15151f'); ctx.fill()
        fillrr(ctx, x - 0.55 * r, y - 0.86 * r, 1.1 * r, 0.25 * r, 0.05 * r, '#15151f')
        sw = math.sin(t * 2.5) * 0.05 * r
        line(ctx, x, y - 0.93 * r, x + 0.95 * r + sw, y - 0.85 * r, '#f2b632', lw * 0.5)
        line(ctx, x + 0.95 * r + sw, y - 0.85 * r, x + 0.97 * r + sw, y - 0.35 * r, '#f2b632', lw * 0.6)


AMIR = dict(hair='short', shirt='#56733a')
DANISH = dict(hair='spiky', shirt='#e0782d')
AISYAH = dict(hijab='#a77fd1', shirt='#a77fd1', dress=True)
AYAH = dict(hair='none', kopiah=True, moustache=True, shirt='#5d6680')


# ---------------- props ----------------
def gold_bar(ctx, x, y, w, h, label='1g', glow=0):
    if glow > 0:
        g = cairo.RadialGradient(x, y, 0, x, y, w * 1.4)
        g.add_color_stop_rgba(0, 1, 0.85, 0.3, 0.55 * glow); g.add_color_stop_rgba(1, 1, 0.85, 0.3, 0)
        ctx.arc(x, y, w * 1.4, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()
    rr(ctx, x - w / 2, y - h / 2, w, h, h * 0.18)
    ctx.set_source(gold_src(y - h / 2, y + h / 2)); ctx.fill_preserve()
    setc(ctx, '#a4670c'); ctx.set_line_width(max(2, h * 0.05)); ctx.stroke()
    rr(ctx, x - w * 0.36, y - h * 0.32, w * 0.72, h * 0.64, h * 0.12)
    setc(ctx, (1, 1, 1, 0.25)); ctx.set_line_width(max(1.5, h * 0.03)); ctx.stroke()
    if label:
        text(ctx, label, x, y, h * 0.32, '#8a5208', shadow=False)


def phone(ctx, cx, cy, w, grams, name='AMIR', label='Baki Emas GAP', tilt=0):
    h = w * 2.0
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt)
    fillrr(ctx, -w / 2 - 6, -h / 2 + 6, w + 12, h, w * 0.13, (0, 0, 0, 0.3))
    fillrr(ctx, -w / 2, -h / 2, w, h, w * 0.13, '#18181c')
    sx, sy, sw, sh = -w / 2 + w * 0.05, -h / 2 + w * 0.05, w * 0.9, h - w * 0.1
    rr(ctx, sx, sy, sw, sh, w * 0.09); ctx.save(); ctx.clip()
    vgrad(ctx, sx, sy, sw, sh * 0.42, '#ffd84d', '#fff4c4')
    ctx.rectangle(sx, sy + sh * 0.42, sw, sh); setc(ctx, '#fffaf0'); ctx.fill()
    text(ctx, 'Akaun GAP', sx + sw * 0.08, sy + sh * 0.09, w * 0.075, '#7a4b00', align='left', shadow=False)
    text(ctx, name, sx + sw * 0.08, sy + sh * 0.16, w * 0.1, '#2a1c00', align='left', shadow=False)
    fillrr(ctx, sx + sw * 0.06, sy + sh * 0.23, sw * 0.88, sh * 0.24, w * 0.05, '#ffffff')
    text(ctx, label, sx + sw / 2, sy + sh * 0.28, w * 0.06, '#666666', bold=False, shadow=False)
    text(ctx, f'{grams:.4f} g', sx + sw / 2, sy + sh * 0.37, w * 0.15, '#1a1a1a', shadow=False)
    for k in range(4):
        circle(ctx, sx + sw * (0.17 + k * 0.22), sy + sh * 0.55, w * 0.07, '#e03a3a')
        line(ctx, sx + sw * (0.17 + k * 0.22) - w*0.03, sy + sh * 0.55, sx + sw * (0.17 + k * 0.22) + w*0.03, sy + sh * 0.55, '#ffffff', w*0.018)
        if k == 0: line(ctx, sx + sw * 0.17, sy + sh * 0.55 - w*0.03, sx + sw * 0.17, sy + sh * 0.55 + w*0.03, '#ffffff', w*0.018)
    for k in range(3):
        gold_bar(ctx, sx + sw * (0.3 + k * 0.2), sy + sh * 0.72, sw * 0.2, sw * 0.1, label=None)
    text(ctx, 'ILUSTRASI SAHAJA', sx + sw / 2, sy + sh * 0.88, w * 0.05, '#c0392b', shadow=False)
    ctx.restore()
    fillrr(ctx, -w * 0.15, -h / 2 + w * 0.06, w * 0.3, w * 0.05, w * 0.03, '#18181c')
    ctx.restore()


def confetti(ctx, t, n=60, seed=3):
    rnd = random.Random(seed)
    cols = ['#f2b632', '#e74c3c', '#3498db', '#2ecc71', '#ffffff', '#9b59b6']
    for i in range(n):
        x0 = rnd.uniform(0, W); sp = rnd.uniform(120, 260); ph = rnd.uniform(0, H)
        y = (ph + t * sp) % (H + 40) - 20
        x = x0 + math.sin(t * 2 + i) * 20
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 3 + i)
        ctx.rectangle(-6, -3, 12, 6); setc(ctx, cols[i % len(cols)]); ctx.fill(); ctx.restore()


def vignette(ctx, strength=0.55):
    g = cairo.RadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, strength)
    ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill()


def lamp_glow(ctx, x, y, r, a=0.35):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, 1, 0.85, 0.55, a); g.add_color_stop_rgba(1, 1, 0.85, 0.55, 0)
    ctx.arc(x, y, r, 0, 2 * math.pi); ctx.set_source(g); ctx.fill()


def room(ctx, wall1, wall2, floor1, floor2, horizon=860):
    vgrad(ctx, 0, 0, W, horizon, wall1, wall2)
    vgrad(ctx, 0, horizon, W, H - horizon, floor1, floor2)
    ctx.rectangle(0, horizon - 6, W, 12); setc(ctx, (0, 0, 0, 0.18)); ctx.fill()


def plant(ctx, x, y, s=1.0):
    for k in range(-3, 4):
        ctx.new_path(); ctx.move_to(x, y)
        ctx.curve_to(x + k * 10 * s, y - 60 * s, x + k * 22 * s, y - 90 * s, x + k * 26 * s, y - 120 * s + abs(k) * 15 * s)
        setc(ctx, '#4f8a3c'); ctx.set_line_width(9 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
    fillrr(ctx, x - 32 * s, y - 6 * s, 64 * s, 60 * s, 10 * s, '#c9763b')


def window(ctx, x, y, w, h, night=False):
    fillrr(ctx, x - 10, y - 10, w + 20, h + 20, 8, '#8a5a35')
    if night:
        vgrad(ctx, x, y, w, h, '#0e1a3a', '#28406e')
        rnd = random.Random(5)
        for _ in range(12):
            circle(ctx, x + rnd.uniform(5, w - 5), y + rnd.uniform(5, h * 0.7), 1.8, '#ffffff')
        circle(ctx, x + w * 0.7, y + h * 0.25, 16, '#fff6cc')
    else:
        vgrad(ctx, x, y, w, h, '#8fd3ff', '#d8f1ff')
    line(ctx, x + w / 2, y, x + w / 2, y + h, '#8a5a35', 8)
    line(ctx, x, y + h / 2, x + w, y + h / 2, '#8a5a35', 8)
