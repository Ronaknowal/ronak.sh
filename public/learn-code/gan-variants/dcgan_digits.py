"""A DCGAN for 8x8 digits, and the same networks without batch normalization.

Generator: 16 noise numbers -> projected to 32 maps of 2x2 -> transposed convolutions to 16
maps of 4x4 and one 8x8 image, batch normalization and ReLU between, tanh at the output.
Discriminator: strided convolutions 8x8 -> 4x4 -> 2x2, batch normalization on the second
(none on the input layer), LeakyReLU 0.2, one logit. Training follows Radford et al. (2015):
weights from N(0, 0.02), Adam with learning rate 0.0002 and beta1 = 0.5, batch 64, the
non-saturating generator loss of the fundamentals lesson.

The comparison removes batch normalization from both networks and changes nothing else.
Three seeds each, 6,000 steps. Writes dcgan.json (snapshots of seed 0 and the trained
generator's weights, which the lesson's lab runs). Run time: about fifteen minutes.
"""
import numpy as np
import torch
import torch.nn as nn

from variants_common import digit_classifier, fidelity_coverage, load_digits_split, to_counts, write_json

torch.set_num_threads(1)
NOISE = 16
images, labels, train, held = load_digits_split()
reader = digit_classifier(images[train], labels[train])


def generator(batchnorm=True):
    norm = (lambda c: nn.BatchNorm2d(c)) if batchnorm else (lambda c: nn.Identity())
    return nn.Sequential(
        nn.Linear(NOISE, 32 * 2 * 2), nn.Unflatten(1, (32, 2, 2)),      # project and reshape
        norm(32), nn.ReLU(),
        nn.ConvTranspose2d(32, 16, 4, 2, 1), norm(16), nn.ReLU(),       # 2x2 -> 4x4
        nn.ConvTranspose2d(16, 1, 4, 2, 1), nn.Tanh())                  # 4x4 -> 8x8, no norm at the output


def discriminator(batchnorm=True):
    return nn.Sequential(
        nn.Conv2d(1, 16, 4, 2, 1), nn.LeakyReLU(0.2),                   # 8x8 -> 4x4, no norm at the input
        nn.Conv2d(16, 32, 4, 2, 1), nn.BatchNorm2d(32) if batchnorm else nn.Identity(), nn.LeakyReLU(0.2),
        nn.Flatten(), nn.Linear(32 * 2 * 2, 1))


def dcgan_init(module):
    if isinstance(module, (nn.Conv2d, nn.ConvTranspose2d, nn.Linear)):
        nn.init.normal_(module.weight, 0.0, 0.02)
        nn.init.zeros_(module.bias)
    elif isinstance(module, nn.BatchNorm2d):
        nn.init.normal_(module.weight, 1.0, 0.02)
        nn.init.zeros_(module.bias)


def freeze_statistics(G, n=2048):
    """Replace batch statistics by averages over a large batch of noise, then switch to eval."""
    for m in G.modules():
        if isinstance(m, nn.BatchNorm2d):
            m.reset_running_stats()
            m.momentum = None                    # cumulative average
    with torch.no_grad():
        G.train()
        G(torch.randn(n, NOISE, generator=torch.Generator().manual_seed(11)))
    G.eval()


def measure(G):
    with torch.no_grad():
        fakes = G(torch.randn(len(held), NOISE, generator=torch.Generator().manual_seed(7))).numpy()[:, 0]
    counts = np.bincount(reader.predict(fakes.reshape(len(fakes), -1)), minlength=10)
    fid, cov = fidelity_coverage(images[held], fakes)
    return counts, fid, cov


