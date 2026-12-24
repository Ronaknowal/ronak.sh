"""Follow corners of a cup through 48 frames, past a brick post that hides them for a while."""
import argparse
import json

import cv2
import numpy as np
from skimage import data

from moving_scene import FINE, average_blocks, cup, ground, read

FRAMES, H, W, HALF = 48, 100, 200, 5
whole = lambda a: np.round(np.clip(a, 0, 255)).astype(np.uint8)


def cup_at(t):
    return np.array([40 + 10 * t, int(50 + 30 * np.sin(t / 6))])         # fine pixels


def frame(t, rng, post=True):
    stones, (grey, mask) = ground("gravel"), cup()
    fine = stones[60:60 + H * FINE, 20 + t:20 + t + W * FINE].copy()     # the ground drifts left
    x, y = cup_at(t)
    fine[y:y + 300, x:x + 255][mask] = grey[mask]
    cover = np.zeros(fine.shape)
    if post:
        fine[:, 430:530] = 0.8 * data.brick().astype(float)[60:460, 100:200]
        cover[:, 430:530] = 1
    return np.clip(average_blocks(fine) + rng.normal(0, 2, (H, W)), 0, 255), average_blocks(cover)


def clip(seed, post=True):
    rng = np.random.default_rng(seed)
    frames, covers = zip(*(frame(t, rng, post) for t in range(FRAMES)))
    x, y = cup_at(0)
    inside = np.zeros((H * FINE, W * FINE))
    inside[y:y + 300, x:x + 255] = cv2.erode(cup()[1].astype(np.uint8), np.ones((21, 21)))
    allowed = (average_blocks(inside) > 0.99).astype(np.uint8)
    start = cv2.goodFeaturesToTrack(whole(frames[0]), 60, 0.005, 3, mask=allowed)[:, 0]
    truth = np.array([start + (cup_at(t) - cup_at(0)) / FINE for t in range(FRAMES)])
    hidden = np.array([read(covers[t], *truth[t].T) >= 0.5 for t in range(FRAMES)])
    return frames, start, truth, hidden


def chain(frames, start):
    """Frame 0 to 1, 1 to 2, ...: each step starts where the last one ended."""
    track = [start.astype(np.float32)]
    for A, B in zip(frames, frames[1:]):
        track.append(cv2.calcOpticalFlowPyrLK(whole(A), whole(B), track[-1], None, winSize=(11, 11), maxLevel=2)[0])
    return np.array(track)


def match_reference(frames, start):
    """Search every frame for the 11 x 11 patch cut from frame 0. Returns places and scores."""
    first, places, scores = frames[0].astype(np.float32), [start], [np.ones(len(start))]
    patches = [cv2.getRectSubPix(first, (2 * HALF + 1,) * 2, tuple(map(float, p))) for p in start]
    for B in frames[1:]:
        wide = np.pad(B, HALF, mode="reflect").astype(np.float32)
        here, score = [], []
        for patch in patches:
            s = cv2.matchTemplate(wide, patch, cv2.TM_CCOEFF_NORMED)
            v, u = np.unravel_index(s.argmax(), s.shape)
            here.append((u, v)); score.append(s.max())
        places.append(np.array(here, float)); scores.append(np.array(score))
    return np.array(places), np.array(scores)


