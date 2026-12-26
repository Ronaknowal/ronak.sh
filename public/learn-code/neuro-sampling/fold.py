"""Folding by arithmetic: the clock under the camera, tones in a recording, and the analog filter's
gain where folded frequencies land. No randomness; every number is exact arithmetic."""
import json
import math


def seen(f, fs):
    """A component at f, sampled fs times a second, is seen at its distance from the nearest
    whole multiple of fs (a number between 0 and fs / 2)."""
    r = f % fs
    return min(r, fs - r)


def from_above(f, fs):
    """True when the nearest multiple of fs lies above f: the folded component runs backwards."""
    r = f % fs
    return r > fs / 2


def butter3(f, fc):
    """Gain of a third-order Butterworth low-pass filter with its -3 dB corner at fc."""
    return 1 / math.sqrt(1 + (f / fc) ** 6)


def clock(every_s, period_s=60.0):
    """What the second hand seems to do in stills taken every_s seconds apart."""
    turn = (every_s / period_s) % 1.0          # turns the hand really makes between two stills
    if abs(turn - 0.5) < 1e-12:
        return "cannot tell the direction", None
    if turn == 0:
        return "stands still", None
    if turn < 0.5:
        return "forward", every_s / turn
    return "backward", every_s / (1 - turn)


if __name__ == "__main__":
    out = {"clock": {}, "tones": [], "gains": {}, "intan": {}}
    print("the second hand (one turn in 60 s), photographed every ...")
    for every in (20, 25, 30, 55, 60):
        way, per_turn = clock(every)
        out["clock"][str(every)] = [way, per_turn]
        print(f"  {every:2d} s: {way}" + (f", one turn every {per_turn:.0f} s ({per_turn / 60:.2f} min)" if per_turn else ""))

    print("\ntones sampled at a rate: where they are seen")
    for f, fs in ((1000, 30000), (31000, 30000), (25000, 30000), (22500, 30000), (50, 30000), (16000, 30000), (5000, 8000)):
        s = seen(f, fs)
        out["tones"].append([f, fs, s, from_above(f, fs)])
        print(f"  {f:6d} Hz at {fs} per s -> seen at {s:5.0f} Hz" + ("  (folded from above)" if from_above(f, fs) else ""))

    print("\nthird-order Butterworth gain at multiples of its corner")
    for r in (0.5, 0.8, 1.0, 1.2, 2.0, 3.0, 10.0):
        g = butter3(r, 1.0)
        out["gains"][str(r)] = g
        print(f"  {r:4.1f} x corner: {g:.4f}  ({20 * math.log10(g):6.1f} dB)")
    for name, c in (("f_s/4", 0.25), ("0.4 f_s", 0.4)):
        at_half, at_fold = butter3(0.5, c), butter3(1 - c, c)
        out["gains"][name] = {"half": at_half, "fold": at_fold}
        print(f"  corner at {name}: gain at f_s/2 {at_half:.3f}, at f_s - corner {at_fold:.3f}")

    step = 0.195e-6
    span = step * 2 ** 16
    out["intan"] = {"span_mV": span * 1e3, "per_channel_s": 1 / 1.05e6, "channels": 1.05e6 / 30e3}
    print(f"\n0.195 uV x 2^16 = {span * 1e3:.3f} mV")
    print(f"one conversion every {1e6 / 1.05e6:.3f} us at 1.05 million conversions per s; {1.05e6 / 30e3:.0f} channels at 30,000 per s")
    print(f"one channel at 30,000 samples per s and 16 bits: {30000 * 16 / 1000:.0f} kbit/s; at 10,000: {10000 * 16 / 1000:.0f} kbit/s")
    print(f"6.02 x 16 + 1.76 = {6.02 * 16 + 1.76:.2f} dB")
    json.dump(out, open("fold.json", "w"), indent=1)
