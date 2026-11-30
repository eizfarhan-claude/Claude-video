import sys, os, subprocess, cairo
from lib import *
from scenes import SCENES


def frame(sc, t):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.set_source_rgb(0, 0, 0); ctx.paint()
    z = 1 + sc['zoom'] * (t / sc['dur'])
    ctx.save(); ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45)
    sc['fn'](ctx, t, False)
    ctx.restore()
    sc['fn'](ctx, t, True)
    for a, b, s in sc['subs']:
        subtitle(ctx, s, t, a, b)
    watermark(ctx)
    if t < 0.12:
        ctx.rectangle(0, 0, W, H); ctx.set_source_rgba(0, 0, 0, 1 - t / 0.12); ctx.fill()
    return surf


def preview(name, t, out):
    sc = [s for s in SCENES if s['name'].startswith(name)][0]
    frame(sc, t).write_to_png(out)


def render(sc, out):
    n = int(round(sc['dur'] * FPS))
    tmp = out[:-4] + '.tmp.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast',
                          '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for i in range(n):
        surf = frame(sc, i / FPS)
        p.stdin.write(bytes(surf.get_data()))
    p.stdin.close()
    if p.wait() == 0:
        os.replace(tmp, out)


if __name__ == '__main__':
    if sys.argv[1] == 'preview':
        preview(sys.argv[2], float(sys.argv[3]), sys.argv[4])
    else:
        os.makedirs('out', exist_ok=True)
        names = sys.argv[2:] or [s['name'] for s in SCENES]
        for sc in SCENES:
            if sc['name'] in names:
                render(sc, f"out/{sc['name']}.mp4"); print('done', sc['name'], flush=True)
