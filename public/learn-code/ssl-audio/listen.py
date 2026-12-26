"""The whole route in one small run: tapes, names, listening with holes, then learning to write. Needs PyTorch, no card, some minutes.

It is a shortened copy of the experiment (a third of the tapes, far fewer steps), made to be read and changed.
The numbers of the lesson come from study.py."""
import numpy as np, torch, tapes
from listener import Adam, SCALE, ctc, error, hear, holes, lin, name_loss, rows_of, stack, start
from prepare import heaps, near

SEED, HOUR, WRITTEN, LISTEN, TUNE, B = 5, 500, 100, 600, 500, 8
torch.manual_seed(SEED); torch.set_num_threads(1)
language = tapes.language(np.random.default_rng(SEED))
x, y, _, _ = tapes.tapes(SEED, language, 40, HOUR, 1); x = tapes.even_out(x)              # the box of tapes
new, truth, _, _ = tapes.tapes(SEED, language, 20, 100, 3); new = tapes.even_out(new)      # twenty people who are on no tape
names = near(x.reshape(-1, 24), heaps(x.reshape(-1, 24), 50, SEED, most=20000))[0].reshape(y.shape)
X, N, NEW = torch.tensor(x)[None], torch.tensor(names)[None], torch.tensor(new)[None]


def train(p, steps, rate, loss_of):
    o = Adam(p, torch.tensor([rate])); total = []
    for i in range(steps):
        loss = loss_of(p); (loss.sum() * SCALE).backward(); total.append(loss.item())
        o.step(min(1, 10 * (i + 1) / steps) * min(1, 2 * (1 - i / steps)))
    return np.mean(total[:20]), np.mean(total[-50:])


def listen(p):
    """Hide half of the frames, ask for their names. Nobody's writing is used."""
    j = torch.randint(HOUR, (B,)); hidden = holes(1, B, tapes.FRAMES, 'cpu', 1, .5)
    return name_loss(lin(hear(X[:, j], p, hidden), p, 'answer'), N[:, j], hidden)


rows = rows_of(y[:WRITTEN]); longest = max(map(len, rows))
R = torch.tensor([r + [0] * (longest - len(r)) for r in rows]); count = torch.tensor([len(r) for r in rows])


def write(p):
    """Rows of sounds without times, for the written recordings only."""
    j = torch.randint(WRITTEN, (B,)); hidden = holes(1, B, tapes.FRAMES, 'cpu', 8, .15)
    return ctc(lin(hear(X[:, j], p, hidden, .1), p, 'o'), R[j][None], count[j][None])


def learn_to_write(p):
    p = stack([p | {'o.w': torch.zeros(1, 128, 13), 'o.b': torch.zeros(1, 1, 13)}], 'cpu'); train(p, TUNE, 2e-3, write)
    with torch.no_grad(): return error(lin(hear(NEW, p), p, 'o')[0].argmax(-1), rows_of(truth))


fresh = start(SEED, 50)
listener = stack([fresh], 'cpu'); first, last = train(listener, LISTEN, 2e-3, listen)
print(f'loss of the names in the holes: {first:.2f} at the start (a blind guess: {np.log(50):.2f}), {last:.2f} at the end')
print(f'{WRITTEN} written recordings, edits per sound for new speakers:')
print(f'  only the written recordings  {learn_to_write(fresh):.3f}')
print(f'  listened first               {learn_to_write(listener.single(0)):.3f}')
