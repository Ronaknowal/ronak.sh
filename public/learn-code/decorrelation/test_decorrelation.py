"""python -m pytest -q test_decorrelation.py   or   python test_decorrelation.py"""
import json
import pathlib

import numpy as np
import torch

import by_hand
from cases import Cases, office
from losses import barlow_terms, barlow_twins, cross_correlation, infonce, vicreg, vicreg_terms
from networks import encode, start, train
from rivals import fit_cca, measurements

HERE = pathlib.Path(__file__).parent


def test_hand_trace_and_the_loss_agree():
    a, b = torch.tensor(by_hand.desk), torch.tensor(by_hand.store)
    C = cross_correlation(a, b).numpy()
    assert np.allclose(C, [[.8, 0], [-.4, 1]], atol=1e-4) and np.allclose(C, by_hand.table(by_hand.desk, by_hand.store), atol=1e-4)
    assert abs(float(barlow_twins(a, b, .1)) * 2 - .056) < 1e-3                    # the code divides by the width


def test_vicreg_terms_against_numpy():
    rng = np.random.default_rng(0)
    a, b = rng.normal(0, .7, (50, 5)), rng.normal(0, .7, (50, 5))
    agree, vary, unlike = [float(t) for t in vicreg_terms(torch.tensor(a), torch.tensor(b))]
    assert abs(agree - ((a - b) ** 2).mean()) < 1e-9
    assert abs(vary - sum(np.maximum(0, 1 - np.sqrt(z.var(0, ddof=1) + 1e-4)).mean() / 2 for z in (a, b))) < 1e-9
    squares = lambda z: (np.cov(z.T) ** 2).sum() - (np.diag(np.cov(z.T)) ** 2).sum()
    assert abs(unlike - (squares(a) + squares(b)) / 5) < 1e-9


def test_what_each_term_forgives():
    z = torch.randn(4000, 4, generator=torch.Generator().manual_seed(1))
    same, copies = torch.ones(100, 4) * 3, z[:, :1].repeat(1, 4) * 1.1
    assert float(vicreg_terms(same, same)[0]) == 0 and float(vicreg_terms(same, same)[2]) < 1e-9 and float(vicreg_terms(same, same)[1]) > .9
    a, v, u = vicreg_terms(copies, copies)
    assert a == 0 and v == 0 and u > 5
    assert abs(float(barlow_terms(same, same)[0]) - 1) < 1e-6                       # a constant output costs 1, not 0


def test_infonce_against_a_loop():
    g = torch.Generator().manual_seed(2)
    a, b = torch.randn(6, 3, generator=g), torch.randn(6, 3, generator=g)
    z = torch.nn.functional.normalize(torch.cat([a, b]), dim=1)
    total = 0
    for i in range(12):
        s = torch.exp(z @ z[i] / .2)
        total -= torch.log(s[(i + 6) % 12] / (s.sum() - s[i]))
    assert abs(float(infonce(a, b, .2)) - float(total) / 12) < 1e-5


def test_networks_side_by_side_do_not_mix():
    pool = office(5, cases=60, photographs=3, labelled=10, asked=10)["pool"]
    runs = [("vicreg", (1., 1., 1.), .001, 1e-4), ("barlow", (1., .05, 0.), .003, 0.), ("infonce", (.1, 0., 0.), .001, 1e-4)]
    together, _ = train(pool, runs, 8, 3, steps=5, batch=16)
    for i, r in enumerate(runs):
        alone, _ = train(pool, [r], 8, 3, steps=5, batch=16)
        assert all(torch.allclose(p[i], q[0], atol=1e-5) for p, q in zip(together, alone))


def test_same_start_for_every_width():
    assert all(torch.equal(a, b) for a, b in zip(start(4, 2, 8)[:6], start(4, 2, 512)[:6]))
    x = torch.randn(3, 768)
    assert encode(x.expand(2, -1, -1), start(4, 2, 8), 0.).shape == (2, 3, 64)


def test_cca_finds_a_shared_direction():
    rng = np.random.default_rng(0)
    shared = rng.normal(size=(3000, 1, 1))
    pool = np.concatenate([.9 ** .5 * shared + .1 ** .5 * rng.normal(size=(3000, 2, 1)), rng.normal(size=(3000, 2, 3))], 2)
    _, W, r = fit_cca(pool, 1e-6)
    assert abs(r[0] - .9) < .02 and abs(W[0, 0]) > 20 * abs(W[1:, 0]).max() and abs(r[1]) < .06


def test_pictures_and_measurements():
    a, b = office(5, cases=20, photographs=2, labelled=300, asked=300), Cases(3, 1)
    assert a["pool"].shape == (20, 2, 768) and b.photograph(np.arange(3), np.random.default_rng(0)).dtype == np.float32
    m, has = measurements(a["test"]["x"]), a["test"]["has"]
    assert m.shape == (300, 8) and np.abs(np.corrcoef(m[:, 0], has[:, 0])[0, 1]) > .8


def test_saved_answers_give_the_saved_scores():
    if not (HERE / "results.json").exists():
        return
    R, A = json.loads((HERE / "results.json").read_text()), np.load(HERE / "answers.npz")
    for name in R:
        for i, n in enumerate(range(1000, 1010)):
            right = A[f"{n}|{name}|few"].astype(int)                               # property x asked photograph, of 20 draws
            assert abs(right.mean() / 20 - R[name]["few"][i]) < 1e-4, name


def test_saved_tuning_scores_give_the_chosen_settings():
    a, b = [json.loads((HERE / f"tuning-{n}.json").read_text()) for n in (110, 111)]
    chosen, best = json.loads((HERE / "chosen.json").read_text()), {}
    assert a.keys() == b.keys()
    for k in a:
        key, name, *setting = k.split("|")
        if (key, name) not in best or a[k] + b[k] > best[key, name][0]:
            best[key, name] = a[k] + b[k], json.loads(setting[0]) if len(setting) == 1 else [float(x) for x in setting]
    for part in chosen.values():
        for key, group in part.items():
            for name, setting in group.items():
                assert best.pop((key, name))[1] == setting, (key, name)
    assert not best


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"):
            test(); print("ok  ", name)
