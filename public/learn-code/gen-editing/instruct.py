"""InstructPix2Pix in small: learn to follow instructions from generated before/after pairs.

1. The base model draws a scene and, with Prompt-to-Prompt, the same scene with one digit changed.
2. A filter keeps the pairs that show the edit and leave the other half alone.
3. The base model gets the source image as an extra input channel and trains on
   (source, "make left nine") -> edited scene, with image and instruction dropped at random.
4. On 200 real held-out scenes, sweep the two guidance scales.
A second network, trained on perfect pairs built from real digits, shows what the generated pairs
cost. Reads base.pt; writes instruct.pt and instruct.json.
"""
import json
import os
import time

import torch

from edit_core import NAMES, Reader, fit, grid_steps, half, load, make_scenes, move, pick_half, prompts_for, rms, setup, show, tokenize, widen
from prompt_to_prompt import edit_word


@torch.no_grad()
def follow(net, sched, source, instructions, s_text, s_image, noise, S=50):
    """eps = e(0, 0) + s_image (e(image, 0) - e(0, 0)) + s_text (e(image, text) - e(image, 0)).
    A dropped image is an all-zero channel; a dropped instruction is the empty prompt."""
    x, steps, n = noise, grid_steps(S), len(source)
    ids, mask = tokenize([""] * (2 * n) + list(instructions))
    image = torch.cat([torch.zeros_like(source), source, source])
    for t, to in zip(steps[:-1], steps[1:]):
        nothing, seen, told = net(x.repeat(3, 1, 1, 1), torch.full((3 * n,), t), ids, mask, image).chunk(3)
        x = move(sched, x, nothing + s_image * (seen - nothing) + s_text * (told - seen), t, to)
    return x


def random_edits(pair, g):
    n = len(pair)
    side = torch.randint(0, 2, (n,), generator=g)
    target = pair.clone()
    target[torch.arange(n), side] = (pair[torch.arange(n), side] + torch.randint(1, 10, (n,), generator=g)) % 10
    return side, target


def instruction(side, target):
    return [f"make {'right' if k else 'left'} {NAMES[row[k]]}" for k, row in zip(side.tolist(), target.tolist())]


def trainer(source, edited, text):
    """Batches of (edited scene, instruction, source); 5% drop the image, 5% the text, 5% both."""
    def batch(g, n=64):
        i, u = torch.randint(0, len(source), (n,), generator=g), torch.rand(n, generator=g)
        keep_image = ((u >= 0.10)).float().view(-1, 1, 1, 1)
        words = ["" if v < 0.05 or 0.10 <= v < 0.15 else text[j] for v, j in zip(u.tolist(), i.tolist())]
        return edited[i], words, source[i] * keep_image
    return batch


if __name__ == "__main__":
    images, labels, train, held, sched, tasks = setup()
    base, reader = load("base.pt"), Reader(images, labels, train)
    g, start = torch.Generator().manual_seed(40), time.time()

    if os.path.exists("pairs.pt"):
        source, edited, text, stats = torch.load("pairs.pt")
    else:
        source, edited, text, good_edit, good_keep = [], [], [], [], []
        for _ in range(16):
            pair = torch.randint(0, 10, (256, 2), generator=g)
            side, target = random_edits(pair, g)
            share = 0.1 + 0.8 * float(torch.rand((), generator=g))
            old, new, _ = edit_word(base, sched, torch.randn((256, 1, 8, 20), generator=g), prompts_for(pair), prompts_for(target), share, S=25)
            shows = (reader.halves(old) == pair).all(1) & (reader.halves(new) == target).all(1)
            still = rms(pick_half(new, 1 - side), pick_half(old, 1 - side)) < 0.05
            keep = shows & still
            good_edit.append(shows), good_keep.append(still)
            source.append(old[keep].clamp(-1, 1)), edited.append(new[keep].clamp(-1, 1))
            text += [w for w, k in zip(instruction(side, target), keep.tolist()) if k]
        source, edited = torch.cat(source), torch.cat(edited)
        stats = (float(torch.cat(good_edit).float().mean()), float(torch.cat(good_keep).float().mean()))
        torch.save((source, edited, text, stats), "pairs.pt")
    print(f"4,096 generated pairs: {stats[0]:.3f} show the asked digits, {stats[1]:.3f} change the other half by less than 0.05")
    print(f"kept for training: {len(source):,}")

    # perfect pairs: the same real digits, one of them exchanged
    n = len(source)
    _, pair, shift = clean = make_scenes(images, labels, train, n, g)
    side, target = random_edits(pair, g)
    clean_source, clean_edited = clean[0], clean[0].clone()
    for i, k in enumerate(side.tolist()):
        group = train[labels[train] == target[i, k]]
        j = group[torch.randint(0, len(group), (1,), generator=g)]
        clean_edited[i, :, :, k * 10:(k + 1) * 10] = half(images[j], shift[i, k:k + 1])[0]
    clean_text = instruction(side, target)

    nets = {}
    for name, file, data in (("generated pairs", "instruct.pt", (source, edited, text)), ("perfect pairs", "instruct_clean.pt", (clean_source, clean_edited, clean_text))):
        if os.path.exists(file):
            nets[name] = load(file, extra=1)
        else:
            print(f"\ntraining on {name}")
            nets[name] = fit(widen(torch.load("base.pt"), 1), sched, trainer(*data), steps=2500, seed=4, report=(500, 1500, 2500)).requires_grad_(False)
            torch.save(nets[name].state_dict(), file)

    noise = torch.randn(tasks.x.shape, generator=torch.Generator().manual_seed(41))
    out = {"source": show(tasks.x[:4]), "text": tasks.instructions[:4], "side": tasks.side[:4].tolist(), "runs": {},
           "pairs": [{"source": show(source[i:i + 1])[0], "edited": show(edited[i:i + 1])[0], "text": text[i]} for i in range(6)]}
    for name, net in nets.items():
        print(f"\n200 real held-out scenes, network trained on {name}")
        print("s_text   s_image   edited as asked   kept half: RMS change   digit lost")
        for s_text in ((1, 2, 4, 7.5) if name == "generated pairs" else (1, 2, 4)):
            for s_image in ((1, 1.5, 2, 3) if name == "generated pairs" else (1, 1.5)):
                y = follow(net, sched, tasks.x, tasks.instructions, s_text, s_image, noise)
                r = tasks.score(reader, y)
                run = {k: round(v, 3) for k, v in r.items()}
                out["runs"][f"{name}|{s_text}|{s_image}"] = {**run, "pictures": show(y[:4])} if name == "generated pairs" else run
                print(f"{s_text:<8} {s_image:<9} {r['edited']:.3f}             {r['kept']:.3f}                   {r['moved']:.3f}", flush=True)
    with open("instruct.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"\nsaved instruct.pt and instruct.json; the run took {(time.time() - start) / 60:.0f} minutes (varies from machine to machine)")
