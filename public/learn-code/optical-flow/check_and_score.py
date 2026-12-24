"""Hidden pixels, the round trip, and what a flow score hides. Includes Horn-Schunck."""
import argparse
import json

import cv2
import numpy as np
from skimage.registration import optical_flow_tvl1

from lucas_kanade import end_point_error, lucas_kanade, slopes, window_matrix
from moving_scene import CUP_MOVE, FINE, GROUND_MOVE, draw, grid, read, read_back, scene

whole = lambda a: np.round(np.clip(a, 0, 255)).astype(np.uint8)
AROUND = np.array([[1, 2, 1], [2, 0, 2], [1, 2, 1]]) / 12


def horn_schunck(I1, I2, alpha=40, levels=4, warps=4, rounds=50):
    pyramid = [(I1, I2)]
    for _ in range(levels - 1):
        pyramid.append(tuple(cv2.pyrDown(a) for a in pyramid[-1]))
    D = None
    for A, B in reversed(pyramid):
        u, v = grid(A.shape)
        D = np.zeros(A.shape + (2,)) if D is None else 2 * np.stack([read(D[..., i], u / 2, v / 2) for i in (0, 1)], -1)
        for _ in range(warps):
            back = read_back(B, D)
            Iu, Iv = slopes((A + back) / 2)
            left = back - A - Iu * D[..., 0] - Iv * D[..., 1]
            for _ in range(rounds):
                around = np.stack([cv2.filter2D(D[..., i], -1, AROUND, borderType=cv2.BORDER_REPLICATE) for i in (0, 1)], -1)
                misfit = (Iu * around[..., 0] + Iv * around[..., 1] + left) / (alpha ** 2 + Iu ** 2 + Iv ** 2)
                D = around - np.stack([Iu * misfit, Iv * misfit], -1)
    return D


def dis(I1, I2, finest=0):
    method = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    method.setFinestScale(finest)                                        # the preset itself uses 1
    return method.calc(whole(I1), whole(I2), None).astype(float)


def tv_l1(I1, I2):
    dv, du = optical_flow_tvl1(I1 / 255, I2 / 255)                       # scikit-image returns rows first
    return np.stack([du, dv], -1)


METHODS = {
    "nothing moves": lambda I1, I2: np.zeros(I1.shape + (2,)),
    "Lucas-Kanade": lambda I1, I2: lucas_kanade(I1, I2, 11, 10, 3),
    "Horn-Schunck": horn_schunck,
    "DIS (OpenCV)": dis,
    "TV-L1 (scikit-image)": tv_l1,
}


def round_trip(forward, backward):
    """Go to I2 with the forward flow, come back with the backward flow found there: how far from home?"""
    u, v = grid(forward.shape[:2])
    there = u + forward[..., 0], v + forward[..., 1]
    back = np.stack([read(backward[..., i], *there) for i in (0, 1)], -1)
    return np.linalg.norm(forward + back, axis=-1)


