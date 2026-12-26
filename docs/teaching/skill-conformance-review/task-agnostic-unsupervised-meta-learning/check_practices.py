"""python -B check_practices.py : checks of practice answers, kept out of the published programs.
Practice 3: the two chances asked for. Practice 4: the test its solution proposes, run on the dealer of cards.py and on the faulty body."""
import sys
from pathlib import Path
import numpy as np
CODE = Path(__file__).resolve().parents[4] / "public/learn-code/unsup-meta"
sys.path.insert(0, str(CODE))
from crockery import Garden
from formula import whiten
from cards import deal_by_copies, loss_and_gradient
from hand import all_different

# practice 3: 60 speakers with 5 messages, cards of 6; and 30 speakers with 10 messages
assert abs(all_different(60, 5, 6) - .812) < 5e-4 and abs(all_different(30, 10, 6) - .617) < 5e-4

# practice 4: a change that changes nothing gives a loss near 0 with a large enough map; the faulty body (copy of another piece) stays above 1
r = np.random.default_rng(0); a = Garden(7)
ex, qu = deal_by_copies(np.random.default_rng(3), a.x0, lambda rr, v: v)()
big = 3 * whiten(a.x0)[None]
good = loss_and_gradient(big, ex[None], qu[None])[0][0]
i, j = r.integers(2400, size=(16, 5)), r.integers(2400, size=(16, 5))
faulty = loss_and_gradient(big, a.x0[i][None], a.x0[j][None])[0][0]
assert good < 1e-6 and faulty > 1, (good, faulty)
print("practice checks passed", round(float(good), 9), round(float(faulty), 3))
