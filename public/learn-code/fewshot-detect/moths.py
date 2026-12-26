"""The moth sheet: made-up pictures in which every moth's kind, box and outline are known exactly.

NumPy only, one thread. A world = 16 kinds of moth drawn from one seed. A sheet = 48 x 48 numbers,
0 for white sheet, up to about 1 for dark. Boxes are edge boxes [x1, y1, x2, y2] as in the
Object Detection lesson: width is x2 - x1.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1"); os.environ.setdefault("OPENBLAS_NUM_THREADS", "1"); os.environ.setdefault("MKL_NUM_THREADS", "1")
import numpy as np

T = 11          # side of a kind's pattern
IMG = 48        # side of a sheet
OUT = 10        # every window is resampled to OUT x OUT
SIZES = (8, 10, 12, 14, 16); STRIDE = 2
NC = 16; N_NEW = 4

# ---------------------------------------------------------------- kinds
def make_kind(rng):
    """One kind: outline (0/1) and darkness pattern, both mirror-symmetric, with a dark body line."""
    y = np.arange(T) / (T - 1.0)
    p = rng.uniform(0.25, 0.55); a = rng.uniform(0.8, 2.0); b = rng.uniform(0.3, 0.9)
    env = np.exp(-0.5 * a * ((y - p) / 0.28) ** 2) + b * np.exp(-0.5 * ((y - 0.85) / 0.16) ** 2)
    env = env / env.max(); half = np.maximum(1.3, 5.4 * env)
    xs = np.abs(np.arange(T) - 5.0)
    sil = (xs[None, :] <= half[:, None]).astype(float)
    X = xs[None, :] / 5.0; Y = y[:, None]
    f = 0.55 * np.ones((T, T))
    for _ in range(2):                                   # two bands
        kx, ky = rng.uniform(1.5, 7.0, 2); ph = rng.uniform(0, 2 * np.pi)
        f = f + rng.uniform(0.10, 0.20) * np.cos(kx * X + ky * Y * rng.choice([-1.0, 1.0]) + ph)
    for _ in range(int(rng.integers(1, 3))):             # one or two spots
        cx, cy = rng.uniform(0.3, 0.9), rng.uniform(0.15, 0.85)
        f = f + rng.choice([-1.0, 1.0]) * 0.28 * np.exp(-((X - cx) ** 2 + (Y - cy) ** 2) / (2 * 0.13 ** 2))
    f[:, 5] += 0.15                                      # body line
    return sil, np.clip(f, 0.15, 1.0)

def smooth_field(rng, n, k=3):
    """White noise averaged over (2k+1) x (2k+1) squares, scaled to spread 1."""
    g = rng.normal(size=(n + 2 * k, n + 2 * k)); w = 2 * k + 1
    c = np.cumsum(np.vstack([np.zeros((1, g.shape[1])), g]), 0); g = (c[w:] - c[:-w]) / w
    c = np.cumsum(np.hstack([np.zeros((g.shape[0], 1)), g]), 1); g = (c[:, w:] - c[:, :-w]) / w
    return g / (g.std() + 1e-9)

def make_leaf(rng):
    """A leaf bit: a dark blob of moth size without symmetry."""
    yy, xx = np.mgrid[0:T, 0:T]
    r = np.hypot((xx - 5 - rng.uniform(-1, 1)) / rng.uniform(3.0, 5.2), (yy - 5 - rng.uniform(-1, 1)) / rng.uniform(3.0, 5.2))
    sil = ((r + 0.25 * smooth_field(rng, T, 2)) < 1.0).astype(float)
    return sil, np.clip(0.55 + 0.2 * smooth_field(rng, T, 2), 0.15, 1.0)

def bilinear(a, yy, xx):
    """Read array a at real positions; 0 outside."""
    h, w = a.shape
    y0 = np.floor(yy).astype(int); x0 = np.floor(xx).astype(int); wy = yy - y0; wx = xx - x0
    def g(yi, xi):
        m = (yi >= 0) & (yi < h) & (xi >= 0) & (xi < w)
        return np.where(m, a[np.clip(yi, 0, h - 1), np.clip(xi, 0, w - 1)], 0.0)
    return (1 - wy) * (1 - wx) * g(y0, x0) + (1 - wy) * wx * g(y0, x0 + 1) + wy * (1 - wx) * g(y0 + 1, x0) + wy * wx * g(y0 + 1, x0 + 1)

def stamp(img, tpl, cy, cx, s, th, gain, rng, noise, also=None):
    """Paste one thing of scale s, turned by th (and onto the twin picture `also`, if given).
    Returns (box, mask) or None if it leaves the sheet."""
    sil, f = tpl
    R = int(np.ceil(0.5 * T * s * 1.5)) + 1
    y0, y1, x0, x1 = int(cy) - R, int(cy) + R + 1, int(cx) - R, int(cx) + R + 1
    if y0 < 0 or x0 < 0 or y1 > IMG or x1 > IMG: return None
    vv, uu = np.mgrid[y0:y1, x0:x1]
    du = uu + 0.5 - cx; dv = vv + 0.5 - cy; c, sn = np.cos(th), np.sin(th)
    tx = (c * du + sn * dv) / s + T / 2.0 - 0.5; ty = (-sn * du + c * dv) / s + T / 2.0 - 0.5
    al = bilinear(sil, ty, tx)
    val = bilinear(f, ty, tx) * gain + noise * smooth_field(rng, al.shape[0], 1)
    m = al > 0.5
    if not m.any(): return None
    for im in (img, also):
        if im is not None: im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - al) + al * np.clip(val, 0.05, 1.2)
    ys, xs = np.nonzero(m)
    full = np.zeros((IMG, IMG), bool); full[y0:y1, x0:x1] = m
    return (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1), full

class Sheet:
    """img; boxes (n,4); kinds (n,); masks (list of bool arrays); named (n,) bool: does this moth carry a name?"""
    def __init__(self, img, boxes, kinds, masks, occ):
        self.img = img.astype(np.float32); self.boxes = np.array(boxes, float).reshape(-1, 4); self.kinds = np.array(kinds, int)
        self.masks = masks; self.named = np.ones(len(kinds), bool); self.occ = occ

def _place(rng, occ, lo, hi, pad, tries):
    for _ in range(tries):
        s = rng.uniform(lo, hi); rad = 0.5 * T * s * pad[0] + pad[1]
        cy, cx = rng.uniform(rad + pad[2], IMG - rad - pad[2], 2)
        y0, y1, x0, x1 = int(cy - rad), int(cy + rad) + 1, int(cx - rad), int(cx + rad) + 1
        if y0 >= 0 and x0 >= 0 and y1 <= IMG and x1 <= IMG and not occ[y0:y1, x0:x1].any(): return s, cy, cx, (y0, y1, x0, x1)
    return None

def add_moths(rng, parts, kinds_of_world, which, twin=None):
    """Paste moths of the listed kinds; they never touch what is already on the sheet."""
    img, boxes, kinds, masks, occ = parts
    for c in which:
        pl = _place(rng, occ, 0.72, 1.3, (1.12, 1.0, 0.0), 200)
        if pl is None: continue
        s, cy, cx, (y0, y1, x0, x1) = pl
        r = stamp(img, kinds_of_world[c], cy, cx, s, rng.uniform(-0.18, 0.18), rng.uniform(0.8, 1.2), rng, 0.06, twin)
        if r is None: continue
        boxes.append(r[0]); kinds.append(int(c)); masks.append(r[1]); occ[y0:y1, x0:x1] = True

def make_sheet(rng, kinds_of_world, which, extra=()):
    """A sheet with twigs, moths of the kinds in `which`, then `extra` moths, then leaf bits.
    If `extra` is given, two sheets come back: the one with the extra moths, and its twin without them.
    The twin is the same picture everywhere else: the extra moths' places are simply empty."""
    img = 0.10 + 0.05 * smooth_field(rng, IMG, 6) + 0.03 * rng.normal(size=(IMG, IMG))
    occ = np.zeros((IMG, IMG), bool); boxes, kinds, masks = [], [], []
    for _ in range(int(rng.integers(1, 5))):             # twigs
        cy, cx = rng.uniform(4, IMG - 4, 2); L = rng.uniform(5, 14); th = rng.uniform(0, np.pi); t = np.linspace(-L / 2, L / 2, 40)
        yy = np.clip(np.round(cy + t * np.sin(th)).astype(int), 0, IMG - 1); xx = np.clip(np.round(cx + t * np.cos(th)).astype(int), 0, IMG - 1)
        img[yy, xx] = rng.uniform(0.45, 0.9)
    twin = img.copy() if len(extra) else None
    add_moths(rng, (img, boxes, kinds, masks, occ), kinds_of_world, which, twin)
    n_first = len(kinds)
    if len(extra): add_moths(rng, (img, boxes, kinds, masks, occ), kinds_of_world, extra)
    for _ in range(int(rng.integers(2, 6))):             # leaf bits
        pl = _place(rng, occ, 0.6, 1.3, (1.1, -1.0, 2.0), 30)
        if pl is None: continue
        s, cy, cx, (y0, y1, x0, x1) = pl
        if stamp(img, make_leaf(rng), cy, cx, s, rng.uniform(0, 2 * np.pi), rng.uniform(0.75, 1.25), rng, 0.10, twin) is not None: occ[y0:y1, x0:x1] = True
    sh = Sheet(img, boxes, kinds, masks, occ)
    if not len(extra): return sh
    sh.named[n_first:] = False
    return sh, Sheet(twin, boxes[:n_first], kinds[:n_first], masks[:n_first], occ)

