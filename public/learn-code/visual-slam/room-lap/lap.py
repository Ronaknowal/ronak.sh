"""One lap of a made room: track it, recognise the start, repair the path, score it.

    python lap.py --lap 1               adjust the last 6 pictures while walking (about 4 minutes)
    python lap.py --lap 1 --window 0    never adjust while walking (up to 15 minutes)
Laps 1 to 5 are on the page. A final adjustment runs until a step lowers the picture error by less than one part in
100,000, or for 300 steps at most.
"""
import argparse
import copy
import json
import pathlib
import sys
import time

import cv2
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from path_errors import align, absolute_error, relative_error
from room import K, Room, walk
from track import Lost, Tracker, find_features, match

cv2.setNumThreads(4)
FAR_APART, PAIRS_CHECKED, ENOUGH = 30, 40, 100     # frames; pairs; agreeing matches


def score(name, tracker, R_true, C_true, steps='', picture_error=None):
    R, C = tracker.path()
    size, fitted = align(C, C_true, scale=True)
    size10, _, move10 = align(C[:10], C_true[:10], scale=True, transform=True)
    end = np.linalg.norm(move10(C[-1:])[0] - C_true[-1])
    row = dict(absolute=absolute_error(fitted, C_true),
               step=relative_error(R, C * size, R_true, C_true, 1), ten=relative_error(R, C * size, R_true, C_true, 10),
               end=end, path=fitted.round(4).tolist())
    print(f"{name:32s} {row['absolute'] * 1000:8.1f} {row['step'][0] * 1000:8.1f} {row['step'][1]:7.2f}"
          f" {row['ten'][0] * 1000:8.1f} {row['ten'][1]:7.2f} {end * 1000:8.1f} {steps:>8}"
          + (f' {picture_error:9.3f}' if picture_error is not None else ''))
    return row


def find_old_places(features, words=300):
    """Similar pictures by visual words: cluster descriptors, count words, compare the counts."""
    cv2.setRNGSeed(0)
    sample = np.concatenate([d[::6] for _, d in features])
    _, _, centre = cv2.kmeans(sample, words, None, (3, 12, 1e-3), 1, cv2.KMEANS_PP_CENTERS)
    counts = np.array([np.bincount((2 * d @ centre.T - (centre**2).sum(1)).argmax(1), minlength=words)
                       for _, d in features], float)
    counts *= np.log(len(counts) / np.maximum((counts > 0).sum(0), 1))      # a word seen everywhere says little
    counts /= np.linalg.norm(counts, axis=1, keepdims=True)
    alike = counts @ counts.T
    pairs = [(alike[i, j], i, j) for i in range(len(alike)) for j in range(i - FAR_APART + 1)]
    return alike, sorted(pairs, reverse=True)[:PAIRS_CHECKED]


def check(tracker, i, j):
    """Can picture i be placed on the points that picture j shows? Returns the agreeing matches."""
    a, b = match(tracker.features[j][1], tracker.features[i][1])
    known = tracker.point_of[j][a] >= 0
    a, b = a[known], b[known]
    if len(a) < 8: return a[:0], b[:0]
    cv2.setRNGSeed(0)
    _, _, _, ok = cv2.solvePnPRansac(tracker.X[tracker.point_of[j][a]], tracker.pixels(i, b), K, None,
                                     reprojectionError=2.5, iterationsCount=500, confidence=.999)
    return (a[:0], b[:0]) if ok is None else (a[ok.ravel()], b[ok.ravel()])


def join(tracker, loops):
    """Two map points that are one place get one number."""
    parent = np.arange(len(tracker.X))
    def root(p):
        while parent[p] != p: p = parent[p]
        return p
    for i, j, a, b in loops:
        for x, y in zip(a, b):
            old, seen = tracker.point_of[j][x], tracker.point_of[i][y]
            if seen < 0: tracker.point_of[i][y] = old
            else:
                p, q = sorted((root(old), root(seen))); parent[q] = p
    number = np.array([root(p) for p in range(len(parent))])
    for owner in tracker.point_of: owner[owner >= 0] = number[owner[owner >= 0]]


