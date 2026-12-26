"""Checks for the programs of this lesson: python -m pytest test_contrastive.py (or python test_contrastive.py)"""
import copy
import hashlib
import itertools
import math
import tempfile
from pathlib import Path
import numpy as np
import torch
import torch.nn.functional as F
import contrast
import lineup
import study
from socks import Drawer


def test_line_up_loss_equals_adding_up_every_case():
    designs, e, candidates = 4, 0.2, 3
    ratio = lineup.best_ratio(designs, e)
    total = 0.0
    for x, y, *others in itertools.product(range(designs), repeat=2 + candidates - 1):
        p = 1 / designs * ((1 - e) if y == x else e / (designs - 1)) / designs ** len(others)
        r = [ratio if c == x else 1.0 for c in (y, *others)]
        total -= p * math.log2(r[0] / sum(r))
    assert abs(total - lineup.line_up_loss(candidates, ratio, designs=designs, e=e)) < 1e-12


def test_missing_part_is_a_kl_divergence():
    designs, e, candidates = 3, 0.2, 3
    ratio = {True: (1 - e) * designs, False: e / (designs - 1) * designs}
    kl = 0.0
    for x, *line in itertools.product(range(designs), repeat=1 + candidates):
        strangers_only = designs ** -(1 + candidates)
        mean_ratio = np.mean([ratio[c == x] for c in line])
        kl += strangers_only * mean_ratio * math.log2(mean_ratio)
    best = lineup.proves(candidates, lineup.best_ratio(designs, e), designs=designs, e=e)
    assert abs(best + kl - lineup.shared_bits(designs, e)) < 1e-12


def test_no_scorer_beats_the_best_one_and_none_passes_the_truth():
    best = lineup.best_ratio()
    for k in (2, 8, 64, 1024):
        top = lineup.proves(k, best)
        assert all(lineup.proves(k, r) < top for r in (1, 20, best / 2, best * 2, 5000))
        assert top < min(lineup.shared_bits(), math.log2(k))
    assert lineup.proves(256, best, lookalikes=False) > lineup.shared_bits()


def test_effective_strangers():
    assert abs(lineup.effective_strangers(lineup.shares([.9, .3, .3, .3], .1)) - 3) < 1e-12
    assert lineup.effective_strangers(lineup.shares([.9, .8, .1, .1], .01)) < 1.001


def test_push_is_the_share_over_tau():
    s = torch.tensor([[.8, .7, .5, .1, -.4]], dtype=torch.double, requires_grad=True)
    F.cross_entropy(s / .2, torch.tensor([0])).backward()
    p = lineup.shares(s.detach().numpy()[0], .2)
    np.testing.assert_allclose(s.grad.numpy()[0], np.r_[p[0] - 1, p[1:]] / .2, atol=1e-12)


def test_equal_outputs_give_the_log_of_the_candidates():
    z = torch.ones(8, 5)
    assert abs(contrast.simclr_loss(z, z, .1).item() - math.log(15)) < 1e-5
    assert abs(contrast.simclr_loss(z, z, .1, strangers=3).item() - math.log(4)) < 1e-5
    q = F.normalize(z, dim=1)
    assert abs(contrast.list_loss(z, q, F.normalize(torch.ones(20, 5), dim=1), .1).item() - math.log(21)) < 1e-5


def test_simclr_loss_by_hand():
    torch.manual_seed(0)
    a, b = torch.randn(4, 6, dtype=torch.double), torch.randn(4, 6, dtype=torch.double)
    z = F.normalize(torch.cat([a, b]), dim=1)
    hand = []
    for i in range(8):
        partner = (i + 4) % 8
        c = [math.exp(float(z[i] @ z[j]) / .3) for j in range(8) if j != i]
        hand.append(-math.log(math.exp(float(z[i] @ z[partner]) / .3) / sum(c)))
    assert abs(contrast.simclr_loss(a, b, .3).item() - np.mean(hand)) < 1e-10


def test_no_gradient_reaches_a_key():
    fast = torch.nn.Linear(6, 5)
    slow = copy.deepcopy(fast).requires_grad_(False)
    keys = F.normalize(torch.randn(12, 5), dim=1)
    key = F.normalize(slow(torch.randn(4, 6)), dim=1)
    contrast.list_loss(fast(torch.randn(4, 6)), key, keys, .1).backward()
    assert all(p.grad is None for p in slow.parameters()) and keys.grad is None
    assert fast.weight.grad.abs().sum() > 0


def test_slow_encoder_follows():
    fast, slow = torch.nn.Linear(3, 2), torch.nn.Linear(3, 2)
    want = .9 * slow.weight.detach() + .1 * fast.weight.detach()
    contrast.follow(slow, fast, .9)
    assert torch.allclose(slow.weight, want)


def test_views_are_two_photographs_of_one_pair():
    bank = torch.arange(50)[:, None, None] * 100. + torch.arange(contrast.SHOTS)[None, :, None]
    a, b = contrast.two_views(bank, 20, np.random.default_rng(0))
    assert (a // 100 == b // 100).all() and (a != b).all() and len(a.unique()) == 20


def test_drawer():
    d = Drawer(600, 3)
    x, lamp = d.view(np.arange(600), np.random.default_rng(0))
    assert x.shape == (600, 16, 16, 3) and len(set(d.design)) == 24
    y, _ = d.view(np.arange(600), np.random.default_rng(0))
    assert (x == y).all()


def test_every_saved_output_the_loss_sees_has_length_one():
    r = torch.Generator().manual_seed(0)
    data = {k: torch.rand(1, *n, 768, generator=r) for k, n in dict(bank=(140, 10), lab=(8, 10), val=(6,), test=(7,), test2=(7,)).items()}
    data |= dict(kind=torch.arange(140)[None] % 24, ylab=torch.zeros(1, 8, 3, dtype=torch.long))
    data = {k: v.to(study.D) for k, v in data.items()}
    for head in ("mlp", "linear", "none"):
        with tempfile.TemporaryDirectory() as folder:
            study.train("batch", data, study.grid([0], lr=[1e-3], tau=[0.1]), 2, head=head, save=folder + "/a")
            with np.load(next(Path(folder).glob("*.npz"))) as q:
                for name in ("zlab", "zval", "ztest"):
                    assert np.allclose(np.linalg.norm(q[name], axis=-1), 1, atol=1e-5), (head, name)


def test_shared_ruler_is_unchanged():
    data = Path(__file__).with_name("ssl_eval.py").read_bytes().replace(b"\r\n", b"\n")
    assert hashlib.sha256(data).hexdigest() == "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4"


if __name__ == "__main__":
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check()
            print("ok", name)