# ---------------------------------------------------------------- windows
def window_grid():
    return np.array([(x, y, x + sz, y + sz) for sz in SIZES for y in range(0, IMG - sz + 1, STRIDE) for x in range(0, IMG - sz + 1, STRIDE)], float)
WIN = window_grid()                                      # 1,815 square windows

def _gather(boxes):
    t = (np.arange(OUT) + 0.5) / OUT
    yy = np.clip(boxes[:, 1][:, None] + t[None, :] * (boxes[:, 3] - boxes[:, 1])[:, None] - 0.5, 0, IMG - 1)
    xx = np.clip(boxes[:, 0][:, None] + t[None, :] * (boxes[:, 2] - boxes[:, 0])[:, None] - 0.5, 0, IMG - 1)
    y0 = np.minimum(np.floor(yy).astype(int), IMG - 2); x0 = np.minimum(np.floor(xx).astype(int), IMG - 2)
    wy = (yy - y0)[:, :, None].astype(np.float32); wx = (xx - x0)[:, None, :].astype(np.float32)
    i00 = (y0[:, :, None] * IMG + x0[:, None, :])
    return i00, wy, wx
_WIN_G = _gather(WIN)

def crops(img, boxes=None, rows=None):
    """OUT x OUT bilinear read-outs of all grid windows (or of grid windows `rows`, or of the given boxes), one row each."""
    if boxes is not None: i00, wy, wx = _gather(np.asarray(boxes, float).reshape(-1, 4))
    elif rows is not None: i00, wy, wx = _WIN_G[0][rows], _WIN_G[1][rows], _WIN_G[2][rows]
    else: i00, wy, wx = _WIN_G
    f = img.ravel()
    v = (1 - wy) * ((1 - wx) * f[i00] + wx * f[i00 + 1]) + wy * ((1 - wx) * f[i00 + IMG] + wx * f[i00 + IMG + 1])
    return v.reshape(len(i00), OUT * OUT).astype(np.float32)

