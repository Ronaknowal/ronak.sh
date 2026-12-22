"""DDIM inversion: which noise would have produced this image?

The deterministic sampler is run upwards on 200 real held-out scenes, then downwards again.
Without guidance the scenes nearly come back; guidance spoils it. Two repairs are tried: tuning the
empty prompt's word vector at every step (null-text inversion), and putting the old prompt in the
place of the empty one (negative-prompt inversion). Last, the inverted noise is used to edit.
Reads base.pt, writes invert.json.
"""
import json

import torch

from edit_core import Reader, grid_steps, load, move, predict, rms, setup, show, tokenize


@torch.no_grad()
def invert(net, sched, x0, prompts, S, s=1.0):
    """x_0 up to x_T, using at each step the noise predicted at the current, lower step.
    Returns every state, x_T first, so the list runs in sampling order."""
    x, up, path, (ids, mask) = x0, grid_steps(S)[::-1], [x0], tokenize(prompts)
    for t, to in zip(up[:-1], up[1:]):
        x = move(sched, x, predict(net, x, max(t, 1), ids, mask, s), t, to)
        path.append(x)
    return path[::-1]


@torch.no_grad()
def decode(net, sched, x, prompts, S, s=1.0, nulls=None, instead=None):
    """DDIM from x_T down. nulls: one set of empty-prompt vectors per step.
    instead: prompts that take the place of the empty prompt in the guidance rule."""
    steps, (ids, mask) = grid_steps(S), tokenize(prompts)
    for k, (t, to) in enumerate(zip(steps[:-1], steps[1:])):
        if instead is None:
            eps = predict(net, x, t, ids, mask, s, null=None if nulls is None else nulls[k])
        else:
            tt = torch.full((len(x),), t)
            old = net(x, tt, *tokenize(instead))
            eps = old + s * (net(x, tt, ids, mask) - old)
        x = move(sched, x, eps, t, to)
    return x


def null_text(net, sched, path, prompts, S, s, inner=10, lr=0.01):
    """At every step, tune the empty prompt's vectors (one set per image) until the guided step
    lands on the saved path. The network and the prompt stay as they are."""
    x, nulls, steps, (ids, mask) = path[0], [], grid_steps(S), tokenize(prompts)
    null = net.embed(tokenize([""] * len(x))[0]).clone()
    for k, (t, to) in enumerate(zip(steps[:-1], steps[1:])):
        null = null.detach().requires_grad_(True)
        opt = torch.optim.Adam([null], lr=lr)
        for _ in range(inner):
            y = move(sched, x, predict(net, x, t, ids, mask, s, null=null), t, to)
            loss = ((y - path[k + 1]) ** 2).flatten(1).mean(1).sum()
            opt.zero_grad()
            loss.backward()
            opt.step()
        nulls.append(null.detach())
        with torch.no_grad():
            x = move(sched, x, predict(net, x, t, ids, mask, s, null=nulls[-1]), t, to)
    return nulls


if __name__ == "__main__":
    images, labels, train, held, sched, tasks = setup()
    net, reader = load("base.pt"), Reader(images, labels, train)
    out = {"source": show(tasks.x[:4]), "before": tasks.before[:4], "after": tasks.after[:4], "side": tasks.side[:4].tolist(), "steps": {}, "runs": {}}
    print("invert and rebuild without guidance (s = 1)")
    print("steps   RMS error of the rebuilt scene   standard deviation of the inverted noise")
    for S in (10, 25, 50, 100, 250):
        path = invert(net, sched, tasks.x, tasks.before, S)
        err = float(rms(decode(net, sched, path[0], tasks.before, S), tasks.x).mean())
        out["steps"][S] = round(err, 4)
        print(f"{S:5}   {err:.4f}                           {path[0].std():.3f}", flush=True)

    S = 50
    path = invert(net, sched, tasks.x, tasks.before, S)
    black = tasks.x <= -0.99
    print(f"with 50 steps: {path[0][black].std():.3f} at pixels where the scene is black, {path[0][~black].std():.3f} at the others")
    print("\nrebuild with guidance, 50 steps, same prompt")
    print("inverted with   rebuilt with               RMS error   both digits read as before")

    def line(up, down, key, y):
        err, read = float(rms(y, tasks.x).mean()), float((reader.halves(y) == reader.halves(tasks.x)).all(1).float().mean())
        out["runs"][key] = {"error": round(err, 4), "read": round(read, 3), "pictures": show(y[:4])}
        print(f"{up:<15} {down:<26} {err:.4f}      {read:.3f}", flush=True)

    for s in (1, 2, 4, 7.5):
        line("s = 1", f"s = {s}", f"rebuild|{s}", decode(net, sched, path[0], tasks.before, S, s))
    up4 = invert(net, sched, tasks.x, tasks.before, S, 4)
    line("s = 4", "s = 4", "rebuild|4 both", decode(net, sched, up4[0], tasks.before, S, 4))
    tuned = null_text(net, sched, path, tasks.before, S, 4)
    line("s = 1", "s = 4, null-text tuned", "rebuild|4 null-text", decode(net, sched, path[0], tasks.before, S, 4, tuned))
    line("s = 1", "s = 4, old prompt as null", "rebuild|4 old prompt", decode(net, sched, path[0], tasks.before, S, 4, instead=tasks.before))

    print("\nother settings of the tuning, s = 4 (above: rate 0.01, 10 updates per step)")
    for lr, inner in ((0.05, 10), (0.2, 10), (0.05, 40)):
        y = decode(net, sched, path[0], tasks.before, S, 4, null_text(net, sched, path, tasks.before, S, 4, inner, lr))
        print(f"rate {lr}, {inner} updates per step: RMS error {rms(y, tasks.x).mean():.4f}", flush=True)

    print("\nedit: same inverted noise, new prompt, 50 steps")
    print("rebuilt with               edited as asked   kept half: RMS change   digit lost")
    for name, s, options in (("s = 1", 1, {}), ("s = 2", 2, {}), ("s = 4", 4, {}), ("s = 4, null-text tuned", 4, {"nulls": tuned}),
                             ("s = 2, old prompt as null", 2, {"instead": tasks.before}), ("s = 4, old prompt as null", 4, {"instead": tasks.before})):
        y = decode(net, sched, path[0], tasks.after, S, s, **options)
        r = tasks.score(reader, y)
        out["runs"]["edit|" + name] = {**{k: round(v, 3) for k, v in r.items()}, "pictures": show(y[:4])}
        print(f"{name:<26} {r['edited']:.3f}             {r['kept']:.3f}                   {r['moved']:.3f}", flush=True)
    with open("invert.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("\nsaved invert.json")
