"""Checks of the networks, the holes and the answer sheets. Run: python test_mae.py"""
import hashlib
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

import mats, study, targets
from mae import Decoder, Encoder, hole_loss, random_mask, take

torch.set_num_threads(1)
HERE = Path(__file__).parent


def test_parts_of_a_mat():
    m = mats.make_mats(3000, 5)
    assert abs((m["lamp"] ** 2).mean() / mats.lamp_variance() - 1) < 0.05
    assert abs((m["weave"] ** 2).mean() / (mats.WEAVE**2 / 2) - 1) < 0.02
    dark = mats.make_mats(3000, 5, lamp=0)                       # same mats, lamp off, nothing else touched
    assert np.abs(dark["x"] - (m["x"] - m["lamp"])).max() < 1e-6 and (dark["kind"] == m["kind"]).all()


def test_patches_keep_their_place():
    x = np.arange(1024.0).reshape(1, 32, 32)
    p = mats.patches(x)
    assert p[0, 9].tolist() == x[0, 4:8, 4:8].ravel().tolist()


def test_put_back():
    x = torch.randn(5, 64, 3)
    for r in (0.25, 0.5, 0.75, 0.9):
        keep, hidden, back = random_mask(torch.rand(5, 64), r)
        assert torch.equal(take(torch.cat([take(x, keep), take(x, hidden)], 1), back), x)
        assert keep.shape[1] == round(64 * (1 - r))


def test_hidden_patches_stay_hidden():
    x, enc, dec = torch.randn(3, 64, 16), Encoder(), Decoder()
    keep, hidden, back = random_mask(torch.rand(3, 64), 0.75)
    y = x.clone(); y.scatter_(1, hidden[..., None].expand(-1, -1, 16), 9.0)
    assert torch.equal(enc(x, keep), enc(y, keep))
    out = dec(enc(x, keep), back); out.retain_grad(); hole_loss(out, x, hidden).backward()
    assert take(out.grad, keep).abs().max() == 0 and take(out.grad, hidden).abs().min() > 0


def test_a_lane_is_the_readable_network():
    lanes = study.Lanes([3, 4], 16, "cpu")
    x, noise = torch.randn(2, 5, 64, 16), torch.rand(2, 5, 64)
    order = noise.argsort(-1)
    w = lanes.weights(lanes.flat)
    out = study.decode(w, lanes.place[1], study.encode(w, lanes.place[0], x, order[..., :32]), order.argsort(-1))
    for v, seed in enumerate((3, 4)):
        torch.manual_seed(seed); enc, dec = Encoder(), Decoder()
        keep, hidden, back = random_mask(noise[v], 0.5)
        assert torch.allclose(dec(enc(x[v], keep), back), out[v], atol=1e-5)
        e, d = lanes.one(v)
        assert torch.allclose(d(e(x[v], keep), back), out[v], atol=1e-5)


def test_our_adamw_is_the_usual_one():
    p = torch.nn.Parameter(torch.randn(1, 40)); mine = p.detach().clone()
    usual = torch.optim.AdamW([p], 1e-3, weight_decay=study.DECAY, eps=1e-8)
    ours = study.AdamW(mine, [1e-3])
    for t in range(30):
        g = torch.randn(1, 40); p.grad = g.clone()
        usual.param_groups[0]["lr"] = 1e-3 * min(1, (t + 1) / study.WARM_UP)
        usual.step(); ours.step(g)
    assert torch.allclose(p.detach(), mine, atol=1e-6)


def test_answer_sheets():
    p = torch.randn(7, 64, 16) * 3 + 5
    e = targets.evened_out(p)
    assert e.mean(-1).abs().max() < 1e-5 and (e.std(-1) - 1).abs().max() < 1e-3
    assert np.allclose(e.numpy(), mats.even_out(p.numpy()), atol=1e-4)
    words = torch.tensor([[0.0, 0], [10, 10]])
    assert targets.nearest_word(torch.tensor([[[1.0, 1], [9, 8]]]), words).tolist() == [[0, 1]]
    place_only = torch.randn(1, 64, 8).expand(20, -1, -1)         # features that ignore the picture
    assert targets.spread_at_a_place(place_only) < 1e-6 < place_only.std((0, 1)).mean()


def test_groups_and_pauses(tmp=None):
    """Arms trained together equal arms trained alone, and a paused training goes on as if nothing had happened."""
    import tempfile, types
    real, sizes = study.time, study.PARTS
    study.PARTS = dict(unlabelled=(1, 100), labelled=(2, 40), validation=(3, 20), test=(4, 20))
    arms = lambda: [study.arm("raw", [1]), study.arm("words-raw", [1], words=[8]), study.arm("copy", [1], pictures="no-lamp")]
    run = lambda what, out, **more: study.train(what, steps=200, batch=2, read_at=(200,), out=out, device="cpu", **more)
    try:
        with tempfile.TemporaryDirectory() as a, tempfile.TemporaryDirectory() as b, tempfile.TemporaryDirectory() as c:
            whole = run(arms(), a)[0].flat.detach()
            alone = run(arms()[1:2], b)[0].flat.detach()
            assert torch.allclose(whole[1], alone[0], atol=1e-6)
            asked = [0]
            def late():
                asked[0] += 1
                return real.time() + (1e6 if asked[0] > 3 else 0)
            study.time = types.SimpleNamespace(time=late)
            assert run(arms(), c, minutes=60) is None      # stops after 100 steps
            study.time = real
            assert torch.equal(run(arms(), c)[0].flat.detach(), whole)
    finally:
        study.time, study.PARTS = real, sizes


def test_ruler_is_the_shared_one():
    same = lambda f, want: hashlib.sha256((HERE / f).read_bytes()).hexdigest() == want
    assert same("ssl_eval.py", "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4")
    assert same("test_ssl_eval.py", "0f729d3a915eede443efffdc235bbc7ba3013dc43173ffb728b5b87eef455ede")


if __name__ == "__main__":
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check(); print("ok", name[5:].replace("_", " "))
