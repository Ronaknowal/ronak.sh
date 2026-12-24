"""Rooms and microphones as giveaways: what a split by clip hides, and what two remedies do."""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

import sets
from clip_labels import AFTER, best_threshold, f1
from intervals import average_precision
from network import listen, own_median_removed, standardise, trained
from rules import event_counts, to_events
from sounds import BAND_CENTRES, KINDS, smooth_curve

SEEDS = (0, 1, 2)
plain = lambda mel: mel.astype(np.float32)


def other_microphone(d):
    """A microphone adds one number to every row of a dB table. Here up to 15 dB; in training up to 6."""
    curves = {h: smooth_curve(np.random.default_rng([77, h]), 15)(BAND_CENTRES) for h in np.unique(d["home"])}
    return np.stack([mel + curves[h] for mel, h in zip(plain(d["mel"]), d["home"])]).astype(np.float32)


if __name__ == "__main__":
    train, known, val, new = sets.training(), sets.same_homes(), sets.validation(), sets.test()
    print("1. Name the home (1 of 40) from the average of each band, in clips it never saw")
    for name, view in (("as it is", plain), ("own median removed", own_median_removed)):
        model = make_pipeline(StandardScaler(), LogisticRegression(C=1.0, max_iter=2000)).fit(view(train["mel"]).mean(1), train["home"])
        print(f"   {name:20s} right {model.score(view(known['mel']).mean(1), known['home']):.2f}   guessing 0.03")

    print("\n2. Timed-label network, one number per training seed: step AP, then event F1")
    homes, by_home = np.unique(new["home"]), {}
    long = [(e, i) for i, ev in enumerate(new["events"]) for e in ev if e[0] == "motor"]
    for arm, view in (("plain", plain), ("own median", own_median_removed)):
        rows = {"new clips, known homes": [], "new homes": [], "new homes, other microphone": []}
        motor = {"motors under 3 s": [], "motors of 5 s or more": []}
        for seed in SEEDS:
            net, mean, spread = trained("A", "timed labels", seed, arm)
            hear = lambda mel: listen(net, standardise(view(mel), mean, spread)[0], "timed labels")[0]
            v = hear(val["mel"])
            limits = [best_threshold(v[..., k].ravel(), val["steps"][..., k].ravel()) for k in range(6)]
            for (name, got), d, mel in zip(rows.items(), (known, new, new), (known["mel"], new["mel"], other_microphone(new))):
                p = hear(mel)
                counts = [list(event_counts(t, to_events(q, limits, KINDS, **AFTER)).values()) for t, q in zip(d["events"], p)]
                got.append((np.mean([average_precision(d["steps"][..., k], p[..., k]) for k in range(6)]), f1(counts)))
                if name == "new homes":
                    by_home.setdefault(arm, []).append([f1(counts, new["home"] == h) for h in homes])
                    centre = 0.1 * np.arange(100) + 0.04
                    for label, keep in (("motors under 3 s", lambda s: s < 3), ("motors of 5 s or more", lambda s: s >= 5)):
                        heard = [(p[i, (centre >= a) & (centre < b), 5] >= limits[5]).mean() for (_, a, b, _), i in long if keep(b - a)]
                        motor[label].append(np.mean(heard))
                    of = [[(p[i, (centre >= a) & (centre < b), 5] >= limits[5]).mean() for (_, a, b, _), i in long if b - a >= 5 and new["home"][i] == h] for h in homes]
                    by_home.setdefault(arm + " long", []).append([np.mean(v) if v else np.nan for v in of])
        print(f"   {'as it is' if arm == 'plain' else 'own median removed'}")
        for name, got in rows.items():
            print(f"      {name:28s} " + " ".join(f"{a:.2f}" for a, _ in got) + "    " + " ".join(f"{b:.2f}" for _, b in got))
        for name, got in motor.items():
            print(f"      share heard, {name:21s} " + " ".join(f"{g:.2f}" for g in got))

    before, after = (np.mean(by_home[arm], 0) for arm in ("plain", "own median"))
    print(f"   event F1 is higher with the medians removed in {(after > before).sum()} of {len(homes)} new homes")
    for arm in ("plain", "own median"):
        print(f"   motors of 5 s or more, share heard by home, {'as it is ' if arm == 'plain' else 'removed  '}" + " ".join(f"{v:.2f}" for v in np.mean(by_home[arm + " long"], 0) if v == v))

    print("\n3. Alarms only in kitchens during training. Mean alarm score of a test clip, one number per seed")
    here = new["room"] == "kitchen"
    alarm = new["tags"][:, 1] > 0
    for rule in ("linear softmax", "timed labels"):
        for arm in ("plain", "tied"):
            print(f"   {rule}, alarms in training: {'any room' if arm == 'plain' else 'kitchens'}")
            score = []
            for seed in SEEDS:
                net, mean, spread = trained("A", rule, seed, arm)
                score.append(listen(net, standardise(new["mel"], mean, spread)[0], rule)[1][:, 1])
            for name, group in (("alarm, kitchen", alarm & here), ("alarm, bedroom", alarm & ~here), ("no alarm, kitchen", ~alarm & here), ("no alarm, bedroom", ~alarm & ~here)):
                print(f"      {name:18s} {group.sum():3d} clips   " + " ".join(f"{s[group].mean():.2f}" for s in score))