def finish(tracker, features, R_true, C_true, rows):
    """Look for old places, then adjust the whole walk with and without joining what they share."""
    alike, pairs = find_old_places(features)
    apart = [np.linalg.norm(C_true[i] - C_true[j]) for _, i, j in pairs]
    found = [(i, j, *check(tracker, i, j)) for _, i, j in pairs]
    loops = [f for f in found if len(f[2]) >= ENOUGH]
    refused = [len(f[2]) for f in found if len(f[2]) < ENOUGH]
    for joined, most in ((True, 3), (True, 300), (False, 300)):
        again = copy.deepcopy(tracker)
        if joined: join(again, loops)
        trace = []
        def watch(R, t, e):
            C = -np.einsum('nji,nj->ni', R, t)
            trace.append((float(e), float(absolute_error(align(C, C_true, scale=True)[1], C_true))))
        info = again.adjust(list(range(len(R_true))), [0], most, watch)
        label = f"old place {'joined' if joined else 'not joined'}{', 3 steps' if most == 3 else ''}"
        count = f"{info['steps']}{'' if info['settled'] else '+'}"
        rows[label] = score('  ' + label, again, R_true, C_true, count, trace[-1][0]) | info | dict(trace=trace)
    print('All but "end" are aligned with scale over the whole walk; "end" is the miss of the last picture after aligning')
    print('the first ten. +: stopped before it settled. Picture error: squared pixels per observation, linear beyond 2 pixels.')
    print('most alike pairs: ' + ', '.join(f'{i} and {j} ({s:.2f}, {a:.2f} m apart)' for (s, i, j), a in zip(pairs[:3], apart))
          + f'; pairs {FAR_APART} pictures apart average {np.diag(alike, FAR_APART).mean():.2f}')
    print(f'{len(loops)} of {len(pairs)} pairs accepted with {min((len(l[2]) for l in loops), default=0)} or more agreeing matches, '
          f'at most {max((a for a, f in zip(apart, found) if len(f[2]) >= ENOUGH), default=0):.2f} m apart; '
          f'refused pairs have at most {max(refused, default=0)}')


def main():
    parser = argparse.ArgumentParser(); parser.add_argument('--lap', type=int, default=1)
    parser.add_argument('--frames', type=int, default=80)
    parser.add_argument('--save', help='also write the paths to this JSON file')
    parser.add_argument('--window', type=int, default=6, help='pictures adjusted together while walking; 0: none')
    options = parser.parse_args(); lap = options.lap
    clock = time.time()
    room = Room(lap); R_true, C_true = walk(lap, room.size, options.frames)
    noise = np.random.default_rng([lap, 2])
    shots = [room.picture(R, C, noise) for R, C in zip(R_true, C_true)]
    walked = np.linalg.norm(np.diff(C_true, axis=0), axis=1).sum()
    print(f'lap {lap}: room {room.size[0]:.2f} by {room.size[1]:.2f} m, {len(shots)} pictures, {walked:.2f} m walked')
    features = find_features([s[0] for s in shots])
    out = dict(lap=lap, window=options.window, room=room.size, boxes=room.boxes, truth=C_true.round(4).tolist(), rows={})
    print(f"{'':32s} {'absolute':>8s} {'1 frame':>16s} {'10 frames':>16s} {'end':>8s} {'steps':>8s} {'picture':>9s}")
    print(f"{'errors':32s} {'mm':>8s} {'mm':>8s} {'degrees':>7s} {'mm':>8s} {'degrees':>7s} {'mm':>8s} {'':>8s} {'error':>9s}")
    window = options.window
    name = f'last {window} pictures adjusted' if window else 'no adjustment'
    tracker = Tracker(features, window)
    try:
        found, front = tracker.run()
        out['rows']['tracked'] = score(name, tracker, R_true, C_true)
        finish(tracker, features, R_true, C_true, out['rows'])
        print(f'started from pictures 0 and 2: {found} matches, {front} points in front of both; '
              f'fewest agreeing matches when placing a picture: {tracker.fewest}')
    except Lost as lost:                                          # fewer than 10 agreeing matches
        k = lost.args[0]; R, C = tracker.path(k); moved = align(C, C_true[:k], scale=True)[1]
        print(f'{name:32s} lost at picture {k}; until then {absolute_error(moved, C_true[:k]) * 1000:.1f} mm absolute')
        out['rows']['tracked'] = dict(lost=k, absolute=absolute_error(moved, C_true[:k]), path=moved.round(4).tolist())
    if options.save: json.dump(out, open(options.save, 'w'))
    print(f'about {(time.time() - clock) / 60:.0f} minutes', file=sys.stderr)


if __name__ == '__main__':
    main()
