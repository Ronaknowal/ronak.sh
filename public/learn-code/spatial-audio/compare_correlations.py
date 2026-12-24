"""Plain correlation against PHAT, for two sounds, three places and two strengths of microphone noise.

The cases, the room and the seeds were fixed before the first run. That run cut the pieces out hard.
The taper was added afterwards, so both ways are computed here from the same sounds.
Takes one to two minutes; prints a table, and saves it and every single answer.
"""
import csv
import numpy as np
from microphone_line import SOUND, direction

RATE, SPACING, SAMPLES = 16000, 0.2, 2048
SEEDS, PER_SEED = 5, 40
ROOM = np.array([6.0, 4.0, 3.0])          # metres
CENTRE, DISTANCE = np.array([2.5, 1.2, 1.4]), 2.0
WALL = 0.8                                # share of the pressure that each wall, the floor and the ceiling return
SECONDS = 0.15                            # reflections up to this delay


def copies(source, place):
    """Mirror images of the source and the factor of each one."""
    if place == "open air":
        return source[None], np.ones(1)
    if place == "one reflection":
        return np.array([source, source * [1, 1, -1]]), np.array([1, WALL])
    reach = [int(SECONDS * SOUND / (2 * side)) + 1 for side in ROOM]
    k = np.stack(np.meshgrid(*[np.arange(-r, r + 1) for r in reach], indexing="ij"), -1).reshape(-1, 1, 3)
    flip = np.stack(np.meshgrid([0, 1], [0, 1], [0, 1], indexing="ij"), -1).reshape(1, -1, 3)
    where = (1 - 2 * flip) * source + 2 * k * ROOM
    bounces = (np.abs(k - flip) + np.abs(k)).sum(-1)
    return where.reshape(-1, 3), (WALL ** bounces).ravel()


def response(images, factors, microphone):
    """What a click at the source becomes at the microphone, with delays between samples kept."""
    far = np.linalg.norm(images - microphone, axis=1)
    use = far < SECONDS * SOUND
    at, size = far[use] / SOUND * RATE, factors[use] / far[use]
    h, near = np.zeros(int(SECONDS * RATE) + 64), np.arange(-20, 21)
    first = np.round(at).astype(int)
    d = first[:, None] + near - at[:, None]
    np.add.at(h, first[:, None] + near + 20, size[:, None] * np.sinc(d) * (0.5 + 0.5 * np.cos(np.pi * d / 21)))
    return h


def make(kind, n, rng):
    noise = rng.standard_normal(n)
    if kind == "low-heavy":
        f = np.fft.rfftfreq(n, 1 / RATE)
        noise = np.fft.irfft(np.fft.rfft(noise) / (1 + (f / 500) ** 2), n)
    return noise


if __name__ == "__main__":
    mics = CENTRE + np.array([[0, SPACING / 2, 0], [0, -SPACING / 2, 0]])      # x ahead, y to the left
    cases = [(s, p, q) for s in ("flat", "low-heavy") for p in ("open air", "one reflection", "room") for q in (-30, 6)]
    ways_to_do_it = [(taper, phat) for taper in (True, False) for phat in (False, True)]
    answers = []
    for seed in range(SEEDS):
        rng = np.random.default_rng(seed)
        for trial in range(PER_SEED):
            truth = rng.uniform(-60, 60)
            source = CENTRE + DISTANCE * np.array([np.cos(np.radians(truth)), np.sin(np.radians(truth)), 0])
            sounds = {kind: make(kind, SAMPLES + 4000, rng) for kind in ("flat", "low-heavy")}
            hiss = rng.standard_normal((2, SAMPLES))
            for place in ("open air", "one reflection", "room"):
                ways = [response(*copies(source, place), m) for m in mics]
                for kind, sound in sounds.items():
                    n = len(sound) + len(ways[0])
                    heard = np.array([np.fft.irfft(np.fft.rfft(sound, n) * np.fft.rfft(h, n), n)[3500:3500 + SAMPLES] for h in ways])
                    for strength in (-30, 6):
                        x = heard + hiss * np.sqrt((heard ** 2).mean() * 10 ** (strength / 10))
                        found = [direction(*x, SPACING, RATE, phat, taper=taper) for taper, phat in ways_to_do_it]
                        answers.append([kind, place, strength, seed, trial, truth, *found])
    total = SEEDS * PER_SEED
    print(f"{total} directions between -60 and 60 degrees; microphones {SPACING} m apart; {SAMPLES} samples at {RATE} per second")
    print("                                    tapered                               cut hard")
    print("                             mic    middle error,      within 10          middle error,      within 10")
    print("sound      place           noise    plain    PHAT    plain  PHAT          plain    PHAT    plain  PHAT")
    names = [f"{'tapered' if taper else 'cut'}_{'phat' if phat else 'plain'}" for taper, phat in ways_to_do_it]
    with open("compare_correlations.csv", "w", newline="") as file:
        table = csv.writer(file)
        table.writerow(["sound", "place", "noise_db", *("median_" + v for v in names), *("within10_" + v for v in names), "trials"])
        for case in cases:
            rows = np.array([a[5:] for a in answers if tuple(a[:3]) == case])
            errors = np.abs(rows[:, 1:] - rows[:, :1])
            m, c = np.median(errors, axis=0), (errors <= 10).sum(axis=0)
            print(f"{case[0]:10s} {case[1]:15s} {case[2]:+4d} {m[0]:8.2f} {m[1]:7.2f} {c[0]:8d} {c[1]:5d}"
                  f" {m[2]:14.2f} {m[3]:7.2f} {c[2]:8d} {c[3]:5d}")
            table.writerow([*case, *m.round(3), *c, total])
    with open("compare_answers.csv", "w", newline="") as file:
        table = csv.writer(file)
        table.writerow(["sound", "place", "noise_db", "seed", "trial", "true_degrees", *names])
        table.writerows([*a[:5], *(round(float(v), 3) for v in a[5:])] for a in answers)