def train_gan(batchnorm, seed, steps=6000, snapshots=(), fixed=None):
    torch.manual_seed(seed)
    gen = torch.Generator().manual_seed(seed)
    G, D = generator(batchnorm), discriminator(batchnorm)
    G.apply(dcgan_init)
    D.apply(dcgan_init)
    opt_g = torch.optim.Adam(G.parameters(), 2e-4, betas=(0.5, 0.999))
    opt_d = torch.optim.Adam(D.parameters(), 2e-4, betas=(0.5, 0.999))
    bce = nn.BCEWithLogitsLoss()
    data = torch.tensor(images[train][:, None])
    ones, zeros = torch.ones(64, 1), torch.zeros(64, 1)
    shots = {}
    for step in range(steps + 1):
        if step in snapshots:
            with torch.no_grad():
                shots[step] = to_counts(G(fixed).numpy()[:, 0]).tolist()
        if step == steps:
            break
        real = data[torch.randint(0, len(train), (64,), generator=gen)]
        fake = G(torch.randn(64, NOISE, generator=gen))
        loss_d = bce(D(real), ones) + bce(D(fake.detach()), zeros)
        opt_d.zero_grad()
        loss_d.backward()
        opt_d.step()
        loss_g = bce(D(G(torch.randn(64, NOISE, generator=gen))), ones)   # -log D(G(z))
        opt_g.zero_grad()
        loss_g.backward()
        opt_g.step()
    return G, shots


def export(G):
    """Fold each batch normalization into a scale and shift, so the generator is plain arithmetic."""
    lin, bn1, ct1, bn2, ct2 = G[0], G[2], G[4], G[5], G[7]

    def fold(bn):
        scale = bn.weight / torch.sqrt(bn.running_var + bn.eps)
        return scale, bn.bias - bn.running_mean * scale

    s1, t1 = fold(bn1)
    s2, t2 = fold(bn2)
    r = lambda t: [float(f"{v:.5g}") for v in t.detach().numpy().ravel()]
    return {"linW": r(lin.weight), "linB": r(lin.bias), "s1": r(s1), "t1": r(t1),
            "ct1W": r(ct1.weight), "ct1B": r(ct1.bias), "s2": r(s2), "t2": r(t2),
            "ct2W": r(ct2.weight), "ct2B": r(ct2.bias)}


fixed = torch.randn(16, NOISE, generator=torch.Generator().manual_seed(21))
snapshots = (0, 250, 500, 1000, 2000, 6000)
print(f"Reader accuracy on the 297 held-out real digits: {reader.score(images[held].reshape(len(held), -1), labels[held]):.3f}")
fid, cov = fidelity_coverage(images[train][:len(held)], images[held])
print(f"Real training digits against held-out digits: fidelity {fid:.2f}, coverage {cov:.2f}")
print("\nbatch norm  seed   digits read as 0..9 (297 samples)             fidelity  coverage")
saved = {"snapshots": list(snapshots), "runs": []}
for batchnorm in [True, False]:
    for seed in [0, 1, 2]:
        G, shots = train_gan(batchnorm, seed, snapshots=snapshots if seed == 0 else (), fixed=fixed)
        if batchnorm:
            freeze_statistics(G)
        counts, fid, cov = measure(G)
        print(f"{'yes' if batchnorm else 'no':10s}  {seed:4d}   {' '.join(f'{c:3d}' for c in counts)}   {fid:8.2f}  {cov:8.2f}")
        run = {"batchnorm": batchnorm, "seed": seed, "counts": counts.tolist(), "fidelity": fid, "coverage": cov}
        if seed == 0:
            run["shots"] = shots
        if batchnorm and seed == 0:
            saved["generator"] = export(G)
            zs = torch.randn(12, NOISE, generator=torch.Generator().manual_seed(31))
            saved["walkNoise"] = [[float(f"{v:.5g}") for v in z] for z in zs.numpy()]
            with torch.no_grad():
                saved["check"] = [float(f"{v:.6g}") for v in G(zs[:1]).numpy().ravel()]
        saved["runs"].append(run)
write_json("dcgan.json", saved)
print("\nWrote dcgan.json")
