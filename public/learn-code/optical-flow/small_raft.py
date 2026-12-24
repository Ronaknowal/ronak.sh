"""A small network built on RAFT's idea, trained here from nothing.

Compare every place in picture 1 with every place in picture 2 once.
Then start from zero flow and correct it again and again with one shared update.

  python small_raft.py                 load the saved weights and test them
  python small_raft.py --short         a 5-step training run, to check that it starts
  python small_raft.py --train 0       train seed 0 for 3,000 steps (resumes from its checkpoint)

This is not the published RAFT: it is about 13 times smaller, works at 1/4 size
instead of 1/8, and has only seen textured shapes sliding over textures.
"""
import argparse, json, time
from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from skimage import data

HERE = Path(__file__).parent
SIZE, CELL, STEPS, BATCH = 64, 4, 3000, 8
TRAIN_UPDATES, TEST_UPDATES = 6, 16
TRAIN_PHOTOS = ("gravel", "grass", "brick", "coffee")
TEST_PHOTOS = ("chelsea", "coins", "hubble_deep_field")   # whole photographs, never trained on


# ---------------------------------------------------------------- pictures with known flow
def load_photos(names):
    grey = lambda a: cv2.cvtColor(a, cv2.COLOR_RGB2GRAY) if a.ndim == 3 else a
    return [torch.tensor(grey(getattr(data, n)())).float() / 255 for n in names]


def make_pairs(n, photos, rng, used=None):
    """One textured shape sliding over another texture. Drawn at double size, then
    blocks of 2 x 2 are averaged, so every motion is a multiple of half a pixel.
    A list given as `used` receives the photographs in order: ground, shape, ground, shape ..."""
    big, margin = 2 * SIZE, 26
    yy, xx = np.mgrid[:big, :big]
    halve = lambda a: F.avg_pool2d(a[None, None].float(), 2)[0, 0]
    first, second, flow, seen = [], [], [], []
    for _ in range(n):
        move_back = rng.integers(-12, 13, 2)          # at most 6 px each way
        move_shape = rng.integers(-24, 25, 2)         # at most 12 px each way

        def texture(shift):
            which = rng.integers(len(photos))
            photo = photos[which]
            if used is not None:
                used.append(int(which))
            h, w = photo.shape
            x, y = rng.integers(margin, w - big - margin), rng.integers(margin, h - big - margin)
            gain, offset = rng.uniform(0.6, 1.2), rng.uniform(-0.15, 0.15)
            cut = lambda dx, dy: photo[y - dy:y - dy + big, x - dx:x - dx + big] * gain + offset
            return cut(0, 0), cut(*shift)

        b1, b2 = texture(move_back)
        s1, s2 = texture(move_shape)
        cx, cy = rng.integers(35, 93, 2)
        angle, (p, q), box = rng.uniform(0, np.pi), rng.uniform(16, 40, 2), rng.random() < 0.5

        def shape(shift):
            x, y = xx - cx - shift[0], yy - cy - shift[1]
            a = (x * np.cos(angle) + y * np.sin(angle)) / p
            b = (y * np.cos(angle) - x * np.sin(angle)) / q
            return torch.tensor(np.maximum(abs(a), abs(b)) < 1 if box else a * a + b * b < 1)

        m1, m2 = shape((0, 0)), shape(move_shape)
        first.append(halve(torch.where(m1, s1, b1)))
        second.append(halve(torch.where(m2, s2, b2)))
        on_shape = halve(m1) >= 0.5
        vec = lambda v: torch.tensor(v / 2).float()[:, None, None]
        d = torch.where(on_shape[None], vec(move_shape), vec(move_back))
        v, u = torch.meshgrid(torch.arange(SIZE), torch.arange(SIZE), indexing="ij")
        u2, v2 = u + d[0], v + d[1]
        inside = (u2 >= 0) & (u2 <= SIZE - 1) & (v2 >= 0) & (v2 <= SIZE - 1)
        cover = halve(m2)[v2.round().long().clamp(0, SIZE - 1), u2.round().long().clamp(0, SIZE - 1)]
        flow.append(d)
        seen.append(inside & (on_shape | (cover < 0.5)))
    noisy = lambda a: torch.stack(a)[:, None] + 0.01 * torch.tensor(rng.normal(size=(n, 1, SIZE, SIZE))).float()
    return noisy(first) * 2 - 1, noisy(second) * 2 - 1, torch.stack(flow), torch.stack(seen)


