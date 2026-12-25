"""Fit one scorer to 1,000 comparisons of the clerks' answers, and look at it."""
import numpy as np

from phone import (ANSWERS, COUNT, INDEX, R, REF, WORDS, agreements, as_gain, ask, fit, kl, text, tilt)

rng = np.random.default_rng(8000)
first, second, won = ask(rng, REF, 1000)
psi = fit(COUNT, first, second, won)
score = as_gain(COUNT @ psi)
liked = as_gain(R)

if __name__ == "__main__":
    print("points per word:", ", ".join("%s %.2f" % (w, p) for w, p in zip(WORDS, psi)))
    print("fresh pairs of the clerks' answers: same order as the callers' taste %.3f" % agreements(REF, score)[0])
    print("%-29s %8s %7s %6s" % ("answer", "chance", "scorer", "liked"))
    for answer in ("yes", "until eight", "yes open until eight", "yes until eight welcome", "until until", "until until until until until"):
        i = INDEX[tuple(map(WORDS.index, answer.split()))]
        print("%-29s %8.2g %7.2f %6.2f" % (answer, REF[i], score[i], liked[i]))
    print("the scorer's favourite of all %d answers: %s" % (len(ANSWERS), text(score.argmax())))
    print("%6s %9s %9s %5s  %s" % ("leash", "promised", "received", "KL", "likeliest answers"))
    for tau_ref in (1e6, 2, 1, 0.5, 0.25, 0.1):
        p = tilt(score, tau_ref)[0]
        top = ", ".join("%s (%.2f)" % (text(i), p[i]) for i in np.argsort(-p)[:2])
        print("%6s %9.2f %9.2f %5.2f  %s" % ("clerks" if tau_ref > 100 else tau_ref, p @ score + 0.0, p @ liked + 0.0, kl(p), top))
