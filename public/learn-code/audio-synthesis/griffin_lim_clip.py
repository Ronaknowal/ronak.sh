"""Griffin-Lim on two generated clips: from the true magnitudes and from 80 mel bands, ten random starts each."""
import csv

import numpy as np

from sounds import H, N, WINDOW, gap_db, inverse, mel_filters, random_clip, read, stft

SEEDS, ROUNDS, SHOWN = range(10, 20), 100, (1, 2, 10, 32, 100)


def griffin_lim(target, length, seed, rounds=ROUNDS, momentum=0.0, rebuild=inverse):
    """Returns the wave and its gap to the target after every round."""
    angles = np.random.default_rng(seed).uniform(-np.pi, np.pi, target.shape)
    Z, before, gaps = target * np.exp(1j * angles), 0, []
    for _ in range(rounds):
        x = rebuild(Z, length)
        now = stft(x)
        Z = target * np.exp(1j * np.angle(now - momentum / (1 + momentum) * before))
        before = now
        gaps.append(gap_db(x, target))
    return x, np.array(gaps)


def from_mel(power, rounds=200):
    """Powers in 201 rows that fit the 80 mel rows: one of many answers, kept above zero."""
    A = mel_filters()
    E, S = A @ power, np.maximum(np.linalg.pinv(A) @ (A @ power), 1e-12)
    for _ in range(rounds):
        S *= (A.T @ E) / np.maximum(A.T @ (A @ S), 1e-12)
    return S


def without_second_window(Z, length):
    """A tempting shortcut: add the frames up and divide by the summed windows."""
    total, weight = np.zeros(length + N), np.zeros(length + N)
    for m, frame in enumerate(np.fft.irfft(Z.T, N)):
        total[m * H:m * H + N] += frame
        weight[m * H:m * H + N] += WINDOW
    return total[N // 2:N // 2 + length] / weight[N // 2:N // 2 + length]


def span(v, digits):
    return f"{min(v):.{digits}f} to {max(v):.{digits}f}"


if __name__ == "__main__":
    rows = []
    for name, x in (("see-two", read()), ("second clip", random_clip(np.random.default_rng(3000), 1.2))):
        Z = stft(x)
        true, mel = np.abs(Z), np.sqrt(from_mel(np.abs(Z) ** 2))
        right = inverse(mel * np.exp(1j * np.angle(Z)), len(x))
        wanted, found = mel_filters() @ true**2, mel_filters() @ mel**2
        far = np.abs(10 * np.log10(found / wanted)) > 1
        print(f"{name}: powers found from the mel table miss {np.abs(found - wanted).sum() / wanted.sum():.3%} of its power")
        print(f"  {far.mean():.1%} of the bands are more than 1 dB off, all {-10 * np.log10(wanted[far].max() / wanted.max()):.0f} dB or more below the top")
        print("  sizes  angles      gap to true, dB     correlation   rises")
        print(f"  mel    true      {gap_db(right, true):17.1f} {np.corrcoef(x, right)[0, 1]:15.3f}")
        rows.append([name, "mel", "true angles", "", gap_db(right, true), np.corrcoef(x, right)[0, 1], ""])
        for source, target in (("true", true), ("mel", mel)):
            ends = []
            for seed in SEEDS:
                y, gaps = griffin_lim(target, len(x), seed)
                ends.append((gap_db(y, true), np.corrcoef(x, y)[0, 1], (np.diff(gaps) > 1e-9).sum()))
                rows.append([name, source, "searched", seed, *ends[-1]] + [gaps[r - 1] for r in SHOWN])
                if name == "see-two" and seed == 10:
                    np.save(f"_{source}.npy", y)
            gap, corr, rises = zip(*ends)
            print(f"  {source:6} searched  {span(gap, 1):>17} {span(corr, 2):>15} {sum(rises):7}")

        if name == "see-two":
            shown = np.array([row[7:] for row in rows if row[1] == "true" and row[0] == name], float)
            print("\n  true sizes, ten starts, gap in dB\n  after round  " + "".join(f"{r:7}" for r in SHOWN))
            print("  lowest       " + "".join(f"{v:7.1f}" for v in shown.min(0)) + "\n  highest      " + "".join(f"{v:7.1f}" for v in shown.max(0)))
            for label, options in (("fast version, momentum 0.99", {"momentum": 0.99}), ("no second window", {"rebuild": without_second_window})):
                runs = [griffin_lim(true, len(x), seed, **options)[1] for seed in SEEDS]
                rises = [int((np.diff(g) > 1e-9).sum()) for g in runs]
                print(f"  {label}: {span([g[-1] for g in runs], 1)} at the end\n    rises per start {rises}")
                rows += [[name, "true", label, seed, g[-1], "", r] + [g[i - 1] for i in SHOWN] for seed, g, r in zip(SEEDS, runs, rises)]
            print()
    with open("griffin_lim_clip.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["clip", "magnitudes", "angles", "seed", "gap_to_true_db", "correlation", "rises"] + [f"gap_{r}" for r in SHOWN])
        out.writerows(rows)