# ---------------------------------------------------------------- the network
def read(maps, u, v, padding="zeros"):
    """Read maps [n, c, H, W] between samples, at index coordinates u, v [n, h, w]."""
    H, W = maps.shape[-2:]
    grid = torch.stack([(2 * u + 1) / W - 1, (2 * v + 1) / H - 1], -1)
    return F.grid_sample(maps, grid, padding_mode=padding, align_corners=False)


class Encoder(nn.Module):
    """Two steps of stride 2. Cell c is centred on pixel 4c."""
    def __init__(self, out, width=32, norm=True):
        super().__init__()
        layers, inside = [], 1
        for c, kernel, stride in ((width, 5, 2), (width, 3, 1), (2 * width, 3, 2), (2 * width, 3, 1)):
            layers += [nn.Conv2d(inside, c, kernel, stride, kernel // 2)]
            layers += [nn.InstanceNorm2d(c)] if norm else []
            layers += [nn.ReLU()]
            inside = c
        self.net = nn.Sequential(*layers, nn.Conv2d(inside, out, 1))

    def forward(self, x):
        return self.net(x)


class SmallRAFT(nn.Module):
    def __init__(self, features=64, state=48, levels=3, radius=3):
        super().__init__()
        self.levels, self.radius = levels, radius
        self.features = Encoder(features)
        self.context = Encoder(2 * state, norm=False)
        self.from_similarity = nn.Sequential(nn.Conv2d(levels * (2 * radius + 1) ** 2, 64, 1), nn.ReLU())
        self.from_flow = nn.Sequential(nn.Conv2d(2, 16, 3, 1, 1), nn.ReLU())
        joined = state + 64 + 16 + 2 + state
        self.keep, self.reset, self.propose = (nn.Conv2d(joined, state, 3, 1, 1) for _ in range(3))
        self.change = nn.Sequential(nn.Conv2d(state, 64, 3, 1, 1), nn.ReLU(), nn.Conv2d(64, 2, 3, 1, 1))

    def volume(self, I1, I2):
        """C[v, u, v', u'] for every pair of cells, then smaller copies over (v', u') only."""
        F1, F2 = self.features(I1), self.features(I2)
        n, c, H, W = F1.shape
        C = torch.einsum("ncij,nckl->nijkl", F1, F2) / c ** 0.5
        sizes = [C.reshape(n * H * W, 1, H, W)]
        for _ in range(self.levels - 1):
            sizes.append(F.avg_pool2d(sizes[-1], 2))
        return sizes

    def lookup(self, sizes, u, v):
        """Read a 7 x 7 square around (u, v) in every copy."""
        n, H, W = u.shape
        step = torch.arange(-self.radius, self.radius + 1, device=u.device).float()
        dv, du = torch.meshgrid(step, step, indexing="ij")
        out = []
        for level, C in enumerate(sizes):
            q = 2 ** level                              # averaged blocks: place u is at (u + 0.5) / q - 0.5
            cu = (u.reshape(-1, 1, 1) + 0.5) / q - 0.5 + du
            cv = (v.reshape(-1, 1, 1) + 0.5) / q - 0.5 + dv
            out.append(read(C, cu, cv).reshape(n, H, W, -1))
        return torch.cat(out, -1).permute(0, 3, 1, 2)

    def enlarge(self, D):
        """From cells to pixels: cell c sits on pixel 4c, and vectors become 4 times as long."""
        n, _, H, W = D.shape
        v, u = torch.meshgrid(torch.arange(H * CELL, device=D.device) / CELL,
                              torch.arange(W * CELL, device=D.device) / CELL, indexing="ij")
        return CELL * read(D, u.expand(n, -1, -1), v.expand(n, -1, -1), "border")

    def forward(self, I1, I2, updates):
        sizes = self.volume(I1, I2)                     # computed once
        state, context = self.context(I1).chunk(2, 1)
        state, context = state.tanh(), context.relu()
        n, _, H, W = state.shape
        v, u = torch.meshgrid(torch.arange(H, device=I1.device).float(),
                              torch.arange(W, device=I1.device).float(), indexing="ij")
        D = torch.zeros(n, 2, H, W, device=I1.device)   # start: nothing moved
        answers = []
        for _ in range(updates):                        # the same weights every time
            D = D.detach()                              # learn from this correction only
            seen = self.from_similarity(self.lookup(sizes, u + D[:, 0], v + D[:, 1]))
            x = torch.cat([seen, self.from_flow(D), D, context], 1)
            both = torch.cat([state, x], 1)
            z, r = self.keep(both).sigmoid(), self.reset(both).sigmoid()
            new = self.propose(torch.cat([r * state, x], 1)).tanh()
            state = (1 - z) * state + z * new           # a GRU whose layers are convolutions
            D = D + self.change(state)
            answers.append(self.enlarge(D))
        return answers


# ---------------------------------------------------------------- training and testing
def train(seed, steps, stop, device, folder):
    torch.manual_seed(seed)
    net = SmallRAFT().to(device)
    rng = np.random.default_rng(seed)
    photos = load_photos(TRAIN_PHOTOS)
    opt = torch.optim.AdamW(net.parameters(), 1e-3, weight_decay=1e-5)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, 1e-3, steps + 1, pct_start=0.1)
    file, start = folder / f"small_raft_seed{seed}.ckpt", 0
    if file.exists():
        c = torch.load(file, map_location=device, weights_only=False)
        net.load_state_dict(c["net"]); opt.load_state_dict(c["opt"]); plan.load_state_dict(c["plan"])
        rng.bit_generator.state, start = c["rng"], c["step"]

    def save(step):
        torch.save(dict(net=net.state_dict(), opt=opt.state_dict(), plan=plan.state_dict(),
                        rng=rng.bit_generator.state, step=step), file)

    begin = time.time()
    for step in range(start, min(steps, start + stop)):
        I1, I2, D, _ = (a.to(device) for a in make_pairs(BATCH, photos, rng))
        answers = net(I1, I2, TRAIN_UPDATES)
        loss = sum(0.8 ** (TRAIN_UPDATES - 1 - k) * (a - D).abs().mean() for k, a in enumerate(answers))
        opt.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        opt.step(); plan.step()
        if (step + 1) % 500 == 0 or steps < 10:
            print(f"seed {seed} step {step + 1} loss {loss.item():.2f} seconds {time.time() - begin:.0f}", flush=True)
            if steps == STEPS:
                save(step + 1)
    if steps == STEPS:
        save(min(steps, start + stop))
        if start + stop >= steps:
            np.savez_compressed(folder / f"small_raft_seed{seed}.npz",
                                **{k: v.cpu().numpy().astype(np.float16) for k, v in net.state_dict().items()})
    return net


def load(seed, folder=HERE):
    net = SmallRAFT()
    saved = np.load(folder / f"small_raft_seed{seed}.npz")
    net.load_state_dict({k: torch.tensor(saved[k]).float() for k in saved.files})
    return net.eval()


def as_bytes(I):
    """What a picture file would hold: whole numbers from 0 to 255. Every method is tested on these."""
    return ((I + 1) * 127.5).clamp(0, 255).round()


def errors(answers, D):
    return torch.stack([(a - D).norm(dim=1) for a in answers])


def test(device):
    """300 pairs made from photographs that no network was trained on. Visible pixels unless stated."""
    from tune_dis import tuned_dis
    chosen = json.loads((HERE / "dis-settings.json").read_text())["chosen"]   # chosen on training photographs
    print("weights:", sum(p.numel() for p in SmallRAFT().parameters()))
    used = []
    I1, I2, D, seen = make_pairs(300, load_photos(TEST_PHOTOS), np.random.default_rng(99), used)
    used = np.array(used).reshape(-1, 2)                # photographs of the ground and of the shape
    I1, I2 = as_bytes(I1), as_bytes(I2)                 # the same whole numbers for every method
    grey = lambda a: a[:, 0].numpy()
    scaled = lambda a: (a / 127.5 - 1).to(device)
    per_pair = lambda e: np.array([e[i][seen[i]].mean().item() for i in range(len(e))])
    row = lambda name, e: print(f"{name:34s}{e[seen].mean():7.2f}{e[seen].median():9.2f}{e[~seen].mean():19.2f}")
    score = lambda e: dict(mean=round(e[seen].mean().item(), 3), median=round(e[seen].median().item(), 3))

    zero = D.norm(dim=1)
    one = torch.empty_like(zero)                        # the single vector, taken from the exact flow, that fits a pair best
    for i in range(len(D)):
        tries = [(D[i] - v[:, None, None]).norm(dim=0) for v in torch.unique(D[i].reshape(2, -1), dim=1).T]
        one[i] = min(tries, key=lambda e: e[seen[i]].mean())
    library = np.stack([tuned_dis(a, b, **chosen) for a, b in zip(grey(I1), grey(I2))])
    library = (torch.tensor(library).float().permute(0, 3, 1, 2) - D).norm(dim=1)
    print(f"{'error in pixels':34s}{'mean':>7s}{'median':>9s}{'mean, not visible':>19s}")
    row("nothing moves", zero)
    row("best single vector (uses truth)", one)
    row("DIS (OpenCV), tuned", library)
    out = dict(zero=score(zero), one=score(one), dis=score(library), dis_setting=chosen, seeds=[],
                    photographs=[[TEST_PHOTOS[i] for i in pair] for pair in used],
                    per_pair={"nothing moves": per_pair(zero).round(3).tolist(), "DIS": per_pair(library).round(3).tolist()})
    near = seen & (library < 0.5)                       # visible pixels on which DIS is within half a pixel
    far = seen & ~near
    totals = lambda e: [[round(e[i][m[i]].sum().item(), 2) for i in range(len(e))] for m in (near, far)]
    out["where_dis"] = dict(near=near.sum((1, 2)).tolist(), far=far.sum((1, 2)).tolist(), total_error={"DIS": totals(library)})
    for seed in range(3):
        net = load(seed).to(device)
        with torch.no_grad():
            parts = [errors(net(scaled(I1[i:i + 50]), scaled(I2[i:i + 50]), TEST_UPDATES), D[i:i + 50].to(device)).cpu()
                     for i in range(0, len(D), 50)]
        e = torch.cat(parts, 1)
        out["seeds"].append(dict(mean=[score(x)["mean"] for x in e], median=[score(x)["median"] for x in e]))
        for k in (1, 2, 3, 6, 12, 16):
            row(f"network {seed}, {k:2d} updates", e[k - 1])
        out["per_pair"][f"network {seed}"] = per_pair(e[11]).round(3).tolist()
        out["where_dis"]["total_error"][f"network {seed}"] = totals(e[11])
    print("--- mean of the pair means, 12 updates, by photograph")
    sky = (used == TEST_PHOTOS.index("hubble_deep_field")).any(1)
    ours, base = np.array([out["per_pair"][f"network {s}"] for s in range(3)]), np.array(out["per_pair"]["DIS"])
    for name, on in (("all pairs", sky | True), ("with the Hubble picture", sky), ("cat and coins only", ~sky)):
        print(f"{name:24s}{on.sum():4d} pairs: DIS {base[on].mean():.2f}; networks "
              + ", ".join(f"{o[on].mean():.2f} (lower on {(o[on] < base[on]).mean():.0%})" for o in ours))
    print(f"share of the whole gap that the Hubble pairs hold: " + ", ".join(f"{(base - o)[sky].sum() / (base - o).sum():.0%}" for o in ours))
    json.dump(out, open(HERE / "small-raft-results.json", "w"), separators=(",", ":"))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--train", type=int)
    ap.add_argument("--short", action="store_true")
    ap.add_argument("--steps-now", type=int, default=STEPS)
    ap.add_argument("--folder", type=Path, default=HERE)
    args = ap.parse_args()
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    torch.set_num_threads(4)
    print("device:", device)
    if args.short:
        train(0, 5, 5, device, args.folder)
        raise SystemExit
    if args.train is not None:
        train(args.train, STEPS, args.steps_now, device, args.folder)
        raise SystemExit
    test(device)
