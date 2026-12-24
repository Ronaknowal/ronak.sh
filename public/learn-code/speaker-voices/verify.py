"""Accept or refuse a claimed voice: thresholds from development voices, then one look at the test.

python verify.py --set development     chooses the LDA settings and the thresholds, writes settings.json
python verify.py --set test            scores 60 new generated voices, writes verify_scores.npz
python verify.py --again               recomputes the test tables from verify_scores.npz (seconds)
"""
import argparse
import json
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
SEEDS = (0, 1, 2)


def rates(same, different, threshold):
    """Share of same-voice trials refused, share of other-voice trials accepted."""
    return float(np.mean(same < threshold)), float(np.mean(different >= threshold))


def equal_error(score, is_same, weight=None):
    """The point where both rates meet, and its threshold. Weights are for resampled voices."""
    weight = np.ones(len(score)) if weight is None else weight
    order = np.argsort(-score, kind="stable")
    s, y, w = score[order], is_same[order], weight[order]
    accept = np.cumsum(w * ~y) / np.sum(w * ~y)
    refuse = 1 - np.cumsum(w * y) / np.sum(w * y)
    last = np.append(np.diff(s) != 0, True)                   # equal scores fall on one side
    i = np.flatnonzero(last)[np.argmin(np.abs(accept - refuse)[last])]
    return float((accept[i] + refuse[i]) / 2), float(s[i])


def strict(different, share=.01):
    """Smallest threshold that accepts at most this share of other voices."""
    values = np.sort(different)[::-1]
    allowed = int(share * len(values))
    return float(np.nextafter(values[allowed], np.inf))


def trials(vectors):
    """Enrol with clips 0 to 2, test with clips 3 to 9. Returns score, claimed voice, true voice."""
    from vectors import unit
    cards = unit(vectors[:, :3].mean(1))
    tests = vectors[:, 3:].reshape(-1, vectors.shape[-1])
    voice = np.repeat(np.arange(len(vectors)), vectors.shape[1] - 3)
    score = tests @ cards.T
    claimed = np.tile(np.arange(len(cards)), len(tests))
    return score.ravel().astype("f4"), claimed, np.repeat(voice, len(cards))


def giveaways(tables, seed):
    """Scores from things that are not the voice, or only one part of it."""
    from vectors import CACHE
    from voices import make_microphone, make_voice, record, speak
    voices, per_voice = tables.shape[:2]
    energy = np.log(np.exp(tables).mean(-1))
    out = {"level only": energy.mean(-1), "noise floor only": np.percentile(energy, 5, -1) - energy.mean(-1)}
    file, pitch, mics = CACHE / f"pitch-{seed}.npz", [], []
    if not file.exists():
        for v in range(voices):                               # make the sounds again to measure pitch
            voice = make_voice(np.random.default_rng([seed, v]))
            for c in range(per_voice):
                rng = np.random.default_rng([seed, v, c + 1])
                shift, mic = rng.normal(0, 3), make_microphone(rng)
                pitch.append(measure_pitch(record(rng, speak(rng, voice, 6, shift), mic)))
                mics.append((mic["tilt"], np.log(mic["hertz"]), mic["gain"], mic["noise_db"] / 10))
        np.savez(file, pitch=np.array(pitch), mics=np.array(mics))
    saved = np.load(file)
    out["measured pitch only"] = saved["pitch"].reshape(voices, per_voice)
    out["microphone settings only"] = saved["mics"].reshape(voices, per_voice, -1)
    scores = {}
    for name, x in out.items():
        x = x.reshape(voices, per_voice, -1)
        x = x / x.std((0, 1))
        card, test = x[:, :3].mean(1), x[:, 3:].reshape(-1, x.shape[-1])
        scores[name] = -np.linalg.norm(test[:, None] - card[None], axis=-1).ravel()
    return scores


def measure_pitch(x):
    """Middle value over frames of the strongest repeat between 70 and 400 Hz, in semitones."""
    cut = np.lib.stride_tricks.sliding_window_view(x, 1024)[::800] * np.hanning(1024)
    power = np.abs(np.fft.rfft(cut, 2048)) ** 2
    repeat = np.fft.irfft(power)[:, :240]
    window = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(1024), 2048)) ** 2)[:240]
    repeat = repeat / repeat[:, :1] / (window / window[0])
    lag = repeat[:, 40:229].argmax(1) + 40
    sure = repeat[np.arange(len(lag)), lag] > .5
    return 12 * np.log2(16000 / np.median(lag[sure] if sure.any() else lag))


def methods(settings):
    from vectors import CACHE, LDA, Plain, Trained, clips
    train, _ = clips(7101, 160, 12, 3)
    out = {"plain": Plain(train), "LDA": LDA(train, settings["directions"], settings["shrinkage"])}
    return out | {f"network {s}": Trained(CACHE / f"network-many-{s}.pt") for s in SEEDS}


