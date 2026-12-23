"""Text-to-3D in miniature: a 16 x 16 x 16 scene distilled from an exact 2D critic.

What does the critic know about the camera, how strong is the guidance, and which noise
steps are used? Three answers each, three seeds. Then the diversity of eight runs and the
share of wrong "back view" labels at which a second face appears. Writes heads.json."""
import base64
import json

import torch

from head_critic import FRONT, HEADS, HELD_OUT, distil, looks_like_front
from head_scene import pictures

rms = lambda a, b: ((a - b) ** 2).mean(-1).sqrt()
pack = lambda p: base64.b64encode(((p.clamp(-1, 1) + 1) * 127.5).round().byte().numpy().tobytes()).decode()


def judged(scene):
    p = pictures([scene])[0]
    front, near = looks_like_front(p)
    return p, front, near.mean().item()


front, near = looks_like_front(HELD_OUT.flatten(0, 1))
print(f"judge on held-out heads: {(front == FRONT.repeat(40)).float().mean().item():.3f} right; "
      f"{front.sum().item() / 40:.1f} of 16 directions look like a front; nearest known picture {near.mean().item():.3f} away")
print(f"brightest pixel in any known head {HEADS.max().item():.2f}, average contrast of a held-out picture {HELD_OUT.std(-1).mean().item():.3f}\n")

saved = {}
print("directions (of 16) that look like a front, seeds 0 1 2        nearest   contrast")
for told in ("exact", "sloppy", "nothing"):
    for scale in (1, 7.5, 30):
        for name, lo, hi in (("all", 20, 980), ("low", 20, 500), ("high", 500, 980)):
            results = [judged(distil(told, scale, lo, hi, seed=seed)[600]) for seed in range(3)]
            print(f"view {told:<8} scale {scale:<4} steps {lo:3d}-{hi:3d}      "
                  + " ".join(f"{int(f.sum()):2d}" for _, f, _ in results)
                  + f"{sum(n for _, _, n in results) / 3:17.3f}{sum(p.std(-1).mean().item() for p, _, _ in results) / 3:11.3f}", flush=True)
            p, f, n = results[0]
            saved[f"{told}/{scale}/{name}"] = {"views": pack(p[::2]), "front": f.int().tolist(), "near": round(n, 3)}

print("\nwrong 'back view' labels   directions that look like a front, seeds 0 1 2")
for wrong in (0.0, 0.5, 0.7, 0.8, 0.9, 0.95):
    print(f"{wrong:22.2f}     " + " ".join(f"{int(judged(distil('sloppy', wrong=wrong, seed=s)[600])[1].sum()):2d}" for s in range(3)), flush=True)

print("\neight runs with the exact view, scale 1")
eight = torch.stack([judged(distil(seed=s)[600])[0] for s in range(8)])
pairs = lambda x: torch.stack([rms(x[i], x[j]).mean() for i in range(len(x)) for j in range(i)]).mean().item()
mean_head = HEADS.mean(0)
print(f"average distance between two results       {pairs(eight):.3f}\nbetween two held-out heads                 {pairs(HELD_OUT):.3f}")
print(f"from a result to the average known head    {rms(eight, mean_head).mean().item():.3f}\nfrom a held-out head to the average        {rms(HELD_OUT, mean_head).mean().item():.3f}")

path = distil(seed=0, keep=(0, 20, 60, 150))
saved["path"] = {str(k): pack(pictures([s])[0][::2]) for k, s in path.items()}
saved["known"] = pack(HELD_OUT[0][::2])
saved["average"] = pack(mean_head[::2])
with open("heads.json", "w") as f:
    json.dump(saved, f, separators=(",", ":"))
