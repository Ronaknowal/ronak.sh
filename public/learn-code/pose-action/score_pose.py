"""Read the test pictures once. Usage: score_pose.py MAP_RATE POINT_RATE STEPS"""
import json
import sys

import cv2
import numpy as np
import torch

import figures
from oks import half_box, oks
from train_pose import OUT, PoseNet, average, centres, fitted_peak, highest, predict, weights, CELL, GRID

HERE = OUT.parent
KINDS = [("head", 0, 0), ("shoulder", 1, 2), ("elbow", 3, 4), ("wrist", 5, 6), ("hip", 7, 8), ("knee", 9, 10), ("ankle", 11, 12)]
SHOWN = [0, 1, 2, 3, 4, 5, 13]  # bodies in the lab: the first six, and the first whose fainter bump is at least .9 as high as the other


def load(kind, rate, seed, steps):
    net = PoseNet()
    net.load_state_dict(torch.load(OUT / f"{kind}-{rate:g}-{seed}-{steps}.pt", weights_only=True))
    return net


def four_readings(h):
    row, col = highest(h)
    n, j = torch.meshgrid(torch.arange(len(h)), torch.arange(h.shape[1]), indexing="ij")
    r, c = row.clamp(1, GRID - 2), col.clamp(1, GRID - 2)
    side = lambda a, b: .25 * torch.sign(a - b)
    top = torch.stack([col, row], -1) + .5
    step = torch.stack([c + side(h[n, j, r, c + 1], h[n, j, r, c - 1]), r + side(h[n, j, r + 1, c], h[n, j, r - 1, c])], -1) + .5
    share = h.clamp_min(0)
    return {"highest cell": (top * CELL).numpy(), "quarter step": (step * CELL).numpy(), "fitted peak": fitted_peak(h).numpy(),
            "weighted average": average(share / share.sum((2, 3), keepdim=True)).numpy()}


def percent(k, n):
    return f"{k} of {n} ({100 * k / n:.1f}%)" if n else "0 of 0"


