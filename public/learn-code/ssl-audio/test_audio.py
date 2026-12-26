"""Checks of the parts that can go wrong quietly.   python test_audio.py   (PyTorch on the processor, under a minute)"""
import numpy as np, torch, tapes
from holes import holes as draw, mean_run, start_chance
from listener import BLANK, edits, error, hear, holes, lin, name_loss, stack, start
from prepare import best_shift, hand_rule, shift, straighten, tell

torch.set_num_threads(1); torch.manual_seed(0); rng = np.random.default_rng(0)
# holes: the share and the mean run agree with the formulas, in both programs
for M in (1, 8):
    h = draw(rng, 200, 2000, M, .5); runs = (np.diff(h.astype(int), axis=1) == 1).sum() + h[:, 0].sum()
    assert abs(h.mean() - .5) < .01 and abs(h.sum() / runs / mean_run(.5, M) - 1) < .03
    assert abs(holes(1, 400, 1000, 'cpu', M, .5).float().mean() - .5) < .01
# nothing of a hidden frame reaches the network: other content in the hole, same answer
p = stack([start(1, 50)], 'cpu'); x = torch.randn(1, 2, 60, 24); m = holes(1, 2, 60, 'cpu', 8, .5); z = torch.where(m[..., None], torch.randn_like(x) * 9, x)
with torch.no_grad(): assert torch.equal(hear(x, p, m), hear(z, p, m)) and not torch.equal(hear(x, p), hear(z, p))
# the loss looks at the holes only
a, n = torch.randn(1, 2, 60, 50), torch.randint(50, (1, 2, 60)); b = torch.where(m[..., None], a, a + 3 * torch.randn_like(a)); assert torch.allclose(name_loss(a, n, m), name_loss(b, n, m))
# networks side by side equal networks alone
two = stack([start(1, 50), start(2, 50)], 'cpu')
with torch.no_grad(): assert torch.allclose(hear(x.expand(2, -1, -1, -1), two)[1:], hear(x, stack([start(2, 50)], 'cpu')), atol=1e-5)
# edits, joined repeats, dropped blanks
assert edits([1, 2, 3], [1, 3]) == 1 and edits([], [1, 2]) == 2 and edits([1, 2], [2, 1]) == 2
assert error(np.array([[1, 1, BLANK, 1, 2]]), [[1, 1, 2]]) == 0
# names: the small case of the lesson; splitting at random changes nothing
name, sound = [np.repeat(q.ravel(), [90, 10, 10, 90]) for q in np.indices((2, 2))]
assert abs(tell(name, sound) - .531) < 5e-4 and abs(tell(name + 2 * (np.arange(200) % 2), sound) - .531) < 5e-4
# the hand rule: a recording that was moved up by one band gets a shift that is one band larger
x = tapes.even_out(tapes.tapes(3, tapes.language(np.random.default_rng(3)), 25, 25, 1)[0]); c = hand_rule(x); k = best_shift(x, c)
moved = best_shift(np.stack([shift(q, -1.) for q in x]), c); assert np.abs((moved - k) * .5 - 1).mean() < .4, (moved - k) * .5
# three groups of speakers never share a person
v = [tapes.tapes(3, tapes.language(np.random.default_rng(3)), 5, 5, part)[3]['stretch'] for part in (1, 2, 3)]; assert len(np.unique(np.concatenate(v))) == 15
print('all checks passed')
