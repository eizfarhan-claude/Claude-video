"""Clean the intro cut-outs before using `outline: true`: keep only the body (largest blob), drop specks on the table,
thin bits and half-transparent haze, smooth the edge in space and time. Rewrites public/<id>/fg/*.webp (original alpha is
rebuilt any time with cutout-focus.py). usage: python3 scripts/clean-cutout.py v53 [v54 ...]"""
import sys, glob, os, cv2, numpy as np
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
for v in sys.argv[1:]:
    F = sorted(glob.glob(f'public/{v}/fg/*.webp'), key=lambda p: int(os.path.basename(p)[:-5])); M = []
    for p in F:   # half-size masks are enough and fast
        q = cv2.resize(cv2.imread(p, cv2.IMREAD_UNCHANGED), (540, 960), interpolation=cv2.INTER_AREA); a = q[:, :, 3].copy()
        B, G, Rr = (q[:, :, k].astype(int) for k in range(3))   # bright pink packet on the seminar table is not the speaker
        pink = cv2.dilate(((Rr > 190) & (Rr - G > 40) & (B > 120)).astype(np.uint8), el(17)); pink[:620] = 0; a[pink > 0] = 0
        b = cv2.morphologyEx((a > 150).astype(np.uint8), cv2.MORPH_OPEN, el(13))
        n, lab, st, _ = cv2.connectedComponentsWithStats(b)
        b = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8) if n > 1 else b
        b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, el(15)); M.append(b.astype(np.float32))
    num = [int(os.path.basename(p)[:-5]) for p in F]
    for i, p in enumerate(F):
        nb = [M[j] for j in (i - 1, i, i, i + 1) if 0 <= j < len(F) and abs(num[j] - num[i]) <= 1]
        s = cv2.GaussianBlur(sum(nb) / len(nb), (0, 0), 3)
        s = np.clip((cv2.resize(s, (1080, 1920), interpolation=cv2.INTER_CUBIC) - .42) / .2, 0, 1)
        im = cv2.imread(p, cv2.IMREAD_UNCHANGED); im[:, :, 3] = (s * 255).astype(np.uint8)
        cv2.imwrite(p, im, [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(v, len(F), 'cut-outs cleaned')
