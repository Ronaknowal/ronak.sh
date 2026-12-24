"""Open the test set, once, with every choice already written down in choices.py and test-plan.md.

Trains the chosen models with five seeds on training sets A and B and keeps them. Only when all of them are
there are the test pictures drawn and scored. Every score of every picture goes to work/final.npz, and
report.py turns them into tables. Stopped halfway, it goes on where it was."""
import sys
import time
from pathlib import Path

import numpy as np
import torch
from scipy.ndimage import gaussian_filter

import choices
from features import DEVICE, encoder, features, load_features
from finetune import STARTS, Top, fine_tune, kept_tokens, last_layer, tokens
from network import POLICIES, scores, small_network, train
from probe import probe
from shelf import WORK, load, make_set

CONDITIONS = ["clean", "blur 1", "blur 2", "noise 1", "noise 2", "dark 1", "dark 2"]
SEEDS = range(5)


def altered(pictures, condition):
    """Blur of 1.2 or 2.4 pixels; noise of 0.12 or 0.25; brightness times 0.35 or 0.18 (codes scaled to 0-1)."""
    if condition == "clean":
        return pictures
    x, (what, strength) = pictures / 255, condition.split()
    i = int(strength) - 1
    if what == "blur":
        x = gaussian_filter(x, (0, (1.2, 2.4)[i], (1.2, 2.4)[i], 0))
    elif what == "noise":
        x = x + np.random.default_rng(5).normal(0, (.12, .25)[i], x.shape)
    else:
        x = x * (.35, .18)[i]
    return (np.clip(x, 0, 1) * 255).round().astype("uint8")


def keep(write, file):
    """Write under another name, then rename: a job stopped halfway leaves no broken file."""
    part = file.with_name("part-" + file.name)
    write(part)
    part.replace(file)


def test_set():
    file = WORK / "test.npz"
    if not file.exists():
        d = make_set("test", 60, 4, 301)
        keep(lambda f: np.savez(f, **d), file)
    return dict(np.load(file))


def ready():
    plan = Path("test-plan.md").read_text(encoding="utf8")
    return "## Part 2" in plan and "Part 2 is complete." in plan and all(hasattr(choices, k) for k in ("POLICY", "C", "FINE_TUNE", "RATE"))


if __name__ == "__main__":
    if not ready():
        sys.exit("The plan or choices.py is not complete. No test picture was drawn.")
    began, probes, clip = time.time(), {}, None
    for data in "AB":
        t = load(f"train-{data}")
        probes[data] = probe(load_features(f"train-{data}"), t["y"], choices.C)
        for seed in SEEDS:
            for name in ("no change", choices.POLICY):
                file = WORK / f"network-{data}-{seed}-{list(POLICIES).index(name)}.pt"
                if not file.exists():
                    net = train(t["x"], t["y"], seed, POLICIES[name])
                    keep(lambda f: torch.save(net.state_dict(), f), file)
            file = WORK / f"fine-tuned-{data}-{seed}.pt"
            if not file.exists():
                clip = clip or encoder()
                layer = last_layer(probes[data], seed if STARTS[choices.FINE_TUNE] else None)
                top = fine_tune(clip, probes[data], layer, kept_tokens(clip, f"train-{data}"), t["y"], seed, choices.RATE)
                keep(lambda f: torch.save(top.state_dict(), f), file)
            print(f"set {data}, seed {seed} trained, {time.time() - began:.0f} s", flush=True)

    clip, d, v, so_far = clip or encoder(), test_set(), load("validation"), WORK / "scores-so-far.npz"
    out = dict(np.load(so_far)) if so_far.exists() else {}

    def note(key, s):
        out[key] = s.astype("float32")
        keep(lambda f: np.savez(f, **out), so_far)

    networks, tops = {}, {}
    for data in "AB":
        for seed in SEEDS:
            for name in ("no change", choices.POLICY):
                net = small_network().to(DEVICE)
                net.load_state_dict(torch.load(WORK / f"network-{data}-{seed}-{list(POLICIES).index(name)}.pt"))
                networks[data, seed, name] = net.eval()
            top = Top(clip, probes[data], last_layer(probes[data])).to(DEVICE)
            top.load_state_dict(torch.load(WORK / f"fine-tuned-{data}-{seed}.pt"))
            tops[data, seed, "fine-tuned"] = top.eval()
        note(f"{data}|0|probe|validation", probes[data].decision_function(load_features("validation")))
    for key, net in networks.items():
        note("|".join(map(str, key)) + "|validation", scores(net, v["x"]))
    for c in CONDITIONS:
        if all(f"{data}|{seed}|fine-tuned|{c}" in out for data in "AB" for seed in SEEDS):      # scored by a job that was stopped
            continue
        x = altered(d["x"], c)
        for key, net in networks.items():
            note("|".join(map(str, key)) + f"|{c}", scores(net, x))
        f = features(clip, x)
        keep(lambda name: np.save(name, f.astype("float32")), WORK / f"test-{c.replace(' ', '-')}-features.npy")
        for data in "AB":
            note(f"{data}|0|probe|{c}", probes[data].decision_function(f))
        parts = {key: [] for key in tops}
        for i in range(0, len(x), 256):
            z = tokens(clip, x[i:i + 256]).to(DEVICE).float()
            with torch.inference_mode():
                for key, top in tops.items():
                    parts[key].append(top(z).cpu().numpy())
        for key, p in parts.items():
            note("|".join(map(str, key)) + f"|{c}", np.concatenate(p))
        print(f"{c} scored, {time.time() - began:.0f} s", flush=True)
    keep(lambda f: np.savez_compressed(f, **out), WORK / "final.npz")
    print(f"{len(d['y'])} test pictures, {len(out)} lists of scores, {time.time() - began:.0f} s on {DEVICE}")
