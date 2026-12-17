"""pix2pix on 8x8 digits: finish a digit from its top three rows.

The input is a digit with rows 4 to 8 blanked; the target is the whole digit. Every training
input comes with its true answer, so the data are paired. Five objectives are trained with the
same U-Net generator, the same seed and the same 4,000 steps:

  L1        the generator only matches the target pixel by pixel
  cGAN      only a conditional PatchGAN discriminator, which sees input and output together
  L1+cGAN   both, with lambda = 100 as in Isola et al. (2017)
  GAN       only an unconditional discriminator, which never sees the input
  L1+GAN    L1 plus the unconditional discriminator

Prints a table of measures on the 297 held-out digits and writes pix2pix.json (twelve
held-out examples under every objective) for the lesson's lab.
Run time: about fifteen minutes on a laptop CPU.
"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from variants_common import digit_classifier, load_digits_split, to_counts, write_json

torch.set_num_threads(1)
images, labels, train, held = load_digits_split()
reader = digit_classifier(images[train], labels[train])
KEEP_ROWS = 3


def blank_bottom(batch):
    x = batch.copy()
    x[:, KEEP_ROWS:, :] = -1.0          # -1 is blank paper
    return x


class UNet(nn.Module):
    """8x8 -> 4x4 -> 2x2 and back, with the 4x4 encoder features copied across (the skip)."""

    def __init__(self):
        super().__init__()
        self.down1 = nn.Conv2d(1, 32, 4, 2, 1)             # 1x8x8  -> 32x4x4
        self.down2 = nn.Conv2d(32, 64, 4, 2, 1)            # 32x4x4 -> 64x2x2
        self.up2 = nn.ConvTranspose2d(64, 32, 4, 2, 1)     # 64x2x2 -> 32x4x4
        self.up1 = nn.ConvTranspose2d(64, 1, 4, 2, 1)      # (32+32)x4x4 -> 1x8x8
        self.drop = nn.Dropout(0.5)                        # pix2pix's only source of noise

    def forward(self, x):
        h1 = F.leaky_relu(self.down1(x), 0.2)
        h2 = F.leaky_relu(self.down2(h1), 0.2)
        u2 = self.drop(F.relu(self.up2(h2)))
        return torch.tanh(self.up1(torch.cat([u2, h1], dim=1)))


def patch_discriminator(channels):
    """Two 3x3 convolutions without padding: 8x8 -> 6x6 -> 4x4. Each of the 16 outputs
    is a verdict on one 5x5 patch."""
    return nn.Sequential(nn.Conv2d(channels, 32, 3), nn.LeakyReLU(0.2),
                         nn.Conv2d(32, 64, 3), nn.LeakyReLU(0.2), nn.Conv2d(64, 1, 1))


def train_objective(name, lam=100.0, steps=4000, seed=0):
    torch.manual_seed(seed)
    gen = torch.Generator().manual_seed(seed)
    G = UNet()
    conditional = "cGAN" in name
    adversarial = "GAN" in name
    D = patch_discriminator(2 if conditional else 1)
    opt_g = torch.optim.Adam(G.parameters(), 1e-3, betas=(0.5, 0.999))
    opt_d = torch.optim.Adam(D.parameters(), 1e-3, betas=(0.5, 0.999))
    targets = torch.tensor(images[train][:, None])
    inputs = torch.tensor(blank_bottom(images[train])[:, None])

    def judge(x, y):
        return D(torch.cat([x, y], dim=1)) if conditional else D(y)

    for _ in range(steps):
        pick = torch.randint(0, len(train), (64,), generator=gen)
        x, y = inputs[pick], targets[pick]
        out = G(x)
        loss_g = torch.zeros(())
        if adversarial:
            # discriminator: real pairs -> 1, generated pairs -> 0; halved as in pix2pix
            loss_d = 0.5 * (F.softplus(-judge(x, y)).mean() + F.softplus(judge(x, out.detach())).mean())
            opt_d.zero_grad()
            loss_d.backward()
            opt_d.step()
            loss_g = F.softplus(-judge(x, out)).mean()       # non-saturating: -log D
        if "L1" in name:
            loss_g = loss_g + lam * (out - y).abs().mean()
        opt_g.zero_grad()
        loss_g.backward()
        opt_g.step()
    return G


def measure(G):
    torch.manual_seed(1)                      # dropout stays on at test time, as in pix2pix
    with torch.no_grad():
        out = G(torch.tensor(blank_bottom(images[held])[:, None])).numpy()[:, 0]
    bottom = out[:, KEEP_ROWS:]
    return out, {
        "l1": float(np.abs(out - images[held]).mean()),
        "grey": float(np.mean(np.abs(bottom) < 0.5)),        # pixels between 4 and 12 out of 16
        "agree": float(np.mean(reader.predict(out.reshape(len(out), -1)) == labels[held])),
        "confidence": float(reader.predict_proba(out.reshape(len(out), -1)).max(1).mean()),
    }


real_grey = float(np.mean(np.abs(images[held][:, KEEP_ROWS:]) < 0.5))
reader_acc = float(np.mean(reader.predict(images[held].reshape(len(held), -1)) == labels[held]))
print(f"Held-out digits: {len(held)}. Digit reader accuracy on real held-out digits: {reader_acc:.3f}")
print(f"Share of grey pixels (4 to 12 of 16) in the bottom rows of real digits: {real_grey:.3f}\n")
print("objective   mean |error| (of 2)   grey share, bottom rows   reader agrees with true digit   reader confidence")
examples = np.array([int(np.flatnonzero(labels[held] == d)[0]) for d in [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 2, 7]])
saved = {"keepRows": KEEP_ROWS, "inputs": to_counts(blank_bottom(images[held][examples])).tolist(),
         "targets": to_counts(images[held][examples]).tolist(), "labels": labels[held][examples].tolist(),
         "realGrey": real_grey, "objectives": []}
for name in ["L1", "cGAN", "L1+cGAN", "GAN", "L1+GAN"]:
    out, m = measure(train_objective(name))
    print(f"{name:9s}   {m['l1']:16.3f}   {m['grey']:23.3f}   {m['agree']:29.3f}   {m['confidence']:17.3f}")
    saved["objectives"].append({"name": name, **m, "outputs": to_counts(out[examples]).tolist()})
write_json("pix2pix.json", saved)
print("\nWrote pix2pix.json")
