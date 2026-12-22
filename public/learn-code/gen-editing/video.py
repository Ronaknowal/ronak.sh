"""Editing a video frame by frame, and what it takes to keep the edit the same in every frame.

Each clip has 5 frames: one digit slides 0, 1, 2, 1, 0 columns to the right, the other stands still.
The instruction changes the moving digit. The motion is known exactly, so frames can be lined up:
if the edit follows the motion, consecutive lined-up frames are equal. Every method uses the
network of instruct.py for the edit itself. A last check asks why carried frames are misread. Reads base.pt and instruct.pt, writes video.json.
"""
import json

import torch

from edit_core import HALF, Reader, ddim, grid_steps, load, pick_half, rms, setup, show
from instruct import follow

SHIFTS = (0, 1, 2, 1, 0)
images, labels, train, held, sched, tasks = setup()
base, net, reader = load("base.pt"), load("instruct.pt", extra=1), Reader(images, labels, train)
n, rows = len(tasks.x), torch.arange(len(tasks.x))


def slide(x, by):
    """x with the edited half's content moved right by `by` columns; what leaves comes back in."""
    out = x.clone()
    for i, k in enumerate(tasks.side.tolist()):
        a, b = k * HALF, (k + 1) * HALF
        out[i, :, :, a:b] = torch.roll(x[i, :, :, a:b], by, dims=2)
    return out


first = tasks.x.clone()                                               # the moving digit starts at column 0
for i, k in enumerate(tasks.side.tolist()):
    a = k * HALF
    first[i, :, :, a:a + HALF] = torch.roll(tasks.x[i, :, :, a:a + HALF], -int(tasks.shift[i, k]), dims=2)
clip = [slide(first, s) for s in SHIFTS]


def score(frames):
    lined = [slide(f, -s) for f, s in zip(frames, SHIFTS)]            # undo the known motion
    scores = [tasks.score(reader, f, c) for f, c in zip(frames, clip)]
    mine = lambda f: torch.stack([f[i, :, :, k * HALF:(k + 1) * HALF] for i, k in enumerate(tasks.side.tolist())])
    flicker = torch.stack([rms(mine(a), mine(b)) for a, b in zip(lined[:-1], lined[1:])]).mean()
    return {"edited": sum(r["edited"] for r in scores) / len(scores), "kept": sum(r["kept"] for r in scores) / len(scores), "flicker": float(flicker),
            "each": [round(r["edited"], 3) for r in scores]}


noise = lambda seed: torch.randn(tasks.x.shape, generator=torch.Generator().manual_seed(seed))
edit = lambda frame, z: follow(net, sched, frame, tasks.instructions, 4, 1.5, z)
frames = {}
frames["new noise in every frame"] = [edit(c, noise(50 + k)) for k, c in enumerate(clip)]
frames["the same noise in every frame"] = [edit(c, noise(50)) for c in clip]
frames["noise that moves with the digit"] = [edit(c, slide(noise(50), s)) for c, s in zip(clip, SHIFTS)]
key = frames["new noise in every frame"][0]                          # frame 1, edited once
carried = [slide(key, s) for s in SHIFTS]
frames["frame 1 carried along the motion"] = carried
steps = [t for t in grid_steps(50) if t <= 300]
z = noise(60)
frames["carried, then noised to 300 and denoised"] = [
    ddim(base, sched, sched.q_sample(c, torch.full((n,), 300), slide(z, s)), tasks.after, steps, 2.0) for c, s in zip(carried, SHIFTS)]

out = {"clip": [show(c[:4]) for c in clip], "text": tasks.instructions[:4], "runs": {}}
r = score(clip)
print("200 clips of 5 frames                        edited as asked   kept half: RMS change   flicker of the edited half")
print(f"{'source clip':<44} {'':<17} {'':<23} {r['flicker']:.3f}")
for name, fs in frames.items():
    r = score(fs)
    out["runs"][name] = {**{k: v if k == "each" else round(v, 3) for k, v in r.items()}, "frames": [show(f[:4]) for f in fs]}
    print(f"{name:<44} {r['edited']:.3f}             {r['kept']:.3f}                   {r['flicker']:.3f}", flush=True)
print("\nedited as asked, frame by frame (columns moved: " + ", ".join(map(str, SHIFTS)) + ")")
for name, run in out["runs"].items():
    print(f"{name:<44} " + "   ".join(f"{v:.3f}" for v in run["each"]))

# why are carried frames misread? Look at the edited half of frame 1 and move it by itself
mine = pick_half(key, tasks.side)
misread = lambda h: torch.tensor(reader.net.predict(reader.flat(h))) != tasks.new
inked = ((mine.clamp(-1, 1) + 1) / 2).amax(2)[:, 0] > 0.2               # columns with ink
begin = inked.float().argmax(1)                                      # the first of them
cut = torch.cat([-torch.ones(n, 1, 8, 2), mine[..., :HALF - 2]], 3)
lost = torch.cat([mine[..., :HALF - 2], -torch.ones(n, 1, 8, 2)], 3)    # the same ink gone, the rest not moved
begin2 = torch.stack([torch.roll(h, 2 - int(b), dims=2) for h, b in zip(mine, begin)])
print("\nthe edited digit of frame 1, misread clips of 200")
print(f"as drawn                                          {int(misread(mine).sum())}")
print(f"moved by 2, ink that leaves comes back in         {int(misread(torch.roll(mine, 2, dims=3)).sum())}")
print(f"moved by 2, ink that leaves is cut off            {int(misread(cut).sum())}")
print(f"not moved, the same ink cut off                   {int(misread(lost).sum())}")
print(f"moved so that its ink begins in column 2          {int(misread(begin2).sum())}")
bad = misread(torch.roll(mine, 2, dims=3))
print("misread after moving by 2, by the column where the ink begins in frame 1: "
      + ", ".join(f"column {c}: {int(bad[begin == c].sum())} of {int((begin == c).sum())}" for c in range(5)))
print("real held-out digits, whole, moved to the right: share read correctly")
real = images[held]
for by in range(4):
    wide = -torch.ones(len(real), 1, 8, HALF + 1)
    wide[:, 0, :, by:by + 8] = real
    whole = ((wide[..., HALF:] + 1) / 2).flatten(1).amax(1) <= 0.2        # no ink beyond the half
    right = torch.tensor(reader.net.predict(reader.flat(wide[whole][..., :HALF]))) == labels[held][whole]
    print(f"by {by}: {right.float().mean():.3f} of {len(right)}" + ("   (further than in the reader's training)" if by > 2 else ""))
with open("video.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
print("\nsaved video.json")
