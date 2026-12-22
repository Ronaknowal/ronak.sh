"""Prompt-to-Prompt: change one word, keep the attention maps.

Two samplers run side by side from the same noise, one with the old prompt and one with the new
prompt. During the first part of the run the new one uses the old one's cross-attention maps. First
on scenes the model generated itself, then on real scenes, whose old run is the path saved by
DDIM inversion. Last, a mask read from the attention maps copies the old run outside the edited word.
Reads base.pt, writes p2p.json.
"""
import json

import torch

from edit_core import HALF, Reader, Tasks, ddim, grid_steps, load, move, predict, setup, show, tokenize


@torch.no_grad()
def edit_word(net, sched, x, before, after, share, S=50, s=2.0, path=None, word=None, level=0.5):
    """Returns the old run's result, the new run's result and the last mask (or None).

    share: the part of the run, counted from the noisy end, during which maps are injected.
    path: states of a saved old run, x_T first (from inversion); otherwise the old run is sampled.
    word: index of the changed word per image; if given, the old run is copied outside its mask,
    the places whose attention to the word, summed over the run so far, exceeds level x maximum."""
    (ids, mask), (new_ids, new_mask), layers = tokenize(before), tokenize(after), net.attentions()
    old = new = x
    seen, m, steps = 0.0, None, grid_steps(S)
    for k, (t, to) in enumerate(zip(steps[:-1], steps[1:])):
        tt = torch.full((len(x),), t)
        e_old = net(old, tt, ids, mask)
        maps = [layer.last for layer in layers]                      # the old run's attention
        if k < share * S:
            for layer, given in zip(layers, maps):
                layer.replace = given
        e_new = net(new, tt, new_ids, new_mask)
        for layer in layers:
            layer.replace = None
        own = [layer.last for layer in layers]                       # what the new prompt would attend to
        if s != 1:
            ids0, mask0 = tokenize([""] * len(x))
            z_new = net(new, tt, ids0, mask0)
            e_new = z_new + s * (e_new - z_new)
            if path is None:
                z_old = net(old, tt, ids0, mask0)
                e_old = z_old + s * (e_old - z_old)
        old = path[k + 1] if path is not None else move(sched, old, e_old, t, to)
        new = move(sched, new, e_new, t, to)
        if word is not None:                                          # mask: where the changed word is read
            seen = seen + sum(maps) + sum(own)
            m = seen[torch.arange(len(x)), :, word].view(-1, 1, 4, 10)
            m = nn_up((m / m.amax((2, 3), keepdim=True) > level).float())
            new = m * new + (1 - m) * old
    return old, new, m


def nn_up(m):
    return torch.nn.functional.interpolate(m, scale_factor=2, mode="nearest")


if __name__ == "__main__":
    from invert import invert

    images, labels, train, held, sched, tasks = setup()
    net, reader = load("base.pt"), Reader(images, labels, train)
    noise = torch.randn(tasks.x.shape, generator=torch.Generator().manual_seed(31))
    word = tasks.side * 2                                             # word 0 or word 2 of "a and b"
    out = {"before": tasks.before[:4], "after": tasks.after[:4], "side": tasks.side[:4].tolist(), "real": show(tasks.x[:4]), "runs": {}}

    def report(name, key, y, source, more=""):
        r = tasks.score(reader, y, source)
        out["runs"][key] = {**{k: round(v, 3) for k, v in r.items()}, "pictures": show(y[:4])}
        print(f"{name:<34} {r['edited']:.3f}             {r['kept']:.3f}                   {r['moved']:.3f}{more}", flush=True)

    header = "maps injected for the first ...    edited as asked   kept half: RMS change   digit lost"
    print("generated scenes, s = 2, 50 steps\n" + header)
    other = ddim(net, sched, torch.randn(noise.shape, generator=torch.Generator().manual_seed(32)), tasks.after, grid_steps(50), 2.0)
    for share in (0, 0.2, 0.4, 0.6, 0.8, 1):
        old, new, _ = edit_word(net, sched, noise, tasks.before, tasks.after, share)
        if share == 0:
            out["generated"] = show(old[:4])
            report("no pairing: fresh noise", "generated|fresh", other, old)
        report(f"{share:.0%} of the steps", f"generated|{share}", new, old)

    path = invert(net, sched, tasks.x, tasks.before, 50)
    print("\nreal scenes, inverted, s = 2, 50 steps\n" + header)
    for share in (0, 0.4, 0.8):
        report(f"{share:.0%} of the steps", f"real|{share}", edit_word(net, sched, path[0], tasks.before, tasks.after, share, path=path)[1], tasks.x)
    print("\nthe same with maps for 40% of the steps, copying the old run where the changed word is not read")
    print("mask: attention above ...          edited as asked   kept half: RMS change   digit lost   share of the picture in the mask")
    for level in (0.7, 0.5, 0.3, 0.1):
        _, y, m = edit_word(net, sched, path[0], tasks.before, tasks.after, 0.4, path=path, word=word, level=level)
        report(f"{level} of its maximum", f"mask|{level}", y, tasks.x, f"        {m.mean():.2f}")
        out["runs"][f"mask|{level}"]["mask"] = m[:4].flatten(1).int().tolist()
    print("\nthreshold 0.3, chosen on the scenes above, on other scenes built from held-out digits")
    for seed in (6, 7):
        fresh = Tasks(images, labels, held, seed=seed)
        up = invert(net, sched, fresh.x, fresh.before, 50)
        r = fresh.score(reader, edit_word(net, sched, up[0], fresh.before, fresh.after, 0.4, path=up, word=fresh.side * 2, level=0.3)[1])
        out["runs"][f"fresh|{seed}"] = {k: round(v, 4) for k, v in r.items()}
        print(f"200 scenes, seed {seed}: edited {r['edited']:.3f}, kept half {r['kept']:.4f}, digit lost {r['moved']:.3f}", flush=True)
    with open("p2p.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    print("\nsaved p2p.json")
