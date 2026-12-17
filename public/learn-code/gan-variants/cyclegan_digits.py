"""CycleGAN on 8x8 digits, with unpaired domains.

Domain X: 750 training digits as written. Domain Y: the other 750 training digits after a
change: a quarter turn, or thicker strokes. No digit appears in both domains, so the data
are unpaired. Two generators (G: X -> Y, F: Y -> X) and two discriminators are trained with
the least-squares adversarial loss of Zhu et al. (2017), with and without the cycle loss.

  A  quarter turn, fully connected generators, lambda = 0 and lambda = 10
  B  thicker strokes, convolutional generators, lambda = 0 and lambda = 10
  C  quarter turn, convolutional generators, lambda = 10

Every translation is judged on the 297 held-out digits, whose true translations are known
(turn or thicken them), but the training never sees a pair.
Writes cyclegan.json for the lesson. Run time: about twenty minutes on a laptop CPU.
"""
import numpy as np
import torch
import torch.nn as nn
from scipy.ndimage import grey_dilation

from variants_common import digit_classifier, load_digits_split, to_counts, write_json

torch.set_num_threads(1)
images, labels, train, held = load_digits_split()
domain_x, domain_y = train[:750], train[750:]

CHANGES = {
    "turn": (lambda im: np.rot90(im, 1, axes=(1, 2)).copy(), lambda im: np.rot90(im, -1, axes=(1, 2)).copy()),
    "thicken": (lambda im: grey_dilation(im, size=(1, 2, 2)), None),
}


def dense_generator():
    return nn.Sequential(nn.Flatten(), nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 128), nn.ReLU(),
                         nn.Linear(128, 64), nn.Tanh(), nn.Unflatten(1, (1, 8, 8)))


def conv_generator():
    """Three 3x3 convolutions: every output pixel sees only a 7x7 neighbourhood."""
    return nn.Sequential(nn.Conv2d(1, 32, 3, 1, 1), nn.ReLU(), nn.Conv2d(32, 32, 3, 1, 1), nn.ReLU(),
                         nn.Conv2d(32, 1, 3, 1, 1), nn.Tanh())


def discriminator():
    return nn.Sequential(nn.Flatten(), nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 128), nn.ReLU(), nn.Linear(128, 1))


def train_cyclegan(change, make_generator, lam, steps=4000, seed=0):
    torch.manual_seed(seed)
    gen = torch.Generator().manual_seed(seed)
    forward_change = CHANGES[change][0]
    xs = torch.tensor(images[domain_x][:, None])
    ys = torch.tensor(forward_change(images[domain_y])[:, None])
    G, F, D_x, D_y = make_generator(), make_generator(), discriminator(), discriminator()
    opt_g = torch.optim.Adam(list(G.parameters()) + list(F.parameters()), 1e-3, betas=(0.5, 0.999))
    opt_d = torch.optim.Adam(list(D_x.parameters()) + list(D_y.parameters()), 1e-3, betas=(0.5, 0.999))
    for _ in range(steps):
        x = xs[torch.randint(0, 750, (64,), generator=gen)]
        y = ys[torch.randint(0, 750, (64,), generator=gen)]       # a different, unrelated batch
        fake_y, fake_x = G(x), F(y)
        # least-squares discriminators: real -> 1, generated -> 0
        loss_d = ((D_y(y) - 1) ** 2).mean() + (D_y(fake_y.detach()) ** 2).mean() \
            + ((D_x(x) - 1) ** 2).mean() + (D_x(fake_x.detach()) ** 2).mean()
        opt_d.zero_grad()
        (0.5 * loss_d).backward()
        opt_d.step()
        adversarial = ((D_y(fake_y) - 1) ** 2).mean() + ((D_x(fake_x) - 1) ** 2).mean()
        cycle = (F(fake_y) - x).abs().mean() + (G(fake_x) - y).abs().mean()   # x -> y -> x and y -> x -> y
        opt_g.zero_grad()
        (adversarial + lam * cycle).backward()
        opt_g.step()
    return G, F


def evaluate(change, G, F, reader):
    forward_change, undo = CHANGES[change]
    with torch.no_grad():
        x = torch.tensor(images[held][:, None])
        out = G(x).numpy()[:, 0]
        back = F(G(x)).numpy()[:, 0]
    readable = undo(out) if undo else out
    pred = reader.predict(readable.reshape(len(out), -1))
    return out, back, {
        "cycle": float(np.abs(back - images[held]).mean()),
        "truth": float(np.abs(out - forward_change(images[held])).mean()),
        "kept": float(np.mean(pred == labels[held])),
        "pred": pred,
    }


plain_reader = digit_classifier(images[train], labels[train])
thick_reader = digit_classifier(CHANGES["thicken"][0](images[train]), labels[train])
print("Reader accuracy on held-out digits: as written %.3f, thickened %.3f" % (
    plain_reader.score(images[held].reshape(len(held), -1), labels[held]),
    thick_reader.score(CHANGES["thicken"][0](images[held]).reshape(len(held), -1), labels[held])))
print("\nrun  change    generators       lambda   cycle error   error against true translation   digit kept")
examples = np.array([int(np.flatnonzero(labels[held] == d)[0]) for d in range(10)])
saved = {"inputs": to_counts(images[held][examples]).tolist(), "labels": labels[held][examples].tolist(), "runs": []}
runs = [("A", "turn", "fully connected", dense_generator, 0.0), ("A", "turn", "fully connected", dense_generator, 10.0),
        ("B", "thicken", "convolutional", conv_generator, 0.0), ("B", "thicken", "convolutional", conv_generator, 10.0),
        ("C", "turn", "convolutional", conv_generator, 10.0)]
for tag, change, kind, maker, lam in runs:
    G, F = train_cyclegan(change, maker, lam)
    reader = thick_reader if change == "thicken" else plain_reader
    out, back, m = evaluate(change, G, F, reader)
    print(f"{tag}    {change:8s}  {kind:15s}  {lam:6.0f}   {m['cycle']:11.3f}   {m['truth']:30.3f}   {m['kept']:10.3f}")
    becomes = [int(np.bincount(m["pred"][labels[held] == d], minlength=10).argmax()) for d in range(10)]
    print(f"     each digit is most often read as: " + "  ".join(f"{d}->{b}" for d, b in enumerate(becomes)))
    saved["runs"].append({"tag": tag, "change": change, "generators": kind, "lam": lam, "cycle": m["cycle"],
                          "truth": m["truth"], "kept": m["kept"], "becomes": becomes,
                          "outputs": to_counts(out[examples]).tolist(), "back": to_counts(back[examples]).tolist()})
write_json("cyclegan.json", saved)
print("\nWrote cyclegan.json")
