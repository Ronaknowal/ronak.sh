"""An exam that marks itself: turn a print, ask how far it was turned. One box, one training, on the processor.

python turns.py [none|cover|level|both] [seed]
"""
import sys
import time

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

import prints
import ssl_eval

STEPS, PRINTS, RATE = 1000, 16, 0.003           # steps, prints in one step, step size


def network(answers=4):
    """Encoder: three layers with stride 2, 576 numbers h. Head: one hidden layer, thrown away later."""
    encoder = nn.Sequential(nn.Conv2d(3, 12, 3, 2, 1), nn.ReLU(), nn.Conv2d(12, 24, 3, 2, 1), nn.ReLU(),
                            nn.Conv2d(24, 36, 3, 2, 1), nn.ReLU(), nn.Flatten())
    head = nn.Sequential(nn.Linear(576, 64), nn.ReLU(), nn.Linear(64, answers))
    return encoder, head


def pixels_in(x):
    return torch.tensor(x, dtype=torch.float32) * 4 - 2


@torch.no_grad()
def run(net, x):
    return torch.cat([net(part) for part in pixels_in(x).split(500)]).numpy()


def exam(encoder, head, x):
    """Share of right answers over all four turns of every print."""
    return np.mean([(run(nn.Sequential(encoder, head), prints.turn(x, k)).argmax(1) == k).mean() for k in range(4)])


def main(box="none", seed=0):
    torch.manual_seed(seed); torch.set_num_threads(1)
    repair = prints.REPAIRS[box]
    unlabelled = pixels_in(repair(prints.make(4000, 10 * seed)[0]))
    labelled, kinds = prints.make(1600, 10 * seed + 2)
    new, new_kinds = prints.make(1500, 10 * seed + 3)
    labelled, new = repair(labelled), repair(new)
    draws = ssl_eval.few_label_draws(kinds, np.arange(len(kinds)), 20, 20, seed)

    def kind_score(encoder):                    # linear probe, 20 labelled prints of each kind, 20 draws
        return (ssl_eval.few_label_probe(run(encoder, labelled), kinds, run(encoder, new), draws) == new_kinds).mean()

    encoder, head = network()
    optimiser = torch.optim.Adam([*encoder.parameters(), *head.parameters()], RATE)
    k = torch.arange(4).repeat_interleave(PRINTS)                        # the answers: we made them
    print(f"box: {box}, seed {seed}\nbefore: exam {exam(encoder, head, new):.2f}, kind {kind_score(encoder):.2f}")
    start = time.process_time()
    for _ in range(STEPS):
        x = unlabelled[torch.randint(0, len(unlabelled), (PRINTS,))]
        x = torch.cat([torch.rot90(x, turns, (2, 3)) for turns in range(4)])
        loss = F.cross_entropy(head(encoder(x)), k)
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    seconds = time.process_time() - start
    print(f"after:  exam {exam(encoder, head, new):.2f}, kind {kind_score(encoder):.2f}")
    print(f"kind score of edge directions, no training: {(ssl_eval.few_label_probe(prints.edges(labelled), kinds, prints.edges(new), draws) == new_kinds).mean():.2f}")
    print(f"{STEPS} steps took {seconds:.0f} s of processor time", file=sys.stderr)


if __name__ == "__main__":
    main(*sys.argv[1:2], *map(int, sys.argv[2:3]))
