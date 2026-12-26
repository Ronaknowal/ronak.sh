"""Would a longer exam catch up? Both repairs, three boxes of their own (seeds 300 to 302), 5,000 steps instead of 1,000,
beside the same network trained on 100 labelled prints of each kind alone (step size 0.003, 4,800 steps, changed copies)
and edge directions. Every score is printed. On a processor, about ten minutes.
"""
import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

import prints
import ssl_eval
from turns import PRINTS, RATE, network, pixels_in, run

torch.set_num_threads(1)
f = prints.REPAIRS["both"]
print(f"{'seed':<6}{'training':<24}{'20 labels':>10}{'100 labels':>12}")
for seed in (300, 301, 302):
    torch.manual_seed(seed)
    unlabelled = pixels_in(f(prints.make(4000, 10 * seed)[0]))
    (a, ya), (b, yb) = prints.make(1600, 10 * seed + 2), prints.make(1500, 10 * seed + 3)
    a, b = f(a), f(b)
    draws = {n: ssl_eval.few_label_draws(ya, np.arange(1600), n, repeats, seed) for n, repeats in ((20, 20), (100, 5))}

    def kind_scores(probe, test):
        return [(ssl_eval.few_label_probe(probe, ya, test, d) == yb).mean() for d in draws.values()]

    encoder, head = network()
    optimiser, k = torch.optim.Adam([*encoder.parameters(), *head.parameters()], RATE), torch.arange(4).repeat_interleave(PRINTS)
    for step in range(1, 5001):
        x = unlabelled[torch.randint(0, 4000, (PRINTS,))]
        loss = F.cross_entropy(head(encoder(torch.cat([torch.rot90(x, t, (2, 3)) for t in range(4)]))), k)
        optimiser.zero_grad(); loss.backward(); optimiser.step()
        if step in (1000, 5000):
            print(f"{seed:<6}{f'exam, {step} steps':<24}" + "{:10.3f}{:12.3f}".format(*kind_scores(run(encoder, a), run(encoder, b))), flush=True)
    print(f"{seed:<6}{'edge directions':<24}" + "{:10.3f}{:12.3f}".format(*kind_scores(prints.edges(a), prints.edges(b))), flush=True)

    shares = []
    for pick in draws[100][:2]:                 # the first two draws, as in labels_only.py
        X, Y = pixels_in(a[pick]), torch.tensor(ya[pick])
        encoder, head = network(8); net = nn.Sequential(encoder, head); optimiser = torch.optim.Adam(net.parameters(), .003)
        for _ in range(4800):
            i = torch.randint(0, len(X), (64,))
            x = torch.roll(X[i], torch.randint(-2, 3, (2,)).tolist(), (-2, -1))
            loss = F.cross_entropy(net(x.flip(-1) if torch.rand(1) < .5 else x), Y[i])
            optimiser.zero_grad(); loss.backward(); optimiser.step()
        shares.append((run(net, b).argmax(1) == yb).mean())
    print(f"{seed:<6}{'labels alone':<24}{'':>10}{np.mean(shares):12.3f}", flush=True)
