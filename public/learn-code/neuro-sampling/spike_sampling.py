"""What a rate does to one spike: the analog filter before the converter, the samples, and
interpolation. One isolated spike of the lesson's shape, no noise; every number is exact for it."""
import json
import numpy as np
from scipy import signal
from world import FS, template, trough_to_peak_ms, trough_sd_ms

WIDTHS = (0.2, 0.25, 0.3, 0.35, 0.5, 0.6, 0.9)   # 0.35 to 0.9 is the module's range; below it, narrower
RATES = (30000, 20000, 15000, 12000, 10000, 7500, 5000)


def filtered(width, fs, corner=0.25):
    """The spike, padded with zeros, through the third-order low-pass at corner * fs (None: no filter)."""
    y = np.r_[np.zeros(4000), template(width), np.zeros(4000)]
    if corner is None:
        return y
    return signal.sosfilt(signal.butter(3, corner * fs, "low", fs=FS, output="sos"), y)


def one(width, fs, corner=0.25, phases=24):
    """Trough kept by the filter; over sampling phases: worst sampled trough and worst timing error,
    and the same after interpolating 64 samples back to FS (FFT interpolation, scipy.signal.resample)."""
    y0 = filtered(width, fs, None)
    y = filtered(width, fs, corner)
    k = FS // fs
    deep, where = y.min(), int(np.argmin(y))
    raw, raw_t, itp, itp_t = [], [], [], []
    for ph in np.unique(np.linspace(0, k - 1, phases).astype(int)):
        s = y[ph::k]
        i = int(np.argmin(s))
        raw.append(s[i] / deep)
        raw_t.append(abs(ph + i * k - where) / FS * 1e6)
        lo = max(i - 32, 0)
        up = signal.resample(s[lo:lo + 64], 64 * k)
        j = int(np.argmin(up))
        itp.append(up[j] / deep)
        itp_t.append(abs(ph + lo * k + j - where) / FS * 1e6)
    return {"kept": deep / y0.min(), "raw": min(raw), "raw_us": max(raw_t), "interp": min(itp), "interp_us": max(itp_t)}


def smallest_rate(width, keep, corner=0.25):
    """Smallest rate on a 250 Hz grid at which the filter keeps `keep` of the trough."""
    y0 = filtered(width, 1000, None).min()
    for fs in np.arange(2000, 60001, 250):
        if filtered(width, fs, corner).min() / y0 >= keep:
            return float(fs)
    return None


if __name__ == "__main__":
    out = {"table": {}, "rule": {}}
    print("one spike, analog filter third order with its corner at f_s/4")
    print("width  trough-to-peak  trough SD   rate   kept   worst sample  worst time  interpolated  time")
    for w in WIDTHS:
        for fs in RATES:
            r = one(w, fs)
            out["table"][f"{w}|{fs}"] = r
            print(f"{w:5.2f}  {trough_to_peak_ms(w):8.3f} ms   {trough_sd_ms(w):6.3f} ms  {fs:6d}  {r['kept']:.3f}   {r['raw']:.3f}      {r['raw_us']:5.1f} us   {r['interp']:.3f}     {r['interp_us']:5.1f} us")
    print("\nthe same at 10,000 per s with the corner at 0.4 f_s, and with no filter")
    for w in WIDTHS:
        for name, c in (("0.4", 0.4), ("none", None)):
            r = one(w, 10000, c)
            out["table"][f"{w}|10000|{name}"] = r
            print(f"{w:5.2f}  corner {name:4s}  kept {r['kept']:.3f}  worst sample {r['raw']:.3f}  interpolated {r['interp']:.3f}")
    print("\nsmallest rate keeping 95 % (and 90 %) of the trough; rate x trough-to-peak")
    for corner in (0.25, 0.4):
        for w in WIDTHS:
            a, b = smallest_rate(w, 0.95, corner), smallest_rate(w, 0.90, corner)
            ttp = trough_to_peak_ms(w)
            out["rule"][f"{w}|{corner}"] = {"ttp": ttp, "r95": a, "r90": b}
            print(f"  corner {corner:4.2f} x f_s  width {w:4.2f}  trough-to-peak {ttp:.3f} ms: 95 % at {a / 1000:6.2f} kHz ({a / 1000 * ttp:.2f} kHz ms), 90 % at {b / 1000:6.2f} kHz")
    json.dump(out, open("spike_sampling.json", "w"), indent=1)
