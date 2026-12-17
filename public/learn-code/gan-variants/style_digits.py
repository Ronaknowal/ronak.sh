"""A small style-based generator for 8x8 digits, after StyleGAN (Karras et al., 2019).

Mapping network: 16 noise numbers z, normalised, through three fully connected layers to an
intermediate code w (16 numbers). Synthesis network: a learned constant of 32 maps of 4x4;
three 4x4 layers and one 8x8 layer, each followed by per-pixel noise, LeakyReLU and adaptive
instance normalization (AdaIN) whose scale and bias come from w through a learned affine map
"A"; a 1x1 convolution to one channel and tanh. Style mixing regularization: for 90% of
generated batches, a second code w2 replaces w from a random layer onwards.

Trained with the WGAN-GP critic of wgan_critics.py (lambda = 10, five critic steps per
generator step, Adam 0.0002, betas (0, 0.9)); the critic ends with a minibatch standard
deviation feature, as in Karras et al. 2018 and 2019. 4,000 generator steps.
Prints coverage measures and a style-mixing test; writes style.json (the trained generator's
weights, which the lesson's lab runs). Run time: about fifteen minutes on a laptop CPU.
"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

from variants_common import digit_classifier, fidelity_coverage, load_digits_split, to_counts, write_json

torch.set_num_threads(1)
NOISE = CODE = 16
images, labels, train, held = load_digits_split()
reader = digit_classifier(images[train], labels[train])


class AdaIN(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.A = nn.Linear(CODE, 2 * channels)              # w -> (scale, bias) for every channel
        nn.init.normal_(self.A.weight, 0.0, 1.0)
        self.A.bias.data[:channels] = 1.0                   # scales start near 1
        self.A.bias.data[channels:] = 0.0
        self.channels = channels

    def forward(self, x, w):
        style = self.A(w)
        y_scale = style[:, :self.channels, None, None]
        y_bias = style[:, self.channels:, None, None]
        mean = x.mean(dim=(2, 3), keepdim=True)
        std = (x.var(dim=(2, 3), keepdim=True, unbiased=False) + 1e-5).sqrt()
        return y_scale * (x - mean) / std + y_bias          # each map normalised on its own, then styled


class NoiseInput(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.B = nn.Parameter(torch.zeros(1, channels, 1, 1))   # learned per-channel strength

    def forward(self, x, noise=True):
        if not noise:
            return x
        return x + self.B * torch.randn(x.shape[0], 1, x.shape[2], x.shape[3])


class StyleGenerator(nn.Module):
    def __init__(self):
        super().__init__()
        self.mapping = nn.Sequential(nn.Linear(NOISE, 32), nn.LeakyReLU(0.2), nn.Linear(32, 32), nn.LeakyReLU(0.2),
                                     nn.Linear(32, CODE))
        self.const = nn.Parameter(torch.randn(1, 32, 4, 4))
        self.conv1 = nn.Conv2d(32, 32, 3, 1, 1)
        self.conv2 = nn.Conv2d(32, 32, 3, 1, 1)
        self.conv3 = nn.Conv2d(32, 16, 3, 1, 1)
        self.noise = nn.ModuleList([NoiseInput(32), NoiseInput(32), NoiseInput(32), NoiseInput(16)])
        self.adain = nn.ModuleList([AdaIN(32), AdaIN(32), AdaIN(32), AdaIN(16)])
        self.to_image = nn.Conv2d(16, 1, 1)

    def code(self, z):
        z = z / z.pow(2).mean(dim=1, keepdim=True).add(1e-8).sqrt()
        return self.mapping(z)

    def synthesis(self, ws, noise=True):
        """ws: four codes, one per AdaIN layer (layers 1-3 at 4x4, layer 4 at 8x8)."""
        x = self.const.expand(ws[0].shape[0], -1, -1, -1)
        x = self.adain[0](F.leaky_relu(self.noise[0](x, noise), 0.2), ws[0])
        x = self.adain[1](F.leaky_relu(self.noise[1](self.conv1(x), noise), 0.2), ws[1])
        x = self.adain[2](F.leaky_relu(self.noise[2](self.conv2(x), noise), 0.2), ws[2])
        x = F.interpolate(x, scale_factor=2, mode="nearest")
        x = self.adain[3](F.leaky_relu(self.noise[3](self.conv3(x), noise), 0.2), ws[3])
        return torch.tanh(self.to_image(x))

    def forward(self, z, z2=None, crossover=4, noise=True):
        w = self.code(z)
        w2 = self.code(z2) if z2 is not None else w
        return self.synthesis([w if i < crossover else w2 for i in range(4)], noise)


class MinibatchStd(nn.Module):
    """Appends one map holding the average standard deviation across the batch."""
    def forward(self, x):
        s = x.std(dim=0, unbiased=False).mean().expand(x.shape[0], 1, x.shape[2], x.shape[3])
        return torch.cat([x, s], dim=1)


def critic():
    return nn.Sequential(nn.Conv2d(1, 16, 4, 2, 1), nn.LeakyReLU(0.2), nn.Conv2d(16, 32, 4, 2, 1), nn.LeakyReLU(0.2),
                         MinibatchStd(), nn.Flatten(), nn.Linear(33 * 4, 1))


torch.manual_seed(0)
gen = torch.Generator().manual_seed(0)
G, D = StyleGenerator(), critic()
opt_g = torch.optim.Adam(G.parameters(), 2e-4, betas=(0.0, 0.9))
opt_d = torch.optim.Adam(D.parameters(), 2e-4, betas=(0.0, 0.9))
data = torch.tensor(images[train][:, None])


def generated_batch(n):
    z = torch.randn(n, NOISE, generator=gen)
    if torch.rand(1, generator=gen).item() < 0.9:          # style mixing regularization
        crossover = int(torch.randint(1, 4, (1,), generator=gen))
        return G(z, torch.randn(n, NOISE, generator=gen), crossover)
    return G(z)


def penalty(real, fake):
    eps = torch.rand(real.shape[0], 1, 1, 1, generator=gen)
    between = (eps * real + (1 - eps) * fake).requires_grad_(True)
    g, = torch.autograd.grad(D(between).sum(), between, create_graph=True)
    return ((g.flatten(1).norm(dim=1) - 1) ** 2).mean()


for step in range(1, 4001):
    for _ in range(5):
        real = data[torch.randint(0, len(train), (64,), generator=gen)]
        fake = generated_batch(64).detach()
        loss_d = D(fake).mean() - D(real).mean() + 10.0 * penalty(real, fake)
        opt_d.zero_grad()
        loss_d.backward()
        opt_d.step()
    loss_g = -D(generated_batch(64)).mean()
    opt_g.zero_grad()
    loss_g.backward()
    opt_g.step()
    if step % 1000 == 0:
        with torch.no_grad():
            gap = (D(real).mean() - D(fake).mean()).item()
        print(f"step {step}: critic's E f(real) - E f(generated) on the last batch: {gap:.3f}")


def read(x):
    return reader.predict(x.reshape(len(x), -1))


g_eval = torch.Generator().manual_seed(7)
with torch.no_grad():
    za, zb = torch.randn(500, NOISE, generator=g_eval), torch.randn(500, NOISE, generator=g_eval)
    a, b = G(za, noise=False).numpy()[:, 0], G(zb, noise=False).numpy()[:, 0]
    mixed = G(za, zb, crossover=3, noise=False).numpy()[:, 0]      # 4x4 styles from a, 8x8 style from b
fid, cov = fidelity_coverage(images[held], a[:len(held)])
print(f"\nDigits read as 0..9 in 500 samples: {np.bincount(read(a), minlength=10).tolist()}")
print(f"Fidelity {fid:.2f}, coverage {cov:.2f} (297 samples against the 297 held-out digits)")
ca, cb = read(a), read(b)
differ = ca != cb
print(f"\nStyle mixing in {differ.sum()} of 500 pairs (A, B) whose two sources are read as different digits")
for crossover, text in [(3, "layers 1-3 (4x4) from A, layer 4 (8x8) from B"),
                        (2, "layers 1-2 from A, layers 3-4 from B"),
                        (1, "layer 1 from A, layers 2-4 from B")]:
    with torch.no_grad():
        cm = read(G(za, zb, crossover=crossover, noise=False).numpy()[:, 0])
    print(f"  {text}: read as A's digit {np.mean(cm[differ] == ca[differ]):.2f}, as B's digit {np.mean(cm[differ] == cb[differ]):.2f}")
ink = lambda x: x.mean(axis=(1, 2))
print(f"  ink of the first mix (8x8 layer from B): correlation with A's ink: {np.corrcoef(ink(mixed), ink(a))[0, 1]:.2f}, with B's: {np.corrcoef(ink(mixed), ink(b))[0, 1]:.2f}")
print(f"  learned noise strengths B, per layer (mean |B|): {[round(float(n.B.abs().mean()), 4) for n in G.noise]}")

r = lambda t: [float(f"{v:.4g}") for v in t.detach().numpy().ravel()]
weights = {"map": [[r(G.mapping[i].weight), r(G.mapping[i].bias)] for i in (0, 2, 4)], "const": r(G.const),
           "conv": [[r(c.weight), r(c.bias)] for c in (G.conv1, G.conv2, G.conv3)],
           "A": [[r(s.A.weight), r(s.A.bias)] for s in G.adain], "rgb": [r(G.to_image.weight), r(G.to_image.bias)]}
sources = torch.randn(8, NOISE, generator=torch.Generator().manual_seed(41))
with torch.no_grad():
    check = G(sources[:1], sources[1:2], crossover=3, noise=False).numpy().ravel()
write_json("style.json", {"weights": weights, "sources": [r(z) for z in sources], "check": [float(f"{v:.6g}") for v in check],
                          "samples": to_counts(a[:16]).tolist()})
print("\nWrote style.json")
