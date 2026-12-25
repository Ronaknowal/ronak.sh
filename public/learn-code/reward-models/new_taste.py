"""Practice task 7: callers who want to hear the hour. An answer pays its 2 points only if it also says "until eight"."""
from collections import Counter

import numpy as np

import phone
from phone import COUNT, REF, REPEATS, ANSWERS, CLOSED, EIGHT, LENGTH, OPEN, UNTIL, WELCOME, YES, features, fit, text, tilt

has = COUNT > 0
hour = np.array([(UNTIL, EIGHT) in zip(a, a[1:]) for a in ANSWERS])
says_open = (has[:, YES] | has[:, OPEN]) & ~has[:, CLOSED]
NEW = (2.0 * (says_open & hour) + 1.5 * hour + 1.0 * has[:, WELCOME] - 3.0 * has[:, CLOSED] - REPEATS.sum(1) - 0.3 * LENGTH)

if __name__ == "__main__":
    phone.R = NEW                                                # `ask` looks this name up
    print("clerks %.2f, best %.2f: %s" % (REF @ NEW, NEW.max(), text(NEW.argmax())))
    for kind in ("words", "words+repeats", "hears more"):
        X, favourites, rows = features(kind), Counter(), []
        for seed in range(12000, 12030):
            score = X @ fit(X, *phone.ask(np.random.default_rng(seed), REF, 1000))
            top = score > score.max() - 1e-9
            favourites[text(score.argmax())] += 1
            rows.append([tilt(score, t)[0] @ NEW for t in (1, 0.5, 0.25, 0.1)] + [REF[top] @ NEW[top] / REF[top].sum()])
        gain = np.mean(rows, 0) - REF @ NEW
        print(f"{kind:14}", "gain at leash 1, 0.5, 0.25, 0.1, none:", " ".join("%.2f" % g for g in gain), " favourites:", favourites.most_common(2))
