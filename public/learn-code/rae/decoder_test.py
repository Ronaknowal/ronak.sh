"""How strongly does each latent's decoder react to latents that are slightly wrong?

The 540 held-out digits are encoded, noise of a fixed size is added to every number, and the result
is decoded and scored like the samples in stage_two.py. No diffusion network is involved. Each entry
is the mean reader Frechet distance of three noise draws, with the lowest and highest in brackets.
Needs latents.pt and stage-one.pt."""
import torch

from stage_two import cell, decode, decoder, score

sizes = (0.0, 0.1, 0.2, 0.3)

if __name__ == "__main__":
    saved = torch.load("latents.pt")
    print("reader Frechet distance of held-out digits, decoded from latents with added noise")
    print("latent      " + "".join(f"noise {s:<16}" for s in sizes).rstrip())
    for latent in ("narrow", "wide", "features"):
        z, net, row = saved[latent]["held"], decoder(latent), ""
        for size in sizes:
            draws = []
            for seed in (1, 2, 3):
                g = torch.Generator().manual_seed(seed)
                draws.append(score(decode(net, z + size * torch.randn(z.shape, generator=g))))
            row += f"{cell(draws, 'reader'):<22}"
        print(f"{latent:<12}{row}".rstrip(), flush=True)
