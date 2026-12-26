"""python -B test_table_reader.py : small checks, a few seconds, no graphics card needed."""
import numpy as np
import torch
import carts as C
import rivals as R
from reader import Readers

dice = np.random.default_rng(3)
table, share = C.tiny_table()
ringing = lambda n: np.tile([[[1., 0.]]], (1, n, 1))


def test_exact_share_by_hand():
    for n, value in ((0, .6), (1, .7833), (2, .8426), (6, .8942)):
        assert abs(C.exact_share(table, share, ringing(n), np.ones((1, n), int), ringing(1))[0, 0] - value) < 1e-4


def test_exact_share_is_the_best_forecast():
    x, y = C.draw(dice, C.BOTH, 400, 32)
    t = x[:, :12], y[:, :12], x[:, 12:]
    best = C.log_score(C.exact_share(*C.rule_table(C.BOTH), *t), y[:, 12:]).mean()
    for other in (R.share_of_sweet(*t), R.near(*t, .4, .3), R.logistic(*t, .14)):
        assert best > C.log_score(other, y[:, 12:]).mean()


def reader(blank, x, y, asked):
    net = Readers([4])
    net.w["answer.w"] += torch.randn(64, 1, generator=torch.Generator().manual_seed(1))     # it starts at 0: the same answer to everything
    f = lambda v: torch.tensor(v, dtype=torch.float32)[None]
    return net(f(x), f(y), f(asked), torch.tensor([float(blank)]))[0].numpy()


def test_order_and_company_do_not_matter():
    x, y = C.draw(dice, C.BOTH, 1, 30)
    p, order = reader(True, x[:, :12], y[:, :12], x[:, 12:]), dice.permutation(12)
    assert np.abs(p - reader(True, x[:, order], y[:, order], x[:, 12:])).max() < 1e-5
    assert np.abs(p[:, :1] - reader(True, x[:, :12], y[:, :12], x[:, 12:13])).max() < 1e-5


def test_equal_rows_need_the_blank_one():
    one, six = (lambda b: (reader(b, ringing(1), np.ones((1, 1)), ringing(1)), reader(b, ringing(6), np.ones((1, 6)), ringing(1))))(False)
    assert abs(one - six).max() < 1e-5
    one, six = (lambda b: (reader(b, ringing(1), np.ones((1, 1)), ringing(1)), reader(b, ringing(6), np.ones((1, 6)), ringing(1))))(True)
    assert abs(one - six).max() > 1e-4


for name, test in list(globals().items()):
    if name.startswith("test_"):
        test()
        print("passed", name)