def main(map_rate, point_rate, steps):
    torch.set_num_threads(4)
    img, joints, flags, front, covered = figures.pictures(103, 2000)
    t_img, body = figures.triples(104, 1000)
    mean_body = figures.pictures(101, 20000)[1].mean(0)
    clear, hidden = ~covered[:, None] & (flags == 2), ~covered[:, None] & (flags == 1)
    print(f"test: {len(img)} pictures, head covered in {covered.sum()}; and 1000 bodies drawn three times\n")
    answers, keep, lab = {}, {}, {}
    runs = [("map", map_rate, 0), ("map", map_rate, 1), ("point", point_rate, 0), ("point", point_rate, 1)]

    def table(name, p):
        e = np.linalg.norm(p - joints, axis=-1)
        med = lambda mask, a, b: np.median(np.r_[e[:, a][mask[:, a]], e[:, b][mask[:, b]]])
        print(f"{name}\n  median error in pixels" + "".join(f"{k:>10s}" for k, _, _ in KINDS))
        print("  head and joint visible" + "".join(f"{med(clear, a, b):10.1f}" for _, a, b in KINDS))
        print("  joint under a block   " + " " * 10 + "".join(f"{med(hidden, a, b):10.1f}" for _, a, b in KINDS[1:]))
        print("  head covered          " + "".join(f"{med(np.repeat(covered[:, None], 13, 1), a, b):10.1f}" for _, a, b in KINDS))
        s = np.array([oks(p[i], joints[i], flags[i], half_box(joints[i])) for i in range(len(p))])
        no_head = np.array([oks(p[i], joints[i], np.r_[0, flags[i][1:]], half_box(joints[i])) for i in range(len(p))])
        print(f"  mean OKS: head visible {s[~covered].mean():.3f}, head covered {s[covered].mean():.3f}"
              f" | without the head joint {no_head[~covered].mean():.3f}, {no_head[covered].mean():.3f}\n", flush=True)

    table("average training skeleton", np.broadcast_to(mean_body, joints.shape))
    for kind, rate, seed in runs:
        net, name = load(kind, rate, seed, steps), f"{kind} loss, seed {seed}"
        h, t = predict(net, img), predict(net, t_img.reshape(-1, 96, 96))
        if kind == "map":
            got, tri = four_readings(h), four_readings(t)
            if seed == 0:
                print("map loss, seed 0, one map read four ways (median, mean error of all joints, head and joint visible; mean, head covered)")
                for k, p in got.items():
                    e = np.linalg.norm(p - joints, axis=-1)
                    print(f"  {k:18s}{np.median(e[clear]):6.2f}{e[clear].mean():6.2f}{e[covered].mean():8.2f}")
                print()
                lab["map readings"] = {k: v.reshape(1000, 3, 13, 2)[SHOWN][:, :, 5].round(2).tolist() for k, v in tri.items()}
                lab["map"] = t.reshape(1000, 3, 13, 24, 24)[SHOWN][:, :, 5].mul(100).round().int().tolist()
            p, q = got["fitted peak"], tri["fitted peak"]
        else:
            p, q = average(weights(h)).numpy(), average(weights(t)).numpy()
            if seed == 0:
                lab["point readings"] = q.reshape(1000, 3, 13, 2)[SHOWN][:, :, 5].round(2).tolist()
                lab["point"] = weights(t).reshape(1000, 3, 13, 24, 24)[SHOWN][:, :, 5].mul(10000).round().int().tolist()
        table(name, p)
        keep[name] = (q.reshape(1000, 3, 13, 2), t.reshape(1000, 3, 13, 24, 24))
        answers[f"{kind}{seed}_test"], answers[f"{kind}{seed}_triples"] = (100 * p).round().astype(np.int16), (100 * q).round().astype(np.int16)

    print("THE COVERED HEAD: the model's answers for 'left wrist': a facing us, b from behind, c with the head covered")
    rng, own = np.random.default_rng(5), body[:, 5]
    grid = np.stack(np.meshgrid(centres, centres), -1)
    at = lambda x: np.linalg.norm(grid - x, axis=-1) <= 8
    for name, (q, t) in keep.items():
        a, b, c = q[:, 0, 5], q[:, 1, 5], q[:, 2, 5]
        good = (np.linalg.norm(a - body[:, 5], axis=1) <= 8) & (np.linalg.norm(b - body[:, 6], axis=1) <= 8)
        d = b[good] - a[good]
        t_ = ((c[good] - a[good]) * d).sum(1) / (d ** 2).sum(1)
        off = np.linalg.norm(c[good] - a[good] - t_[:, None] * d, axis=1)
        n = good.sum()
        print(f"{name}\n  a and b both within 8 pixels of the correct wrists: {percent(n, 1000)}" + ("" if n >= 900 else "  -> not accurate enough to tell"))
        for label, m in (("near a, below .25", t_ < .25), ("between, .25 to .75", (t_ >= .25) & (t_ <= .75)), ("near b, above .75", t_ > .75)):
            low, high = np.percentile(m[rng.integers(0, n, (4000, n))].mean(1) * 100, [2.5, 97.5])
            print(f"  c is {label:20s} {percent(m.sum(), n)}, 95% interval {low:.1f} to {high:.1f}")
        cost = [((p - x) ** 2).sum(1).mean() for p in (c, (own + body[:, 6]) / 2) for x in (own, body[:, 6])]
        print(f"  all 1000 bodies: mean squared cost of c against the two possible places {np.mean(cost[:2]):.0f}; of their midpoint {np.mean(cost[2:]):.0f}")
        print(f"  c lies {np.median(off):.1f} pixels beside the line from a to b (median)")
        if name.startswith("point"):
            share = weights(t[:, 2])[:, 5].numpy()
            near = np.stack([[(s * at(x)).sum() for s, x in zip(share, p)] for p in (a, b, (a + b) / 2)], 1)
            answers[name.replace(" loss, seed ", "") + "_near"] = near.astype(np.float16)
            print("  its inner map: median share of the weight within 8 pixels of a, of b, of the midpoint")
            for label, m in (("c below .25", t_ < .25), ("c .25 to .75", (t_ >= .25) & (t_ <= .75)), ("c above .75", t_ > .75)):
                print(f"    {label:13s}{m.sum():4d} bodies" + "".join(f"{v:7.2f}" for v in np.median(near[good][m], 0)))
            print(f"    at least a tenth of the weight at a and at b: {percent((near[good][:, :2].min(1) >= .1).sum(), n)}")
        else:
            h = t[:, 2, 5].numpy()
            tops = np.stack([[m[at(x)].max() for m, x in zip(h, p)] for p in (own, body[:, 6])], 1)
            faint = tops.min(1) / tops.max(1)
            answers[name.replace(" loss, seed ", "") + "_faint"] = faint.astype(np.float16)
            print(f"  all bodies, head covered: fainter wrist as a share of the brighter one, by the highest value within 8 pixels: median {np.median(faint):.2f}")
            print(f"    at least half as high in {percent((faint >= .5).sum(), 1000)}, at least .9 in {percent((faint >= .9).sum(), 1000)}; the first .9: number {np.flatnonzero(faint >= .9)[0] + 1}")
            for label, k in (("facing us", 0), ("head covered", 2)):
                left = q[:, k][:, [1, 3, 5, 7, 9, 11]]
                own_, other = body[:, [1, 3, 5, 7, 9, 11]], body[:, [2, 4, 6, 8, 10, 12]]
                wrong = np.linalg.norm(left - own_, axis=-1) > np.linalg.norm(left - other, axis=-1)
                w = wrong.sum(1)
                print(f"  {label}: all six left joints on their own side {(w == 0).sum()}, all exchanged {(w == 6).sum()}, mixed {((w > 0) & (w < 6)).sum()}")
        answers[name.replace(" loss, seed ", "") + "_t"] = t_.astype(np.float32)
    np.savez_compressed(HERE / "pose_answers.npz", test_joints=(100 * joints).round().astype(np.int16), flags=flags, front=front, covered=covered,
                        triple_joints=(100 * body).round().astype(np.int16), **answers)
    cv2.imwrite(str(HERE / "lab-figures.png"), np.concatenate([np.concatenate(list(r), 1) for r in t_img[SHOWN]], 0))
    lab["joints"] = body[SHOWN].round(2).tolist()
    (HERE / "covered-head.json").write_text(json.dumps(lab, separators=(",", ":")))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(float(sys.argv[1]), float(sys.argv[2]), int(sys.argv[3]))
