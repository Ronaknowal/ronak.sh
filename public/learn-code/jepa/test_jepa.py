"""Checks of the pictures, the holes, the networks and the measurements. Run: python test_jepa.py"""
import copy, hashlib, tempfile
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

import jepa, quilts, study
from holes import SHOWN, choose

torch.set_num_threads(1)
HERE = Path(__file__).parent


def test_only_the_sewing_differs():
    a, k = quilts.draw(50, 3); b, l = quilts.draw(50, 3, cut=False)
    assert (k == l).all() and np.allclose(a[:, :8, :8], b[:, :8, :8]) and not np.allclose(a[:, 8:, 8:], b[:, 8:, 8:])


def test_patches_keep_their_place():
    x = np.arange(1024.0).reshape(1, 32, 32)
    assert np.allclose(quilts.patches(x)[0, 9], x[0, 4:8, 4:8].ravel() / quilts.SCALE)


def test_holes():
    for how in ("blocks", "scattered"):
        order, asked = choose(500, torch.Generator().manual_seed(1), how)
        assert (order.sort(1).values == torch.arange(64)).all()
        assert not asked.gather(1, order[:, :SHOWN]).any() and asked.any(1).all()
    a, b = [choose(500, torch.Generator().manual_seed(1), how)[1].sum(1).float().mean() for how in ("blocks", "scattered")]
    assert abs(a - b) < 0.1


def test_what_is_hidden_stays_hidden():
    torch.manual_seed(0); x, enc = torch.randn(3, 64, 16), jepa.Encoder()
    order, _ = choose(3, torch.Generator().manual_seed(0)); shown = order[:, :SHOWN]
    y = torch.full_like(x, 9.0).scatter(1, shown[..., None].expand(-1, -1, 16), jepa.take(x, shown))
    assert torch.equal(enc(x, shown), enc(y, shown)) and not torch.allclose(enc(x), enc(y))


def test_not_told_where():
    torch.manual_seed(0); p = jepa.Predictor(told_where=False); order, _ = choose(2, torch.Generator().manual_seed(0))
    out = jepa.take(p(torch.randn(2, SHOWN, 64), order), order[:, SHOWN:])
    assert torch.allclose(out, out[:, :1].expand_as(out), atol=1e-5)               # one answer for all holes


def lanes_against_readable(target, without=None, how="blocks", steps=6):
    """Steps of one lane beside the same steps of the network in jepa.py."""
    lane = study.arm(target, [5], 1e-3, how, part=without)
    old = study.PARTS; study.PARTS = {k: (a, 80 * 64) for k, (a, _) in old.items()}
    try:
        start = study.load([("quilts", 5)], "cpu", True)["quilts", 5]
        with tempfile.TemporaryDirectory() as d:
            net, slow, _ = study.train(lane, steps, d, "cpu", clock=steps, small=True)
    finally:
        study.PARTS = old
    torch.manual_seed(5); enc, pre = jepa.Encoder(), jepa.Predictor(told_where=without != "told-where"); teacher = copy.deepcopy(enc)
    opt = torch.optim.AdamW([*enc.parameters(), *pre.parameters()], 1e-3, weight_decay=study.DECAY)
    g, h = torch.Generator().manual_seed(82), torch.Generator().manual_seed(10_005)
    rows = torch.randint(64, (50, 64), generator=g); order, asked = [z.view(50, 64, 64) for z in choose(3200, h, how)]
    m = 1.0 if target == "never-updated" else 0.0 if without in ("one-sided", "slow-copy") else study.MOMENTUM
    for t in range(steps):
        opt.param_groups[0]["lr"] = 1e-3 * (t + 1) / study.WARM_UP
        x = start["unlabelled"][rows[t]]
        if target in ("slow-copy", "never-updated") and without != "one-sided":
            jepa.step(enc, pre, teacher, opt, x, order[t], asked[t], SHOWN, m); continue
        out = pre(enc(x, order[t][:, :SHOWN]), order[t])
        wanted = {"brightness": lambda: x, "waves": lambda: start["scaled"][False](x), "waves-placed": lambda: start["scaled"][True](x),
                  "slow-copy": lambda: jepa.describe(enc, x)}[target]()
        loss = ((out[..., :wanted.shape[-1]] - wanted) ** 2).mean(-1)[asked[t]].mean()
        opt.zero_grad(); loss.backward()
        for p in pre.parameters():
            p.grad = torch.zeros_like(p) if p.grad is None else p.grad
        opt.step()
    w = net.weights(net.flat.detach())
    for k, v in enc.state_dict().items():
        assert torch.allclose(w["e." + k][0], v, atol=2e-5), (target, without, k)
    if target in ("slow-copy", "never-updated") and without != "one-sided":
        for k, v in teacher.state_dict().items():
            assert torch.allclose(net.weights(slow)["e." + k][0], v, atol=2e-5), ("target network", k)


def test_a_lane_is_the_readable_network():
    for target in study.TARGETS: lanes_against_readable(target)
    lanes_against_readable("slow-copy", how="scattered")
    for part in ("one-sided", "slow-copy", "told-where"): lanes_against_readable("slow-copy", part)


def test_waves():
    x = torch.tensor(quilts.patches(quilts.draw(300, 1)[0]))
    z = study.waves(x, True); back = torch.fft.irfft2(torch.complex(z[..., :12], z[..., 12:]).unflatten(-1, (4, 3)), s=(4, 4)).flatten(-2)
    assert torch.allclose(back, x, atol=1e-5)                                      # with their place nothing is lost
    row = torch.arange(4.0); a = torch.sin(torch.pi / 2 * row).repeat(4, 1).flatten()
    b = torch.sin(torch.pi / 2 * (row + 1)).repeat(4, 1).flatten()
    assert torch.allclose(study.waves(a, False), study.waves(b, False), atol=1e-5) and not torch.allclose(study.waves(a, True), study.waves(b, True), atol=1e-2)
    s = study.Scaled(x, True)(x); live = s.flatten(0, 1).std(0)
    assert ((live - 1).abs() < 0.05).logical_or(live == 0).all()


def test_what_it_holds():
    g = torch.Generator().manual_seed(0); r = lambda *s: torch.randn(*s, 200, generator=g)
    a = (r(8, 1, 1) * 1.0 + r(8, study.SEWINGS, 1) * 2.0 + r(8, study.SEWINGS, 4) * 1.0).reshape(-1, 20, 10)
    assert np.allclose(study.what_it_holds(a), [1 / 6, 4 / 6, 1 / 6], atol=0.04)
    x = torch.tensor(quilts.patches(quilts.draw(0, 3, sewings=study.SEWINGS)[0]))
    assert np.allclose(study.what_it_holds(x), [0, 1 / 3, 2 / 3], atol=0.03)


def test_spread():
    place_only = torch.randn(1, 64, 8).expand(20, -1, -1)
    assert study.spread_at_a_place(place_only) < 1e-6 < place_only.std((0, 1)).mean()


def test_ruler_is_the_shared_one():
    same = lambda f, want: hashlib.sha256((HERE / f).read_bytes()).hexdigest() == want
    assert same("ssl_eval.py", "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4")
    assert same("test_ssl_eval.py", "0f729d3a915eede443efffdc235bbc7ba3013dc43173ffb728b5b87eef455ede")


if __name__ == "__main__":
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check(); print("ok", name[5:].replace("_", " "))
