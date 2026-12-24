"""Score one person's joints (OKS), then a picture with two people. Follows the rule in COCO's published scorer."""
import numpy as np

# COCO's published spread per joint, times two. COCO has no head centre: .07 is this lesson's own choice.
K = np.array([.07, .158, .158, .144, .144, .124, .124, .214, .214, .174, .174, .178, .178])


def oks_per_joint(distance, area, k):
    return np.exp(-np.asarray(distance) ** 2 / (2 * area * np.asarray(k) ** 2))


def oks(predicted, true, flags, area, k=K):
    """mean over the labelled joints; None if no joint is labelled (COCO then ignores the person)"""
    seen = np.asarray(flags) > 0  # 1 = labelled but hidden, 2 = visible: both count alike
    if not seen.any():
        return None
    distance = np.linalg.norm(np.asarray(predicted, float) - true, axis=-1)
    return float(oks_per_joint(distance, area, k)[seen].mean())


def half_box(joints):
    """This lesson's stand-in for the person's area: half the box around the joints."""
    w, h = np.ptp(np.asarray(joints), axis=0)
    return w * h / 2


if __name__ == "__main__":
    print("10 pixels off, area 10000: wrist %.3f, hip %.3f" % tuple(oks_per_joint(10, 10000, [.124, .214])))
    print("10 pixels off, area  2500: wrist %.3f, hip %.3f" % tuple(oks_per_joint(10, 2500, [.124, .214])))
    four = oks_per_joint([10, 6, 10, 60], 10000, [.124, .144, .214, .124])
    print("wrist 10, elbow 6, hip 10, other wrist 60 off:", four.round(3), "mean %.3f" % four.mean())
    print("\ndistance at which a joint scores 0.5, area 10000:")
    for name, k in dict(eye=.05, wrist=.124, elbow=.144, shoulder=.158, knee=.174, ankle=.178, hip=.214).items():
        print(f"  {name:9s}{np.sqrt(2 * 10000 * np.log(2)) * k:5.1f} pixels")

    print("\nthe rule, tested on 13 joints that are all 5 pixels off, area 2500")
    rng = np.random.default_rng(0)
    true = rng.uniform(0, 100, (13, 2))
    guess, flags = true + [3, 4], np.full(13, 2)
    print("  all visible                     %.4f" % oks(guess, true, flags, 2500))
    flags[5] = 1
    print("  left wrist hidden but labelled  %.4f" % oks(guess, true, flags, 2500))
    flags[5] = 0
    print("  left wrist not labelled         %.4f" % oks(guess, true, flags, 2500))
    wild = guess.copy(); wild[5] = 500
    print("  the same, and guessed far away  %.4f" % oks(wild, true, flags, 2500))
    print("  no joint labelled              ", oks(guess, true, np.zeros(13), 2500))

    from figures import body
    prop = np.array([.62, .55, .85, .80, .36, .20])
    print("\none body, torso 40 pixels, every joint 5 pixels off; area = half the box around the joints")
    for name, arm in (("arms down", (.1, .05)), ("arms out", (1.5, 1.5))):
        p = 40 * body([arm, arm], [(.1, .1)] * 2, prop)
        print(f"  {name:10s} area {half_box(p):6.0f}   OKS {oks(p + [3, 4], p, np.full(13, 2), half_box(p)):.3f}")

    print("\ntwo people, three answers; an answer needs OKS 0.5 with a person nobody has claimed yet")
    table = np.array([[.82, .05], [.71, .08], [.04, .64]])  # rows: answers by falling confidence; columns: people
    taken, right = set(), []
    for row, confidence in zip(table, (.9, .8, .6)):
        free = [p for p in range(2) if p not in taken and row[p] >= .5]
        if free:
            taken.add(max(free, key=lambda p: row[p]))
        right.append(bool(free))
        print(f"  confidence {confidence}: OKS {row} -> {'found a new person' if free else 'false alarm'}"
              f" | precision {np.mean(right):.2f}, recall {len(taken) / 2:.2f}")