def turned_and_enlarged():
    """How far can the cup itself change before its old patch stops matching?"""
    photo = average_blocks(cv2.cvtColor(data.coffee(), cv2.COLOR_RGB2GRAY).astype(float)).astype(np.float32)
    inside = np.zeros((400, 600))
    inside[15:315, 165:420] = cv2.erode(cup()[1].astype(np.uint8), np.ones((21, 21)))
    allowed = (average_blocks(inside) > 0.99).astype(np.uint8)
    points = cv2.goodFeaturesToTrack(whole(photo), 60, 0.005, 3, mask=allowed)[:, 0]
    middle = tuple(map(float, points.mean(0)))
    rng = np.random.default_rng(5)
    print(f"{len(points)} corners of the cup")
    for angle, size in ((0, 1), (5, 1), (10, 1), (20, 1), (0, 1.1), (0, 1.25)):
        M = cv2.getRotationMatrix2D(middle, angle, size)
        later = cv2.warpAffine(photo, M, photo.shape[::-1], flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        later = later + rng.normal(0, 2, later.shape).astype(np.float32)
        found, _ = match_reference([photo, later], points)
        true = points @ M[:, :2].T + M[:, 2]
        print(f"turned {angle:2d} degrees, {size:4g} times as large: {(np.linalg.norm(found[1] - true, axis=1) < 2).mean():.0%} within 2 px")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--save", action="store_true")
    save = ap.parse_args().save
    print("share of visible frames in which a point is within 2 px of the truth")
    for seed in range(3):
        frames, start, truth, hidden = clip(seed)
        gone = np.logical_or.accumulate(hidden)                          # hidden now or earlier
        track = chain(frames, start)
        places, scores = match_reference(frames, start)
        visible = ~hidden
        visible[0] = False                                               # frame 0 is given
        right = lambda a, where: (np.linalg.norm(a - truth, axis=-1) < 2)[where].mean()
        print(f"noise draw {seed}: {len(start)} points, each hidden for {hidden.sum(0).min()}-{hidden.sum(0).max()} frames")
        for name, a in (("chain frame to frame", track), ("match to frame 0", places)):
            print(f"   {name:22s} before {right(a, visible & ~gone):.0%}   after {right(a, visible & gone):.0%}")
        said = scores > 0.8
        print(f"   match score over 0.8:  visible points {said[visible].mean():.0%}, hidden points {said[hidden].mean():.0%}")
        if save and seed == 0:
            from PIL import Image
            for t in (20, 47):
                Image.fromarray(whole(frames[t])).save(f"clip-{t}.png")
            i = int(np.argmin(np.linalg.norm(start - np.median(start, 0), axis=1)))
            # the space-time slice follows the cup's height, so that the cup stays in it
            rows = [frames[t][int(round(truth[t, i, 1]))] for t in range(FRAMES)]
            Image.fromarray(whole(np.array(rows))).save("slice.png")
            json.dump(dict(truth=truth[:, i].round(2).tolist(), chain=track[:, i].round(2).tolist(), match=places[:, i].round(2).tolist(),
                           hidden=[int(b) for b in hidden[:, i]]), open("tracks.json", "w"), separators=(",", ":"))
    frames, start, truth, hidden = clip(0, post=False)
    print(f"without the post, the chain ends {np.median(np.linalg.norm(chain(frames, start)[-1] - truth[-1], axis=1)):.2f} px off (median)")

    print("drift on uncovered stones, 120 frames (median error at frames 1, 30, 60, 120)")
    rng, stones = np.random.default_rng(0), data.gravel().astype(float)
    path = np.clip(np.cumsum(rng.integers(-3, 4, (121, 2)), 0), -60, 60)
    path -= path[0]
    shake = [average_blocks(stones[100 - y:420 - y, 100 - x:420 - x]) + rng.normal(0, 2, (80, 80)) for x, y in path]
    start = cv2.goodFeaturesToTrack(whole(shake[0]), 60, 0.02, 5, mask=np.pad(np.ones((40, 40), np.uint8), 20))[:, 0]
    track = chain(shake, start)
    direct = np.array([cv2.calcOpticalFlowPyrLK(whole(shake[0]), whole(B), start, a.copy(), winSize=(11, 11), maxLevel=2,
                                                flags=cv2.OPTFLOW_USE_INITIAL_FLOW)[0] for B, a in zip(shake, track)])
    for name, a in (("chain", track), ("corrected against frame 0", direct)):
        e = np.median(np.linalg.norm(a - (start + path[:, None] / FINE), axis=-1), axis=1)
        print(f"   {name:26s}" + "  ".join(f"{e[t]:.2f}" for t in (1, 30, 60, 120)))

    print("matching the old patch when the picture itself changes")
    turned_and_enlarged()
