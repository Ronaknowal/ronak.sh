"""Match a real photograph pair whose distances were measured, and count the mistakes.

Motorcycle scene, Middlebury 2014, quarter size, as shipped with scikit-image.
Run with --save to write the photographs and maps shown on the page.
"""
import json
import sys
import cv2
import numpy as np
from scipy.ndimage import uniform_filter
from skimage import data

cv2.setNumThreads(4)
left_rgb, right_rgb, truth = data.stereo_motorcycle()
F_PX, B_M, OFFSET = 994.978, 0.193001, 31.086            # focal length, baseline, difference of principal points
grey = lambda picture: cv2.cvtColor(picture, cv2.COLOR_RGB2GRAY)
left, right = grey(left_rgb).astype(np.float32), grey(right_rgb).astype(np.float32)
H, W = left.shape
SHIFTS = 64
measured = np.isfinite(truth)

def costs(a, b, window, toward=-1):
    """cost[d, v, u]: mean absolute difference between a at u and b at u + toward * d."""
    volume = np.empty((SHIFTS, H, W), np.float32)
    for d in range(SHIFTS):
        gap = np.full((H, W), 255, np.float32)            # outside the other picture: the worst cost
        if toward < 0:
            gap[:, d:] = np.abs(a[:, d:] - b[:, :W - d])
        else:
            gap[:, :W - d] = np.abs(a[:, :W - d] - b[:, d:])
        volume[d] = uniform_filter(gap, window)
    return volume

def along_path(c, P1, P2):
    """c[step, line, d]: add to each cost the cheapest way to arrive from the previous step."""
    total = np.empty_like(c)
    total[0] = c[0]
    for i in range(1, len(c)):
        before = total[i - 1]
        lowest = before.min(1, keepdims=True)
        beside = np.pad(before, ((0, 0), (1, 1)), constant_values=1e9)
        arrive = np.minimum(before, np.minimum(beside[:, :-2], beside[:, 2:]) + P1)
        total[i] = c[i] + np.minimum(arrive, lowest + P2) - lowest
    return total

def four_paths(volume, P1, P2):
    """Sum of the path costs from the left, right, top and bottom; then the lowest."""
    by_row = volume.transpose(1, 2, 0)
    by_column = by_row.transpose(1, 0, 2)
    total = along_path(by_column, P1, P2).transpose(1, 0, 2) + along_path(by_column[::-1], P1, P2)[::-1].transpose(1, 0, 2)
    total += along_path(by_row, P1, P2)
    total += along_path(by_row[::-1], P1, P2)[::-1]
    return total.argmin(2).astype(np.float32)

# Which measured pixels does the right camera see? Send each one across; the nearest surface wins.
v, u = np.nonzero(measured)
column = np.rint(u - truth[v, u]).astype(int)
lands = column >= 0
front = np.full((H, W), -1.0)
np.maximum.at(front, (v[lands], column[lands]), truth[v[lands], u[lands]])
visible = np.zeros((H, W), bool)
visible[v[lands], u[lands]] = truth[v[lands], u[lands]] >= front[v[lands], column[lands]] - 1
hidden = measured & ~visible

# Visible pixels within 10 px of a jump in distance (the measured shift changes by more than 4 px).
jump = np.zeros((H, W), np.uint8)
jump[:, 1:] |= np.abs(np.diff(truth, axis=1)) > 4
jump[1:] |= np.abs(np.diff(truth, axis=0)) > 4
by_edge = visible & (cv2.dilate(jump, np.ones((21, 21), np.uint8)) > 0)

def score(name, disparity, answered=None):
    answered = np.ones((H, W), bool) if answered is None else answered
    wrong = np.abs(disparity - truth) > 2
    row = {"answered": (answered & measured).sum() / measured.sum(),
           "all": wrong[measured & answered].mean(), "visible": wrong[visible & answered].mean()}
    print(f"{name:42s} {row['answered']:8.2f} {row['all']:6.3f} {row['visible']:8.3f}")
    return {k: round(float(x), 3) for k, x in row.items()}

print(f"{W} x {H} pixels, {measured.mean():.1%} measured; hidden from the right camera: {hidden.sum() / measured.sum():.1%} of those")
print(f"  of the hidden ones, {(~lands).sum() / hidden.sum():.0%} would land outside the right picture")
same = [np.nanmean(np.abs(left[v, u] - right[v, np.clip(np.rint(u + s * truth[v, u]).astype(int), 0, W - 1)])) for s in (-1, 1)]
print(f"mean grey difference at right column u - d: {same[0]:.1f}, at u + d: {same[1]:.1f}")

print(f"\n{'wrong = off by more than 2 px':42s} {'answered':>8s} {'all':>6s} {'visible':>8s}")
maps, table = {}, {}
for window in (1, 3, 7, 11, 21, 41):
    volume = costs(left, right, window)
    best = volume.argmin(0)
    maps[f"w{window}"] = best.astype(np.float32)
    table[f"w{window}"] = score(f"window {window}", best)
    if window == 11:
        k = np.clip(best, 1, SHIFTS - 2)
        below, here, above = [np.take_along_axis(volume, (k + j)[None], 0)[0] for j in (-1, 0, 1)]
        bend = below - 2 * here + above
        step = np.where((k == best) & (bend > 1e-6), 0.5 * (below - above) / np.maximum(bend, 1e-6), 0)
        fine = best + np.clip(step, -0.5, 0.5)
        other = costs(right, left, window, toward=1).argmin(0)
        there = np.clip(np.arange(W)[None] - best, 0, W - 1)
        agrees = np.abs(np.take_along_axis(other, there, 1) - best) <= 1
