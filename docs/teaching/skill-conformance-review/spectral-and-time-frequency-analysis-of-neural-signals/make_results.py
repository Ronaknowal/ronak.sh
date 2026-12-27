"""Builds src/learn/data/spectral-results.js from public/learn-code/spectral/results.json (the judged
finals) plus exact shapes for the drawings (tapers, spectral windows, the burst shape's spectrum,
the spike shape's spectrum).  Rounds once, keeps what the page reads.  Run from anywhere:
    python make_results.py
"""
import json
import os
import sys

import numpy as np
from scipy.signal.windows import dpss, hann

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "spectral")
sys.path.insert(0, CODE)
import world as W          # noqa: E402
import spikeshape          # noqa: E402


def rnd(x, d=4):
    if isinstance(x, np.generic):
        x = x.item()
    if isinstance(x, dict):
        return {k: rnd(v, d) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [rnd(v, d) for v in x]
    if isinstance(x, float):
        return float(f"{x:.{d}g}") if abs(x) < 1e-3 and x != 0 else round(x, d)
    return x


def window_db(w, fs, offsets):
    """Power response |W(f)|^2 of a weight sequence, normalised to 1 at 0, in dB, at offsets (Hz)."""
    n = len(w)
    t = np.arange(n) / fs
    resp = np.abs(np.exp(-2j * np.pi * np.outer(offsets, t)) @ w) ** 2
    return 10 * np.log10(np.maximum(resp / resp.max(), 1e-7))


def band_direction():
    """Seen after the final runs: of the sessions band power flagged, how many were too low and how many too
    high, read from raw-runs.json with the same reference thresholds judge.py uses (2.5 % and 97.5 %)."""
    with open(os.path.join(HERE, "raw-runs.json"), encoding="utf-8") as fh:
        raw = json.load(fh)
    thr = {}
    for ratio in (4.0, 1.0, 0.25):
        vals = [r["band"] for s in range(901, 906) for c in raw["e2_reference_%d.json" % s]["cells"] if c["ratio"] == ratio for r in c["sessions"]]
        thr[ratio] = (float(np.quantile(vals, 0.025)), float(np.quantile(vals, 0.975)))
    cells = {}
    for s, rate in zip(range(2601, 2607), (1.0, 2.0, 4.0, 8.0, 16.0, 32.0)):
        for c in raw["e2_finals_%d_%g.json" % (s, rate)]["cells"]:
            lo, hi = thr[c["ratio"]]
            cells["bursts|%g|%g" % (rate, c["ratio"])] = {"low": sum(r["band"] < lo for r in c["sessions"]),
                                                          "high": sum(r["band"] > hi for r in c["sessions"])}
    return {"low": sum(v["low"] for v in cells.values()), "high": sum(v["high"] for v in cells.values()), "cells": cells}


def main():
    with open(os.path.join(CODE, "results.json"), encoding="utf-8") as fh:
        res = json.load(fh)
    draw = {}
    # five tapers for the drawing: N = 200, NW = 3
    v, ratios = dpss(200, 3, 5, sym=False, return_ratios=True)
    off = np.linspace(-12, 12, 241)  # in bins of 1/N
    draw["tapers"] = {"values": [list(np.round(r, 4)) for r in v], "ratios": list(np.round(ratios, 6)),
                      "offsets": list(np.round(off, 2)), "db": [list(np.round(window_db(r, 200, off), 1)) for r in v]}
    # spectral windows of three estimators at the 4 s record of E1, offsets in Hz
    fo = np.linspace(-5, 5, 251)
    welch1 = window_db(hann(1000, sym=False), 1000, fo)
    tv = dpss(4000, 4, 7, sym=False)
    mt = 10 * np.log10(np.maximum(np.mean([10 ** (window_db(t, 1000, fo) / 10) * (np.sum(t) ** 2) for t in tv], 0) /
                                  np.max(np.mean([10 ** (window_db(t, 1000, fo) / 10) * (np.sum(t) ** 2) for t in tv], 0)), 1e-7))
    hann4 = 10 ** (window_db(hann(4000, sym=False), 1000, fo) / 10)
    step = fo[1] - fo[0]
    box = np.ones(int(round(9 * 0.25 / step))) / int(round(9 * 0.25 / step))
    sm = np.convolve(hann4, box, mode="same")
    draw["lobes"] = {"f": list(np.round(fo, 3)), "welch": list(np.round(welch1, 1)), "multitaper": list(np.round(mt, 1)),
                     "smoothed": list(np.round(10 * np.log10(np.maximum(sm / sm.max(), 1e-7)), 1))}
    # the burst shape and its spectrum
    k = W.burst_kernel()
    f = np.linspace(0, 40, 161)
    B = np.abs(np.exp(-2j * np.pi * np.outer(f, np.arange(len(k)) / 1000)) @ k) ** 2
    draw["kernel"] = {"t_ms": list(np.round((np.arange(len(k)) - len(k) // 2), 1)), "y": list(np.round(k, 4)),
                      "f": list(np.round(f, 2)), "power": list(np.round(B / B.max(), 4))}
    # the spike shape and its spectrum
    tpl = spikeshape.template(0.6)
    fs = spikeshape.FS
    fsp = np.logspace(0, np.log10(5000), 120)
    U = np.abs(np.exp(-2j * np.pi * np.outer(fsp, np.arange(len(tpl)) / fs)) @ tpl) ** 2
    draw["spike"] = {"t_ms": list(np.round(np.arange(len(tpl)) / fs * 1000 - 0.8, 3)), "y": list(np.round(tpl, 4)),
                     "f": list(np.round(fsp, 2)), "db": list(np.round(10 * np.log10(U / U.max()), 1))}
    out = {"lines": res["lines"], "process_seconds": res["process_seconds"], "e1": res["e1"], "e2": res["e2"], "e3": res["e3"],
           "extras": res["extras"], "draw": draw, "after": {"band_direction": band_direction()}}
    # keep one world's densities for the drawing of section 9, drop the rest
    sp = out["extras"]["spikes"]
    sp["world"] = {"freqs": sp["worlds"][0]["freqs"], "r0": sp["worlds"][0]["rates"]["0"]["density"],
                   "r40": sp["worlds"][0]["rates"]["40"]["density"], "r10": sp["worlds"][0]["rates"]["10"]["density"],
                   "gamma": sp["worlds"][0]["gamma_density"], "rates": {k: v["hg"] for k, v in sp["worlds"][0]["rates"].items()}}
    sp["hg"] = [{k: v["hg"] for k, v in w["rates"].items()} for w in sp["worlds"]]
    sp["low"] = [{k: v["low"] for k, v in w["rates"].items()} for w in sp["worlds"]]
    del sp["worlds"]
    out["extras"]["coherence"].pop("seed", None)
    text = "/* Generated by make_results.py from public/learn-code/spectral/results.json; do not edit. */\n"
    text += "export const results = " + json.dumps(rnd(out, 5), ensure_ascii=False, separators=(",", ":")) + ";\n"
    path = os.path.join(ROOT, "src", "learn", "data", "spectral-results.js")
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)
    print("wrote", path, len(text), "bytes")


if __name__ == "__main__":
    main()
