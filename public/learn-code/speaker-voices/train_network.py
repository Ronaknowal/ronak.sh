"""Train a small network to name 160 generated training voices, then keep only its vector.

python train_network.py --seed 0                        the network of the lesson
python train_network.py --seed 0 --one-microphone       every voice always on one microphone
python train_network.py --steps 20                      a short check that it runs
"""
import argparse
import os
import time
import numpy as np
import torch
from torch import nn


class Network(nn.Module):
    def __init__(self, names, width=128, size=64):
        super().__init__()
        self.register_buffer("band_mean", torch.zeros(40))
        self.register_buffer("band_sd", torch.ones(40))
        layers = []
        for inside, kernel, step in ((40, 5, 1), (width, 3, 2), (width, 3, 3), (width, 1, 1)):
            layers += [nn.Conv1d(inside, width, kernel, dilation=step), nn.BatchNorm1d(width), nn.ReLU()]
        self.frames = nn.Sequential(*layers)              # each output frame sees 15 input frames
        self.to_vector = nn.Linear(2 * width, size)
        self.after = nn.Sequential(nn.BatchNorm1d(size), nn.ReLU(), nn.Linear(size, names))

    def vector(self, tables):                             # tables: clip, frame, band
        x = ((tables - self.band_mean) / self.band_sd).transpose(1, 2)
        x = self.frames(x)
        return self.to_vector(torch.cat([x.mean(2), (x.var(2) + 1e-5).sqrt()], 1))

    def forward(self, tables):
        return self.after(self.vector(tables))


def main():
    from vectors import CACHE, clips, halves, level_out
    p = argparse.ArgumentParser()
    p.add_argument("--seed", type=int, default=0)
    p.add_argument("--steps", type=int, default=1200)
    p.add_argument("--one-microphone", action="store_true")
    p.add_argument("--device", default="cpu")
    a = p.parse_args()
    if a.steps < 1:
        raise SystemExit("--steps must be at least 1")
    torch.set_num_threads(4)
    tables, _ = clips(7101, 160, 12, 3, a.one_microphone)
    voices, per_voice = tables.shape[:2]
    cuts, _ = halves(tables)
    data = torch.tensor(tables.reshape(-1, 300, 40), device=a.device)
    names = torch.arange(voices, device=a.device).repeat_interleave(per_voice)
    torch.manual_seed(a.seed)
    rng = np.random.default_rng(a.seed)
    net = Network(voices).to(a.device)
    net.band_mean[:] = torch.tensor(cuts.mean((0, 1)))
    net.band_sd[:] = torch.tensor(cuts.std((0, 1)))
    adam = torch.optim.AdamW(net.parameters(), 1e-3, weight_decay=1e-2)
    rate = torch.optim.lr_scheduler.OneCycleLR(adam, 4e-3, total_steps=max(a.steps, 2))
    began, right, seen = time.time(), 0, 0
    print(f"{voices} voices, {len(data)} clips, {'one microphone for each voice' if a.one_microphone else 'a new microphone for each clip'}, seed {a.seed}, device {a.device}")
    for step in range(1, a.steps + 1):
        pick, start = torch.tensor(rng.integers(len(data), size=64), device=a.device), rng.integers(151)
        batch = data[pick, start:start + 150]
        guess = net(level_out(batch))
        loss = nn.functional.cross_entropy(guess, names[pick])
        adam.zero_grad()
        loss.backward()
        adam.step()
        rate.step()
        right += (guess.argmax(1) == names[pick]).sum().item()
        seen += 64
        if step % 300 == 0 or step == a.steps:
            print(f"step {step:5d}  loss {loss.item():.3f}  training voices named correctly since the last line {100 * right / seen:.0f}%", flush=True)
            right = seen = 0
    net.eval().cpu()
    with torch.no_grad():
        centre = torch.cat([net.vector(torch.tensor(c)) for c in np.array_split(cuts, 40)]).mean(0)
    file = CACHE / f"network-{'one' if a.one_microphone else 'many'}-{a.seed}.pt"
    if a.steps < 1200:
        file = CACHE / "network-short.pt"
    torch.save(dict(names=voices, weights=net.state_dict(), centre=centre), CACHE / f"part-{os.getpid()}.pt")
    os.replace(CACHE / f"part-{os.getpid()}.pt", file)
    print(f"saved {file.name}: {sum(q.numel() for q in net.parameters()):,} weights, vectors of {len(centre)} numbers, {time.time() - began:.0f} s")


if __name__ == "__main__":
    main()