def development():
    from vectors import LDA, clips
    train, _ = clips(7101, 160, 12, 3)
    tables, _ = clips(7201, 40, 10, 6)
    print("LDA on development voices, equal error rate\ndirections   shrinkage 0.01   0.05   0.2")
    best = None
    for directions in (10, 20, 40, 80):
        row = []
        for shrinkage in (.01, .05, .2):
            s, claimed, true = trials(LDA(train, directions, shrinkage)(tables))
            row.append(equal_error(s, claimed == true)[0])
            if best is None or row[-1] < best[0]:
                best = row[-1], directions, shrinkage
        print(f"{directions:10d} {100 * row[0]:15.1f}% {100 * row[1]:6.1f}% {100 * row[2]:5.1f}%")
    settings = dict(directions=best[1], shrinkage=best[2], thresholds={})
    print("\nThresholds from", len(s), "development trials\nmethod       equal error   at threshold   at most 1% false accepts")
    for name, method in methods(settings).items():
        s, claimed, true = trials(method(tables))
        e, t = equal_error(s, claimed == true)
        settings["thresholds"][name] = dict(equal=t, strict=strict(s[claimed != true]))
        print(f"{name:12s} {100 * e:10.1f}% {t:14.3f} {settings['thresholds'][name]['strict']:26.3f}")
    (HERE / "settings.json").write_text(json.dumps(settings, indent=1) + "\n")


def test():
    from vectors import clips
    settings = json.loads((HERE / "settings.json").read_text())
    tables, _ = clips(7301, 60, 10, 6)
    saved = {}
    for name, s in giveaways(tables, 7301).items():
        saved["only/" + name] = s.astype("f4")
    for name, method in methods(settings).items():
        cards = method(tables)
        for seconds in (.5, 1.5, 3, 6):
            v = cards.copy()
            v[:, 3:] = method(tables[:, 3:, :round(seconds * 100)])
            saved[f"{name}/{seconds}"], claimed, true = trials(v)
    np.savez_compressed(HERE / "verify_scores.npz", claimed=claimed.astype("i1"), true=true.astype("i1"), **saved)


def report():
    settings = json.loads((HERE / "settings.json").read_text())
    d = np.load(HERE / "verify_scores.npz")
    claimed, true = d["claimed"], d["true"]
    y = claimed == true
    voices = true.max() + 1
    print("Generated voices with fixed settings: these rates say nothing about real people.")
    print(f"Test: {voices} new voices, {y.sum()} same-voice trials, {(~y).sum()} other-voice trials\n")
    print("Not the voice, or only one part of it    equal error rate")
    for k in d.files:
        if k.startswith("only/"):
            print(f"{k[5:]:40s} {100 * equal_error(d[k], y)[0]:5.1f}%")
    print("\n             threshold for equal error     threshold for 1% false accepts     equal error rate")
    print("method       false reject  false accept     false reject  false accept     read from the test")
    names = list(settings["thresholds"])
    for n in names:
        s, t = d[f"{n}/6"], settings["thresholds"][n]
        a, b = rates(s[y], s[~y], t["equal"]), rates(s[y], s[~y], t["strict"])
        print(f"{n:12s} {100 * a[0]:10.1f}% {100 * a[1]:12.1f}% {100 * b[0]:15.1f}% {100 * b[1]:12.2f}% {100 * equal_error(s, y)[0]:17.1f}%")
    print("\nEqual error rate by length of the test clip\nmethod          0.5 s   1.5 s     3 s     6 s")
    for n in names:
        print(f"{n:12s}", *(f"{100 * equal_error(d[f'{n}/{sec}'], y)[0]:6.1f}%" for sec in (.5, 1.5, 3, 6)))
    print("The same, false rejects / false accepts at the threshold fixed for 6 s clips")
    for n in ("LDA", "network 0"):
        r = [rates(d[f"{n}/{sec}"][y], d[f"{n}/{sec}"][~y], settings["thresholds"][n]["equal"]) for sec in (.5, 1.5, 3, 6)]
        print(f"{n:12s}", *(f"{100 * a:5.1f} / {100 * b:4.1f}%" for a, b in r))
    for n in ("LDA", "network 0"):
        s, t = d[f"{n}/6"], settings["thresholds"][n]["equal"]
        refused = np.array([(s[y & (true == v)] < t).sum() for v in range(voices)])
        let_in = np.array([(s[~y & (claimed == v)] >= t).sum() for v in range(voices)])
        top = np.argsort(-refused, kind="stable")
        print(f"\n{n}, equal-error threshold: {refused.sum()} of {y.sum()} own clips refused; {(refused == 0).sum()} of {voices} voices never refused")
        print("  most refused (voice: times of 7):", ", ".join(f"{v}: {refused[v]}" for v in top[:6]))
        order = np.argsort(-let_in, kind="stable")
        print(f"  others let in: {let_in.sum()} of {(~y).sum()}; five claimed voices with most: ", ", ".join(f"{v}: {let_in[v]} of 413" for v in order[:5]))
    rng, draws = np.random.default_rng(0), []
    for _ in range(1000):
        w = np.bincount(rng.integers(voices, size=voices), minlength=voices)
        weight = np.where(y, w[true], w[true] * w[claimed]).astype(float)
        e = {n: equal_error(d[f"{n}/6"], y, weight)[0] for n in names}
        net = np.mean([e[f"network {k}"] for k in SEEDS])
        draws.append((e["LDA"], net, net - e["LDA"]))
    low, high = np.percentile(draws, (2.5, 97.5), axis=0) * 100
    print("\n95% intervals, 1,000 draws of 60 voices, in points")
    for k, title in enumerate(("LDA", "network, mean of three", "network minus LDA")):
        print(f"{title:24s} {low[k]:5.1f} to {high[k]:5.1f}")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--set", choices=("development", "test"))
    p.add_argument("--again", action="store_true")
    a = p.parse_args()
    if a.set == "development":
        development()
    elif a.set == "test":
        test()
        report()
    elif a.again:
        report()
    else:
        p.error("choose --set development, --set test or --again")
