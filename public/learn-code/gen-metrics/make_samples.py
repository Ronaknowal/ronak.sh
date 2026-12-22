"""Collect the image sets the lesson scores and write samples.npz.

Two trained generators: the latent diffusion lesson's f = 4 model (its saved
network and autoencoder, 100 deterministic DDIM steps) and the VAE lesson's beta = 1 decoder.
Five deliberately broken ones, each made by doing exactly one thing to real training images.
Needs ../latent-diffusion/ (ldm_core.py, ddpm_core.py, autoencoders.pt, denoiser_f4.pt) and
../vae/digits-models.json; every other programme only needs samples.npz.
"""
import json
import sys

import numpy as np
import torch

from metrics_core import HERE, Reader, blur, load_digit_splits

LDM = HERE.parent / "latent-diffusion"
sys.path.insert(0, str(LDM))
from ldm_core import Autoencoder, Denoiser, Schedule, as_images, as_pixels, ddim_sample, linear_betas

torch.set_num_threads(4)
pixels, labels, train, held = load_digit_splits()
reader = Reader(pixels[train], labels[train])
rng = np.random.default_rng(3)
N = 6000                                              # images drawn from each real generator

# the latent diffusion model: noise -> 100 network calls -> divide by the scale factor -> decode
ae = Autoencoder(4, 4)
ae.load_state_dict(torch.load(LDM / "autoencoders.pt")[4])
net = Denoiser(4, 1000)
net.load_state_dict(torch.load(LDM / "denoiser_f4.pt"))
with torch.no_grad():
    means, _ = ae.encode(as_images(pixels[train]))
    first = means[torch.randperm(len(train), generator=torch.Generator().manual_seed(0))[:128]]
    scale = 1 / float(first.std())
    z, _ = ddim_sample(net.eval(), Schedule(linear_betas(1000)), N, (4, 2, 2), generator=torch.Generator().manual_seed(100))
    sets = {"latent diffusion": as_pixels(ae.decoder(z / scale))}

# the VAE: two Gaussian numbers -> the decoder's mean image
V1, c1, V2, c2 = (np.array(w) for w in json.loads((HERE.parent / "vae" / "digits-models.json").read_text())["models"]["1.0"]["decoder"])
sets["VAE"] = 1 / (1 + np.exp(-(np.tanh(rng.standard_normal((N, 2)) @ V1 + c1) @ V2 + c2)))

# broken on purpose
copied = rng.choice(train, 540, replace=False)
sets["copier"] = pixels[copied]
sets["drops 8 and 9"] = pixels[rng.choice(train[labels[train] < 8], 540, replace=False)]

sets["blurs"] = blur(pixels[copied])
p = reader.probabilities(pixels[train])
surest = [np.flatnonzero(labels[train] == k)[p[labels[train] == k, k].argmax()] for k in range(10)]
sets["ten images"] = pixels[train][np.repeat(surest, 54)]
noisy = pixels[copied].copy()
noisy[rng.permutation(540)[:54]] = rng.random((54, 64))
sets["noise in 10%"] = noisy

np.savez_compressed(HERE / "samples.npz", **{k: np.round(v * 255).astype(np.uint8) for k, v in sets.items()},
                    **{"copied labels": labels[copied].astype(np.uint8)})
print("reader: training accuracy %.3f, held-out accuracy %.3f" % tuple(
    (reader.probabilities(pixels[i]).argmax(1) == labels[i]).mean() for i in (train, held)))
for name, images in sets.items():
    print(f"{name:<18}{len(images):5d} images, mean grey level {images.mean():.3f}")