del volume
table["check"] = score("window 11, left-right check", maps["w11"], agrees)
maps["check"] = np.where(agrees, maps["w11"], np.nan)
print(f"  the check rejects {(~agrees[hidden]).mean():.0%} of hidden pixels and {(~agrees[visible]).mean():.0%} of visible ones")
close = visible & (np.abs(maps["w11"] - truth) <= 2)
print(f"  among visible pixels within 2 px, median error {np.median(np.abs(maps['w11'] - truth)[close]):.3f} px whole, "
      f"{np.median(np.abs(fine - truth)[close]):.3f} px with the parabola")

change = uniform_filter(np.gradient(left, axis=1) ** 2, 11)
print("  wrong by texture (sideways grey change in the window), visible pixels:")
for low, high in ((0, 0.1), (0.1, 0.5), (0.5, 1)):
    a, b = np.quantile(change[visible], [low, high])
    pixels = visible & (change >= a) & (change <= b)
    print(f"    from {low:4.0%} to {high:4.0%}: {(np.abs(maps['w11'] - truth)[pixels] > 2).mean():.2f}")

print("  wrong near a jump in distance and elsewhere, visible pixels:")
for window in (11, 21, 41):
    wrong = np.abs(maps[f"w{window}"] - truth) > 2
    print(f"    window {window}: {wrong[by_edge].mean():.2f} near ({by_edge.sum() / visible.sum():.0%} of them), {wrong[visible & ~by_edge].mean():.2f} elsewhere")

print("four path costs, all nine settings tried:")
trials = {}
for window in (1, 3, 5):
    volume = costs(left, right, window)
    for P1, P2 in ((3, 20), (5, 40), (8, 60)):
        result = four_paths(volume, P1, P2)
        trials[window, P1, P2] = (score(f"  window {window}, P1 = {P1}, P2 = {P2}", result), result)
best = min(trials, key=lambda s: trials[s][0]["visible"])
table["paths"], maps["paths"] = trials[best]

matcher = cv2.StereoSGBM_create(0, SHIFTS, 5, 8 * 25, 32 * 25, disp12MaxDiff=1, uniquenessRatio=5, speckleWindowSize=100, speckleRange=2)
sgbm = matcher.compute(grey(left_rgb), grey(right_rgb)).astype(np.float32) / 16      # stored as sixteenths of a pixel
answered = sgbm >= 0
table["sgbm"] = score("cv2.StereoSGBM", sgbm, answered)
maps["sgbm"] = np.where(answered, sgbm, np.nan)
print("on the pixels that StereoSGBM answered:")
table["w11 there"] = score("  window 11", maps["w11"], answered)
table["paths there"] = score("  four path costs", maps["paths"], answered)

depth = lambda d: F_PX * B_M / (d + OFFSET)
Z = depth(truth)
right_ones = visible & answered & (np.abs(sgbm - truth) <= 2)
print("\nStereoSGBM matches within 2 px, by true distance")
for near, far in ((2.1, 2.5), (2.5, 3), (3, 4), (4, 5.1)):
    p = right_ones & (Z >= near) & (Z < far)
    print(f"  {near} to {far} m, {p.sum():6d} pixels: median error {np.median(np.abs(sgbm - truth)[p]):.2f} px, {1000 * np.median(np.abs(depth(sgbm) - Z)[p]):5.1f} mm")
print(f"distances in the picture: {np.nanmin(Z[measured]):.2f} to {np.nanmax(Z[measured]):.2f} m")

if "--save" in sys.argv:
    half = lambda picture: cv2.resize(picture, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    for name, picture in (("left", left_rgb), ("right", right_rgb)):
        cv2.imwrite(f"motorcycle-{name}.jpg", cv2.cvtColor(half(picture), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 82])
    ramp = cv2.applyColorMap(np.arange(256, dtype=np.uint8)[None], cv2.COLORMAP_CIVIDIS)[0]
    def paint(values, name):
        code = np.clip(np.nan_to_num(values) / (SHIFTS - 1) * 255, 0, 255).astype(np.uint8)
        picture = ramp[code]
        picture[np.isnan(values)] = 0
        cv2.imwrite(f"map-{name}.png", picture[::2, ::2], [cv2.IMWRITE_PNG_COMPRESSION, 9])
    def mistakes(disparity, name):
        picture = np.full((H, W, 3), 30, np.uint8)
        picture[visible] = (70, 70, 70)
        off = np.abs(disparity - truth) > 2               # an unanswered pixel (nan) is not counted
        picture[visible & np.isnan(disparity)] = (0, 0, 0)
        picture[visible & off] = (82, 183, 228)           # amber, in blue-green-red order
        picture[hidden] = (238, 165, 199)                 # violet
        cv2.imwrite(f"wrong-{name}.png", picture[::2, ::2], [cv2.IMWRITE_PNG_COMPRESSION, 9])
    paint(np.where(measured, truth, np.nan), "measured")
    for name in ("w3", "w11", "w41", "check", "paths", "sgbm"):
        paint(maps[name], name)
        mistakes(maps[name], name)
    json.dump(table, open("real-pair.json", "w"), indent=1)
