"""What the same labels give without any masked training. One json for each seed.

pixels: the mats themselves. frequencies: how strong every stripe pattern is. words: how often each patch shape of the
k-means vocabulary occurs, no network at all. untrained: the encoder before its first step.

    python rivals.py <out folder> <words for raw patches> <words for evened-out patches> <seeds ...> [--validation]"""
import json, sys, time
from pathlib import Path

import numpy as np
import torch

import targets
from mae import Encoder
from mats import frequency_sizes, make_mats
from score import read
from study import PARTS, pictures

READ = ("labelled", "validation", "test")


def untrained(seed, x):
    torch.manual_seed(seed)
    e = Encoder()
    with torch.no_grad():
        return torch.cat([e(q).mean(1) for q in torch.tensor(x).split(500)]).numpy()


def rivals(seed, K_raw, K_even, only=False):
    x = {q: pictures(seed, q) for q in READ}
    whole = {q: make_mats(PARTS[q][1], 10 * seed + PARTS[q][0])["x"] for q in READ}
    free = torch.tensor(pictures(seed, "unlabelled"))
    arms = dict(pixels={q: x[q].reshape(len(x[q]), -1) for q in READ}, frequencies={q: frequency_sizes(whole[q]) for q in READ},
                untrained={q: untrained(seed, x[q]) for q in READ})
    for name, K, form in (("counts-raw", K_raw, lambda p: p), ("counts-evened", K_even, targets.evened_out)):
        for k in K if isinstance(K, (list, tuple)) else [K]:
            words = targets.find_words(form(free), k, seed)
            arms[f"{name}-{k}"] = {q: targets.word_counts(form(torch.tensor(x[q])), words).numpy() for q in READ}
    if not only:                                         # floors for the two changed worlds
        dark = {q: pictures(seed, q, lamp=False) for q in READ}
        arms["untrained-no-lamp"] = {q: untrained(seed, dark[q]) for q in READ}
        arms["untrained-evened"] = {q: untrained(seed, targets.evened_out(torch.tensor(x[q])).numpy()) for q in READ}
    return {n: read(f, seed, only) for n, f in arms.items()}


if __name__ == "__main__":
    torch.set_num_threads(1)
    only = "--validation" in sys.argv
    out, raw, even, *seeds = [q for q in sys.argv[1:] if q[:2] != "--"]
    raw, even = [[int(k) for k in q.split(",")] for q in (raw, even)]
    Path(out).mkdir(exist_ok=True, parents=True)
    for s in map(int, seeds):
        t = time.time(); got = rivals(s, raw, even, only)
        (Path(out) / f"rivals{'-validation' if only else ''}_Kraw{'-'.join(map(str, raw))}_Keven{'-'.join(map(str, even))}_s{s}.json").write_text(json.dumps(got))
        print(s, {n: round(r["weave"], 3) for n, r in got.items()}, f"{time.time() - t:.0f} s", flush=True)
