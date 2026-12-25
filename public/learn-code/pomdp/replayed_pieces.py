"""A replayed piece begins in the middle. What should the memory be there?

First with beliefs, exactly. Then with the ten trained networks of the arm short-road-first.
"""
import numpy as np
import torch

import recurrent_policy as rp
from belief import after, move, weigh
from bridges import LOOKS, START

ROAD_LENGTH = 3
OLDER = [0, 50, 100, 150, 250, 350, 400]               # training step of the weights that stored the memory


def mean_gap(before, lead_in, at_lamp=True, swaps=True):
    """Mean distance of b(north) between a filter that starts at 1/2 and the true filter.

    `before` was read before the piece. Then `lead_in` steps are replayed by both.
    """
    step = move if swaps else (lambda b: b)

    def go(true, cold, left):
        if left == 0:
            return abs(true[0] - cold[0])
        true, cold = step(true), step(cold)
        if not at_lamp:                                # on the road there is nothing to read
            return go(true, cold, left - 1)
        total = 0.0
        for o in range(3):
            new, chance = weigh(true, o)
            total += chance * go(new, weigh(cold, o)[0], left - 1)
        return total
    return go(after(before), START, lead_in)


def lead_in_memory(net, m):
    """Memory at the end of every string of readings if only its last m readings are replayed from zero."""
    out = []
    for t in range(LOOKS):
        n = 3 ** (t + 1)
        h = torch.zeros(n, rp.UNITS)
        for back in range(min(m, t + 1) - 1, -1, -1):
            h = net.memory(rp.ONE_HOT[(torch.arange(n) // 3 ** back) % 3], h)
        out.append(h)
    return torch.cat(out)


if __name__ == "__main__":
    print("beliefs: mean gap after a zero start, true belief 0.944 (three flashes north before the piece)")
    print("readings or steps replayed   " + " ".join(f"{m:5d}" for m in range(9)))
    for name, options in [("at the lamp", {}), ("on the road", {"at_lamp": False}),
                          ("on the road, no swaps", {"at_lamp": False, "swaps": False})]:
        print(f"{name:28s} " + " ".join(f"{mean_gap('NNN', m, **options):5.3f}" for m in range(9)))

    torch.set_num_threads(2)
    table = {}
    kept = np.load("recurrent_runs.npz")["short-road-first/kept"]
    with torch.no_grad():
        for history in kept:                           # one trained network, with its older weights
            net = rp.load(history[-1])
            starts = {"whole episode": torch.cat(net.at_the_lamp()), "zero": lead_in_memory(net, 0)}
            starts |= {f"lead-in {m}": lead_in_memory(net, m) for m in range(1, 8)}
            starts |= {f"stored, step {s}": torch.cat(rp.load(history[s // rp.KEEP_EVERY]).at_the_lamp()) for s in OLDER}
            for name, h in starts.items():
                table.setdefault(name, []).append(rp.expected_return(net, ROAD_LENGTH, likelier=True, at_river=h).item())
    print("\nnetworks: exact return if the memory is replaced where the road begins (ten runs)")
    print("start of the piece        IQM      lowest   highest")
    for name, x in table.items():
        print(f"{name:20s} {rp.iqm(np.array(x)):8.3f}   {min(x):8.3f}  {max(x):8.3f}")
