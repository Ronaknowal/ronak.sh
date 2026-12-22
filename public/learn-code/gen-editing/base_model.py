"""Train the base model of the lesson: prompts such as "three and nine" to 8 x 20 scenes.

It never sees an edit, a mask or a source image. Then measure what the other programmes compare
with: how well prompts are followed, how well the reader reads real halves, how far apart two
different images of the same digit are, and which word each half of the scene attends to.
Writes base.pt and base.json.
"""
import json
import time

import torch

from edit_core import (HALF, EditNet, Reader, ddim, fit, grid_steps, half, make_scenes, prompts_for, rms, setup, show,
                       tokenize)

images, labels, train, held, sched, tasks = setup()
reader = Reader(images, labels, train)


def batch(g, n=64, drop=0.1):
    x, pair, _ = make_scenes(images, labels, train, n, g)
    empty = torch.rand(n, generator=g) < drop
    return x, ["" if e else p for e, p in zip(empty.tolist(), prompts_for(pair))], None


torch.manual_seed(0)
net = EditNet()
print(f"base model: {sum(p.numel() for p in net.parameters()):,} parameters")
start = time.time()
fit(net, sched, batch, steps=6000, seed=1, report=(2000, 4000, 6000))
minutes = (time.time() - start) / 60
torch.save(net.state_dict(), "base.pt")

print(f"\nreader on real held-out halves: {(reader.halves(tasks.x) == tasks.pair).float().mean():.3f} read correctly")
g = torch.Generator().manual_seed(2)
noise = torch.randn(tasks.x.shape, generator=g)
print("\n200 scenes sampled from the prompts of the 200 held-out scenes, 50 DDIM steps")
print("guidance   halves read as asked   Frechet distance to the held-out halves")
real = torch.cat([tasks.x[..., :HALF], tasks.x[..., HALF:]])
samples = {}
for s in (1, 2, 4):
    x = samples[s] = ddim(net, sched, noise, tasks.before, grid_steps(50), s)
    print(f"s = {s}      {(reader.halves(x) == tasks.pair).float().mean():.3f}                  {reader.frechet(torch.cat([x[..., :HALF], x[..., HALF:]]), real):.2f}")

same, shifted = [], []
for d in range(10):
    group = held[labels[held] == d]
    a, b = half(images[group], torch.zeros(len(group))), half(images[group.roll(1)], torch.zeros(len(group)))
    same.append(rms(a, b))
    shifted.append(rms(a, half(images[group], torch.ones(len(group)))))
print(f"\nRMS difference between two held-out images of the same digit: {torch.cat(same).mean():.3f}")
print(f"between an image and itself moved one column: {torch.cat(shifted).mean():.3f}")

print("\nshare of attention on each word, averaged over 200 real scenes at step 500")
print("layer            left half: word 1   and    word 2     right half: word 1   and    word 2")
ids, mask = tokenize(tasks.before)
with torch.no_grad():
    net(sched.q_sample(tasks.x, torch.full((200,), 500), noise), torch.full((200,), 500), ids, mask)
maps = []
for name, layer in zip(("encoder 4 x 10", "middle 4 x 10", "decoder 4 x 10"), net.attentions()):
    m = layer.last.mean(0).view(4, 10, 3)
    maps.append([round(v, 4) for v in m.flatten().tolist()])
    print(f"{name}        " + "           ".join("   ".join(f"{v:.3f}" for v in m[:, k:k + 5].mean((0, 1)).tolist()) for k in (0, 5)))

with open("base.json", "w") as f:
    json.dump({"maps": maps, "scenes": show(tasks.x[:6]), "prompts": tasks.before[:6], "samples": {s: show(x[:6]) for s, x in samples.items()}}, f, separators=(",", ":"))
print(f"\ntraining took {minutes:.0f} minutes (varies from machine to machine)")