def near_cup_edge(on_cup):
    edge = cv2.morphologyEx(on_cup.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3)))
    return cv2.dilate(edge, np.ones((9, 9))) > 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--save", action="store_true")
    save = ap.parse_args().save
    s = scene()
    stay, hidden = ~s["leaves"], s["hidden"]
    seen, edge = stay & ~hidden, near_cup_edge(s["on_cup"])

    print("--- end-point error by region, in pixels")
    print(f"{'':22s}{'all':>6s}{'median':>8s}{'over 1':>8s}{'hidden':>8s}{'by edge':>9s}{'elsewhere':>11s}{'on cup':>8s}")
    kept = {}
    fields = dict(METHODS, **{"all like the stones": lambda I1, I2: np.full(I1.shape + (2,), (-1.0, 0.0))})
    for name, method in fields.items():
        D = method(s["I1"], s["I2"])
        kept[name] = D
        e = end_point_error(D, s["D"])
        print(f"{name:22s}{e[stay].mean():6.2f}{np.median(e[stay]):8.2f}{(e[stay] > 1).mean():8.0%}{e[hidden].mean():8.2f}"
              f"{e[seen & edge].mean():9.2f}{e[seen & ~edge].mean():11.2f}{e[s['on_cup'] & stay].mean():8.2f}")
    e = end_point_error(kept["DIS (OpenCV)"], s["D"])
    print(f"DIS: {hidden[stay].mean():.1%} of the pixels are hidden and hold {e[hidden].sum() / e[stay].sum():.0%} of its total error")

    coarse = end_point_error(dis(s["I1"], s["I2"], 1), s["D"])
    print(f"DIS at its default finest scale 1: mean error {coarse[stay].mean():.2f} px")

    print("--- round trip for DIS")
    trips = {}
    for name in ("Lucas-Kanade", "Horn-Schunck", "DIS (OpenCV)"):
        trips[name] = round_trip(kept[name], METHODS[name](s["I2"], s["I1"]))
    trip = trips["DIS (OpenCV)"]
    print("tolerance   hidden dropped   visible dropped   mean error of the rest")
    for tol in (0.25, 0.5, 1, 2, 4, 6):
        drop = trip > tol
        print(f"{tol:6g} px {drop[hidden].mean():12.0%} {drop[seen].mean():17.1%} {e[stay & ~drop].mean():19.2f} px")

    print("--- what do the round trips of hidden pixels look like?")
    lands_on_cup = read(draw(CUP_MOVE, GROUND_MOVE)[1], *(grid(hidden.shape)[i] + s["D"][..., i] for i in (0, 1))) >= 0.5
    exact_back = np.where(lands_on_cup[..., None], np.array(CUP_MOVE) / -FINE, np.array(GROUND_MOVE) / -FINE)
    exact_trip = np.linalg.norm(s["D"] + exact_back, axis=-1)[hidden]
    print(f"with the exact flows every one of the {hidden.sum()} ends {exact_trip.min():.1f} to {exact_trip.max():.1f} px from home")
    answers = kept["DIS (OpenCV)"][hidden]
    near = lambda move: (np.linalg.norm(answers - np.array(move) / FINE, axis=-1) < 1).mean()
    print(f"DIS gives {near(CUP_MOVE):.0%} of them the cup's motion, {near(GROUND_MOVE):.0%} the stones' (within 1 px)")
    print("DIS's round trips there: quarter, half, three quarters below {:.1f}, {:.1f}, {:.1f} px".format(*np.quantile(trip[hidden], (0.25, 0.5, 0.75))))

    print("--- a good-looking warp is not a good flow")
    Iu, Iv = slopes(s["I1"])
    inside = cv2.erode(s["on_cup"].astype(np.uint8), np.ones((5, 5))) > 0
    texture = cv2.GaussianBlur(np.hypot(Iu, Iv), (0, 0), 2)
    plain = inside & (texture < np.quantile(texture[inside], 0.25))
    gap = np.abs(s["I2"] - s["I1"])
    truth = np.linalg.norm(s["D"], axis=-1)
    for name, where in (("plainest quarter of the cup", plain), ("stones", ~s["on_cup"] & seen)):
        print(f"guess 'nothing moves' on the {name}: brightness gap {gap[where].mean():.0f}, flow wrong by {truth[where].mean():.1f} px")

    print("--- the light changes: I2 becomes gain x I2 + offset (Lucas-Kanade, median error)")
    for gain, offset in ((1, 0), (1, 8), (1.1, 20)):
        D = lucas_kanade(s["I1"], np.clip(gain * s["I2"] + offset, 0, 255), 11, 10, 3)
        print(f"gain {gain:3g}, offset {offset:2d}: {np.median(end_point_error(D, s['D'])[seen]):.3f} px")

    print("--- window size for Lucas-Kanade (3 levels)")
    for size in (7, 11, 21):
        D = lucas_kanade(s["I1"], s["I2"], size, 10, 3)
        around = np.ones((size + 2, size + 2), np.uint8)
        pure = cv2.erode(s["on_cup"].astype(np.uint8), around) > 0
        mixed = (cv2.dilate(s["on_cup"].astype(np.uint8), around) > 0) & ~pure & seen
        err = end_point_error(D, s["D"])
        print(f"window {size:2d}: inside the cup {err[pure].mean():.2f} px; {mixed.sum() / seen.sum():.0%} of windows see both motions, {err[mixed].mean():.1f} px there")

    print("--- weight of smoothness (Horn-Schunck, visible pixels)")
    for alpha in (5, 10, 20, 40, 80):
        err = end_point_error(horn_schunck(s["I1"], s["I2"], alpha), s["D"])
        print(f"alpha {alpha:2d}: {err[seen].mean():.2f} px")

    print("--- how much of DIS's error sits on hidden pixels, in 12 other clips?")
    shares = []
    for name in ("gravel", "grass", "brick"):
        for cup_move, ground_move in (((24, 8), (4, 0)), ((24, 8), (-16, 8)), ((12, 0), (-4, 0)), ((12, 8), (12, 4))):
            t = scene(cup_move, ground_move, name)
            err, on = end_point_error(dis(t["I1"], t["I2"]), t["D"]), ~t["leaves"]
            shares.append((np.hypot(*(np.subtract(cup_move, ground_move) / 4)), t["hidden"][on].mean(), err[t["hidden"]].sum() / err[on].sum()))
            print(f"{name:7s} cup and ground differ by {shares[-1][0]:4.1f} px: {shares[-1][1]:.1%} hidden, {shares[-1][2]:.0%} of the error; hidden ones wrong by {err[t['hidden']].mean():.1f} px, the rest by {err[on & ~t['hidden']].mean():.2f}")

    if save:
        from PIL import Image
        for i in (1, 2):
            Image.fromarray(whole(s[f"I{i}"])).save(f"frame{i}.png")
        Image.fromarray(whole(read_back(s["I2"], s["D"]))).save("read-back.png")
        shown = np.repeat(np.repeat(0.6 * s["I1"], 4, 0), 4, 1)             # hidden pixels get white stripes
        row, col = np.mgrid[:shown.shape[0], :shown.shape[1]]
        shown[np.repeat(np.repeat(hidden, 4, 0), 4, 1) & ((row + col) % 8 < 4)] = 255
        Image.fromarray(whole(shown)).save("hidden.png")
        out = dict(width=160, height=120, hidden=np.flatnonzero(hidden).tolist(), leaves=np.flatnonzero(s["leaves"]).tolist(), methods={})
        for name in trips:
            err = end_point_error(kept[name], s["D"])
            out["methods"][name] = dict(trip=[int(min(9900, np.ceil(100 * x))) for x in trips[name].ravel()])  # hundredths, rounded up: comparing with a tolerance stays exact
            # exact table for each tolerance offered in the lab
            out["methods"][name]["table"] = {str(t): dict(hidden=float((trips[name] > t)[hidden].mean()), visible=float((trips[name] > t)[seen].mean()),
                                             rest=float(err[stay & ~(trips[name] > t)].mean()), all=float(err[stay].mean())) for t in (0.25, 0.5, 1, 2, 4, 6)}
        json.dump(out, open("round-trip.json", "w"), separators=(",", ":"))