def feats(c):
    """The 102 numbers of a window: its 100 read-outs standardised, then its mean and spread."""
    m = c.mean(1, keepdims=True); s = c.std(1, keepdims=True)
    return np.hstack([(c - m) / (s + 0.02), m * 4, s * 8]).astype(np.float32)

def square(boxes):
    """The smallest square around each box, same centre."""
    b = np.asarray(boxes, float).reshape(-1, 4); cx = (b[:, 0] + b[:, 2]) / 2; cy = (b[:, 1] + b[:, 3]) / 2
    h = np.maximum(b[:, 2] - b[:, 0], b[:, 3] - b[:, 1]) / 2
    return np.stack([cx - h, cy - h, cx + h, cy + h], 1)

def turned_crop(img, box, th):
    """A read-out of a box turned by th around its centre (for turned copies of a template)."""
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2; bw, bh = box[2] - box[0], box[3] - box[1]
    t = (np.arange(OUT) + 0.5) / OUT - 0.5
    du = t[None, :] * bw; dv = t[:, None] * bh; c, s = np.cos(th), np.sin(th)
    xx = cx + c * du - s * dv - 0.5; yy = cy + s * du + c * dv - 0.5
    return bilinear(img, np.clip(yy, 0, IMG - 1), np.clip(xx, 0, IMG - 1)).reshape(1, -1).astype(np.float32)

