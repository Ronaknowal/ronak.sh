"""Write the small pictures and JSON files that the page's drawings read.

    python drawing_data.py                      photographs and descriptors
    python drawing_data.py walk1.json ...       paths saved by room-lap/lap.py --save"""
import json
import pathlib
import sys

import cv2
import numpy as np
import skimage.data

sys.dont_write_bytecode = True
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / 'room-lap'))


def save(name, data):
    (HERE / name).write_text(json.dumps(data, separators=(',', ':')), encoding='utf8')


def cut(picture, point, size, angle, cells):
    """Grey levels around a point, read along turned axes. size: side of the cut in pixels."""
    a = np.radians(angle); step = size / cells
    g = (np.arange(cells) - (cells - 1) / 2) * step
    x, y = np.meshgrid(g, g)
    u, v = point[0] + x * np.cos(a) - y * np.sin(a), point[1] + x * np.sin(a) + y * np.cos(a)
    smooth = cv2.GaussianBlur(picture, (0, 0), max(step / 2, .3))
    return cv2.remap(smooth, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR).astype(int).ravel().tolist()


def photographs():
    from match_pair import F, K1, distance_from_truth, photographs as load
    left, right, shift, turn = load()
    colour = cv2.cvtColor(skimage.data.stereo_motorcycle()[1], cv2.COLOR_RGB2BGR)
    turned = cv2.warpPerspective(colour, turn, right.shape[::-1])
    cv2.imwrite(str(HERE / 'motorcycle-turned.jpg'), cv2.resize(turned, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
    sift = cv2.SIFT_create(2000)
    (ka, a), (kb, b) = sift.detectAndCompute(left, None), sift.detectAndCompute(right, None)
    pairs = cv2.BFMatcher(cv2.NORM_L2).knnMatch(a, b, k=2)
    uv1, uv2 = np.array([ka[m.queryIdx].pt for m, _ in pairs]), np.array([kb[m.trainIdx].pt for m, _ in pairs])
    ratio = np.array([m.distance / n.distance for m, n in pairs])
    miss, _ = distance_from_truth(uv1, uv2, shift, turn)
    kept = np.flatnonzero(ratio < .8)
    cv2.setRNGSeed(1)
    _, ok = cv2.findEssentialMat(uv1[kept], uv2[kept], K1, cv2.RANSAC, .999, 1.0)
    agree = np.zeros(len(pairs), int); agree[kept] = ok.ravel()
    chosen = np.random.default_rng(4).permutation(np.flatnonzero(np.isfinite(miss)))[:120]
    save('pair.json', [[*uv1[i].round(1).tolist(), *uv2[i].round(1).tolist(), round(float(ratio[i]), 3),
                        int(miss[i] < 3), int(agree[i])] for i in chosen])
    # one large, slanted, clearly right match for the descriptor drawing
    size = np.array([ka[m.queryIdx].size for m, _ in pairs])
    slant = np.array([ka[m.queryIdx].angle for m, _ in pairs])
    best = min(np.flatnonzero((miss < 1) & (size > 5) & (slant > 20) & (slant < 70)), key=lambda i: ratio[i])
    m = pairs[best][0]; out = []
    for picture, k, d in ((left, ka[m.queryIdx], a[m.queryIdx]), (right, kb[m.trainIdx], b[m.trainIdx])):
        side = 4 * 3 * k.size / 2                                          # the 4 x 4 cells that SIFT reads
        out.append(dict(at=np.round(k.pt, 1).tolist(), angle=round(k.angle, 1), side=round(side, 1),
                        raw=cut(picture, k.pt, 1.5 * side, 0, 36), standard=cut(picture, k.pt, side, k.angle, 24),
                        numbers=d.astype(int).tolist()))
    second = pairs[best][1]
    save('descriptor.json', dict(pictures=out, nearest=round(m.distance), second=round(second.distance)))
    print('descriptor example: distance', round(m.distance), 'next best', round(second.distance), 'angles', out[0]['angle'], out[1]['angle'])


def room_pictures():
    from room import K, Room, walk
    from track import find_features, match
    room = Room(1); R, C = walk(1, room.size); noise = np.random.default_rng([1, 2])
    shots = [room.picture(R[k], C[k], noise)[0] for k in range(3)]
    f = find_features(shots); i, j = match(f[0][1], f[2][1])
    a, b = f[0][0][i], f[2][0][j]
    cv2.setRNGSeed(1); _, ok = cv2.findEssentialMat(a, b, K, cv2.RANSAC, .999, 1.0); ok = ok.ravel() > 0
    show = np.random.default_rng(0).permutation(np.flatnonzero(ok))[:40]
    for k in (0, 2): cv2.imwrite(str(HERE / f'room-{k}.jpg'), cv2.resize(shots[k], (400, 300), interpolation=cv2.INTER_AREA))
    save('room-pair.json', np.c_[a[show], b[show]].round(1).tolist())
    print('room pictures 0 and 2:', len(i), 'matches,', ok.sum(), 'agree')


def laps(names):
    """One entry per walk; "plain" was never adjusted while walking, "window" was."""
    walks = {}
    for name in names:
        lap = json.load(open(name)); flat = lambda p: np.array(p)[:, :2].round(3).tolist()
        walk = walks.setdefault(lap['lap'], dict(lap=lap['lap'], room=np.round(lap['room'], 3).tolist(),
                                                 boxes=np.round(lap['boxes'], 3).tolist(), truth=flat(lap['truth'])))
        tracked, joined = lap['rows']['tracked'], lap['rows'].get('old place joined')
        walk['window' if lap['window'] else 'plain'] = dict(
            lost=tracked.get('lost'), before=tracked['absolute'], path=flat(tracked['path']),
            after=joined and joined['absolute'], joined=joined and flat(joined['path']))
    save('laps.json', [walks[k] for k in sorted(walks)])


if __name__ == '__main__':
    if len(sys.argv) > 1: laps(sys.argv[1:])
    else: photographs(); room_pictures()
