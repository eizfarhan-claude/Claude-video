"""Clean the intro cut-outs before using `outline: true`: keep only the body (largest blob), smooth the edge in space and
time, and (seminar room, default) add the TABLE + laptop so the speaker does not float (owner: "crop sekali dengan meja").
The seminar camera is static, so the table is one polygon in source pixels, placed per frame by matching
data/seminar/table_ref.png. Alpha of the segmenter is backed up in raw/fg/<id>, so this is re-runnable;
after a new cutout-focus.py run use --fresh. usage: python3 scripts/clean-cutout.py [--no-table] [--fresh] v53 [v54 ...]"""
import sys, glob, os, shutil, cv2, numpy as np
Z, REF_X, REF_Y = 2.15, 420, 1030
TABLE = np.float32([(270, 1500), (329, 1064), (341, 1036), (374, 1031), (378, 1022), (390, 1021), (391, 1014),
                    (420, 1012), (431, 1018), (441, 1028), (466, 1027), (470, 1032), (590, 1032), (597, 940), (751, 940), (743, 1029), (1000, 1029), (1000, 1500)])
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
wall = lambda m: m[1] > 118 and m[1] > m[0] + 3   # BGR mean of a hole: bright and G > B = wall seen through the arm
args = [a for a in sys.argv[1:] if a[0] != '-']; table = '--no-table' not in sys.argv
ref = cv2.resize(cv2.imread('data/seminar/table_ref.png'), None, fx=Z / 2, fy=Z / 2, interpolation=cv2.INTER_AREA) if table else None
for v in args:
    d, raw = f'public/{v}/fg', f'raw/fg/{v}'
    if '--fresh' in sys.argv: shutil.rmtree(raw, ignore_errors=True)
    if not os.path.isdir(raw): shutil.copytree(d, raw)
    num = sorted(int(os.path.basename(p)[:-5]) for p in glob.glob(raw + '/*.webp')); M, O, I = [], [], []
    cap = cv2.VideoCapture(f'public/{v}/source/video.mp4'); pos = -1
    for n in num:   # half-size masks are enough and fast
        if n != pos: cap.set(1, n)
        ok, im = cap.read(); pos = n + 1; I.append(cv2.imencode('.jpg', im, [1, 96])[1])
        q = cv2.resize(cv2.imread(f'{raw}/{n}.webp', cv2.IMREAD_UNCHANGED), (540, 960), interpolation=cv2.INTER_AREA); a = q[:, :, 3].copy()
        B, G, Rr = (q[:, :, k].astype(int) for k in range(3))   # bright pink packet on the seminar table is not the speaker
        pink = cv2.dilate(((Rr > 190) & (Rr - G > 40) & (B > 120)).astype(np.uint8), el(17)); pink[:620] = 0; a[pink > 0] = 0
        b = cv2.morphologyEx((a > 150).astype(np.uint8), cv2.MORPH_OPEN, el(13))
        k, lab, st, _ = cv2.connectedComponentsWithStats(b)
        b = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8) if k > 1 else b
        M.append(cv2.morphologyEx(b, cv2.MORPH_CLOSE, el(15)).astype(np.float32))
        if table:
            r = cv2.matchTemplate(cv2.resize(im, (540, 960), interpolation=cv2.INTER_AREA), ref, cv2.TM_CCOEFF_NORMED); _, s, _, l = cv2.minMaxLoc(r); O.append((l[0] * 2, l[1] * 2, s))
    if table:
        O = np.array(O); print(v, 'table match %.2f' % O[:, 2].min(), 'x', O[:, 0].min(), O[:, 0].max(), 'y', O[:, 1].min(), O[:, 1].max())
        if O[:, 2].min() < .6: sys.exit(v + ': table not found - use --no-table')
        O[:, 1] = np.median(O[:, 1])
        O[:, 0] = [np.mean([O[j, 0] for j in range(max(0, i - 2), min(len(num), i + 3)) if abs(num[j] - num[i]) <= 2]) for i in range(len(num))]
        # left edge of the cloth moves when people brush past it: fit it (light wall -> dark cloth) on a few frames of this video
        E = []
        for i in range(0, len(num), max(1, len(num) // 6)):
            g = cv2.cvtColor(cv2.GaussianBlur(cv2.imdecode(I[i], 1), (0, 0), 2), cv2.COLOR_BGR2GRAY)
            for sy in range(1075, 1250, 5):
                y = int((sy - REF_Y) * Z + O[i, 1]); x0 = (295 - REF_X) * Z + O[i, 0]; row = g[y, max(0, int(x0)):int(x0 + 60 * Z)].astype(int) if y < 1920 else []
                k = [j for j in range(8, len(row) - 6) if row[j - 8] - row[j + 5] > 45]
                if k: E.append((sy, 295 + (max(0, int(x0)) - x0 + k[len(k) // 2]) / Z))
        if len(E) > 40:
            E = np.array(E); f = np.polyfit(E[:, 0], E[:, 1], 1); ok = abs(np.polyval(f, E[:, 0]) - E[:, 1]) < 4; f = np.polyfit(E[ok, 0], E[ok, 1], 1)
            TABLE[0] = (np.polyval(f, 1500), 1500); TABLE[1] = (np.polyval(f, 1066) + 1, 1066); print(v, 'cloth edge', TABLE[:2].round(0).tolist())
        else: TABLE[0] = (300, 1500)
    for i, n in enumerate(num):
        nb = [M[j] for j in (i - 1, i, i, i + 1) if 0 <= j < len(num) and abs(num[j] - num[i]) <= 1]
        s = cv2.GaussianBlur(sum(nb) / len(nb), (0, 0), 3)
        s = np.clip((cv2.resize(s, (1080, 1920), interpolation=cv2.INTER_CUBIC) - .42) / .2, 0, 1)
        if table:
            t = np.zeros((1920, 1080), np.uint8); P = (TABLE - [REF_X, REF_Y]) * Z + O[i, :2]
            cv2.fillPoly(t, [np.int32(P * 16)], 255, cv2.LINE_AA, 4)
            u = np.maximum(s, t / 255.)     # close the slits between body, packet and laptop so the line stays on the outside
            s = np.maximum(u, cv2.GaussianBlur(cv2.morphologyEx((u > .5).astype(np.uint8), cv2.MORPH_CLOSE, el(31)).astype(np.float32), (0, 0), 1.2) * (np.arange(1920)[:, None] > P[13, 1] - 40))
            im = cv2.imdecode(I[i], 1); k, lab, st, _ = cv2.connectedComponentsWithStats((s < .5).astype(np.uint8), connectivity=4)
            for c in range(1, k):       # holes closed in by body + laptop + table: fill trousers / lilac shirt / hands, leave the beige wall
                if st[c, 4] < 40000 and st[c, 0] > 0 and st[c, 0] + st[c, 2] < 1080 and not wall(im[lab == c].mean(0)):
                    s = np.maximum(s, cv2.GaussianBlur(cv2.dilate((lab == c).astype(np.uint8), el(9)).astype(np.float32), (0, 0), 1.2))
        if not table:   # home studio (v43-v49): hands/cards held low in front of the body left holes open to the bottom edge
            # below the chin the silhouette may only widen downwards (fills the gap under a hand at the frame edge)
            b = s > .5; y1 = 900; L = np.full(1920, 1080); R = np.full(1920, -1)
            rows = np.where(b[y1:].any(1))[0] + y1
            if len(rows):
                L[rows] = b[rows].argmax(1); R[rows] = 1079 - b[rows, ::-1].argmax(1)
                L[y1:] = np.minimum.accumulate(L[y1:]); R[y1:] = np.maximum.accumulate(R[y1:])
                xs = np.arange(1080)[None, :]; f = ((xs >= L[:, None]) & (xs <= R[:, None])).astype(np.float32); f[:y1] = 0
                s = np.maximum(s, cv2.GaussianBlur(f, (0, 0), 1.5))
            k, lab, st, _ = cv2.connectedComponentsWithStats((s < .5).astype(np.uint8), connectivity=4)
            for c in range(1, k):       # fill background blobs not connected to the top (hands at the frame edge or held low in front of the body)
                x0, y0, w0, h0, ar = st[c]
                if ar < 200000 and y0 > 0:
                    s = np.maximum(s, cv2.GaussianBlur(cv2.dilate((lab == c).astype(np.uint8), el(9)).astype(np.float32), (0, 0), 1.2))
        im = cv2.imdecode(I[i], 1); cv2.imwrite(f'{d}/{n}.webp', np.dstack([im, (s * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(v, len(num), 'cut-outs cleaned')