def iou(a, b):
    """Box IoU of every box in a (n,4) with every box in b (m,4)."""
    if len(a) == 0 or len(b) == 0: return np.zeros((len(a), len(b)))
    x1 = np.maximum(a[:, None, 0], b[None, :, 0]); y1 = np.maximum(a[:, None, 1], b[None, :, 1])
    x2 = np.minimum(a[:, None, 2], b[None, :, 2]); y2 = np.minimum(a[:, None, 3], b[None, :, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    aa = (a[:, 2] - a[:, 0]) * (a[:, 3] - a[:, 1]); bb = (b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1])
    return inter / (aa[:, None] + bb[None, :] - inter)

_WIN_AREA = (WIN[:, 2] - WIN[:, 0]) * (WIN[:, 3] - WIN[:, 1])
INSIDE = 0.6        # the 'mostly inside' part of the box rule (None switches it off)
def first_boxes(objectness, top=10, limit=0.3):
    """The box rule shared by every finder: take the window with the highest objectness, drop every window
    that overlaps it (box IoU >= limit) or lies mostly inside it or around it (shared area / smaller area >= INSIDE),
    repeat until `top` boxes are kept. Returns window indices, best first."""
    order = np.argsort(-objectness, kind="stable"); keep = []
    while len(order) and len(keep) < top:
        i = order[0]; keep.append(int(i)); r = order[1:]
        if not len(r): break
        o = iou(WIN[i:i + 1], WIN[r])[0]; inter = o * (_WIN_AREA[i] + _WIN_AREA[r]) / (1 + o)
        order = r[(o < limit) & ((INSIDE is None) | (inter / np.minimum(_WIN_AREA[i], _WIN_AREA[r]) < (INSIDE or 1)))]
    return np.array(keep, int)

# ---------------------------------------------------------------- a world
def make_world(seed, n_past=500, n_exam=200):
    """Kinds, the split into 12 old and 4 new kinds, past sheets (clean, and the same sheets with 1 or 2
    unboxed moths of new kinds on them), and exam sheets (half of the moths are of new kinds)."""
    rng = np.random.default_rng(seed)
    kinds = [make_kind(rng) for _ in range(NC)]
    perm = rng.permutation(NC); new = np.sort(perm[:N_NEW]); old = np.sort(perm[N_NEW:])
    r1 = np.random.default_rng(seed * 1000 + 1); past_clean, past_overlap = [], []
    for _ in range(n_past):
        which = old[r1.integers(len(old), size=int(r1.integers(2, 5)))]
        extra = new[r1.integers(len(new), size=int(r1.integers(1, 3)))]
        b, a = make_sheet(r1, kinds, which, extra)       # b: new kinds on it, unboxed; a: its twin without them
        past_clean.append(a); past_overlap.append(b)
    r2 = np.random.default_rng(seed * 1000 + 2); tickets = np.concatenate([old, new, new, new])
    exam = [make_sheet(r2, kinds, tickets[r2.integers(len(tickets), size=int(r2.integers(2, 6)))]) for _ in range(n_exam)]
    return dict(seed=seed, kinds=kinds, new=new, old=old, past={"clean": past_clean, "overlap": past_overlap}, exam=exam)

def five_examples(world, draw, K=5):
    """Sheets are drawn until every kind has K named moths. On these sheets the other moths are marked
    'a moth, unnamed' (named = False) and are never used as background."""
    rng = np.random.default_rng(world["seed"] * 1000 + 100 + draw); cnt = np.zeros(NC, int); out = []
    while cnt.min() < K:
        sh = make_sheet(rng, world["kinds"], rng.integers(NC, size=int(rng.integers(2, 6))))
        for j, c in enumerate(sh.kinds):
            sh.named[j] = cnt[c] < K
            if sh.named[j]: cnt[c] += 1
        if sh.named.any(): out.append(sh)
    return out
