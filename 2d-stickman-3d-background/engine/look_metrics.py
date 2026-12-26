# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
"""Per-frame look metrics at phone size (608x1080), caption band masked, and the STYLE_BIBLE 5 richness check.
usage: python -I engine/look_metrics.py out.csv img1 img2 ...
The check (judge) runs as `director.py <vdir> look` on final-quality stills.
"""
import sys, os, csv
import numpy as np
import cv2

W, H = 608, 1080
BAND = (0.63, 0.77)   # caption band (fraction of height) excluded from colour stats
# 16:9 stills are measured at the same pixel count on their side (1080x608), with the 16:9 band
W169, H169, BAND169 = 1080, 608, (0.64, 0.80)


def _fmt(im):
    """Pick the measuring size + caption band from the image's own aspect (landscape = 16:9)."""
    global W, H, BAND
    W, H, BAND = (W169, H169, BAND169) if im.shape[1] > im.shape[0] else (608, 1080, (0.63, 0.77))


def load(p):
    im = cv2.imread(p, cv2.IMREAD_COLOR)
    _fmt(im)
    if im.shape[1] != W or im.shape[0] != H:
        im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    return im


def _sky_sat(hsv):
    """Mean saturation of the sky: blue, bright-ish pixels in the top 15 % of the frame (None when < 15 % of that band
    is sky, e.g. interiors and close-ups)."""
    band = hsv[:int(0.15 * H)]
    h, s, v = band[..., 0], band[..., 1] / 255.0, band[..., 2] / 255.0
    sky = (h >= 95) & (h <= 130) & (v > 0.35)
    if sky.mean() < 0.15:
        return ''
    return round(float(s[sky].mean()), 3)


def metrics(p):
    im = load(p)
    mask = np.ones((H, W), bool)
    mask[int(BAND[0] * H):int(BAND[1] * H), :] = False
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    s = hsv[..., 1] / 255.0
    v = hsv[..., 2] / 255.0
    rgb = im[..., ::-1].astype(np.float32) / 255.0
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] / 2.55
    a = lab[..., 1] - 128
    b = lab[..., 2] - 128
    m = mask
    hist, _ = np.histogram(lum[m], bins=10, range=(0, 1))
    hist = hist / hist.sum()
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lap = np.abs(cv2.Laplacian(gray, cv2.CV_32F, ksize=3))
    edges = cv2.Canny(im, 60, 140) > 0
    half = cv2.resize(gray, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    laph = np.abs(cv2.Laplacian(half, cv2.CV_32F, ksize=3))
    mh = cv2.resize(m.astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_NEAREST) > 0
    # flat-area fraction: 16x16 tiles whose fine detail (Laplacian mean) is under 2 grey levels
    th, tw = H // 16, W // 16
    tl = lap[:th * 16, :tw * 16].reshape(th, 16, tw, 16).mean(axis=(1, 3))
    tm = m[:th * 16, :tw * 16].reshape(th, 16, tw, 16).all(axis=(1, 3))
    flat = float((tl[tm] < 2.0).mean())
    # shadows / highlights: colour of darkest and brightest 15% of pixels
    lo, hi = np.percentile(L[m], [15, 85])
    sh = m & (L <= lo)
    hl = m & (L >= hi)
    return dict(
        file=os.path.basename(p),
        sat=round(float(s[m].mean()), 3),
        vivid=round(float((s[m] > 0.55).mean()), 3),
        value=round(float(v[m].mean()), 3),
        lum=round(float(lum[m].mean()), 3),
        lum_p5=round(float(np.percentile(lum[m], 5)), 3),
        lum_p95=round(float(np.percentile(lum[m], 95)), 3),
        dark_frac=round(float((lum[m] < 0.15).mean()), 3),
        lap=round(float(lap[m].mean()), 2),
        edges=round(float(edges[m].mean()), 3),
        lap_half=round(float(laph[mh].mean()), 2),
        flat_tiles=round(flat, 3),
        sh_b=round(float(b[sh].mean()), 1),     # +warm/yellow, -blue
        sh_chroma=round(float(np.hypot(a[sh], b[sh]).mean()), 1),
        hl_b=round(float(b[hl].mean()), 1),
        sky_sat=_sky_sat(hsv),
        hist=' '.join(f'{x:.2f}' for x in hist),
    )


# STYLE_BIBLE 5 targets, checked on the MEDIAN of a set's final stills; interiors have their own rule
EXT = [('sat', '>=', 0.45, 'mean saturation'), ('vivid', '>=', 0.35, 'vivid pixels'),
       ('lum_p5', '<=', 0.15, 'darkest 5%'), ('dark_frac', '>=', 0.08, 'pixels below 0.15'),
       ('sky_sat', '>=', 0.70, 'sky saturation'), ('lap', '>=', 35.0, 'detail score')]
FLOOR_SAT = 0.25          # no single shot under this


def _warm_pool(p):
    """Share of pixels that are warm (orange-yellow hue), saturated and bright: the visible practical-light pool."""
    im = load(p)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, s, v = hsv[..., 0], hsv[..., 1] / 255.0, hsv[..., 2] / 255.0
    return float(((h >= 5) & (h <= 30) & (s > 0.35) & (v > 0.6)).mean())


def judge(rows):
    """rows: [(panel, path, interior, metrics dict)] -> report lines (PASS/FAIL per target on the medians)."""
    out = []
    def med(rs, k):
        vals = [float(r[k]) for r in rs if r.get(k) not in ('', None)]
        return float(np.median(vals)) if vals else None
    ext = [m for _, _, i, m in rows if not i]
    inn = [(p, m) for _, p, i, m in rows if i]
    if ext:
        out.append(f'DAYLIGHT EXTERIORS ({len(ext)} stills, medians):')
        for k, op, tgt, name in EXT:
            v = med(ext, k)
            if v is None:
                out.append(f'  ---- {name}: not measurable (no sky in frame)')
                continue
            ok = v >= tgt if op == '>=' else v <= tgt
            out.append(f"  {'PASS' if ok else 'FAIL'} {name}: {v:.2f} (target {op} {tgt})")
    if inn:
        out.append(f'INTERIORS ({len(inn)} stills):')
        for p, m in inn:
            wp = _warm_pool(p)
            ok = wp >= 0.02 and 0.22 <= m['lum'] <= 0.65 and m['lum_p95'] >= 0.6
            out.append(f"  {'PASS' if ok else 'FAIL'} {os.path.basename(p)}: warm pool {wp:.1%} (>= 2%), lum {m['lum']:.2f} "
                       f"(0.22-0.65), p95 {m['lum_p95']:.2f} (>= 0.6)")
    low = [(n, p, m) for n, p, _, m in rows if m['sat'] < FLOOR_SAT]
    for n, p, m in low:
        out.append(f"  FAIL panel {n} {os.path.basename(p)}: saturation {m['sat']:.2f} under the {FLOOR_SAT} floor")
    out.append('per panel: ' + '; '.join(f"{n}{'i' if i else ''} sat {m['sat']:.2f} p5 {m['lum_p5']:.2f} detail {m['lap']:.0f}"
                                         for n, _, i, m in rows))
    return out


if __name__ == '__main__':
    out = sys.argv[1]
    rows = [metrics(p) for p in sys.argv[2:]]
    with open(out, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    keys = [k for k in rows[0] if k != 'hist']
    print(' '.join(f'{k:>10}' for k in keys))
    for r in rows:
        print(' '.join(f'{str(r[k])[:22]:>10}' for k in keys))
