"""Four small learners for a school week of three breaks, trained by reward alone or with a belief.

    recurrent   a memory (GRU); the policy reads it; only the tea trains it
    foretell    the same memory is trained to foretell what the next walk shows;
                the policy reads the four chances, and its slope does not reach the memory
    exact       the policy is handed the exact belief
    forgets     no memory: the policy sees only the present break's last walk

    python learners.py recurrent 0.3        20 runs with entropy bonus 0.3, seeds from 100

Every arm is told the place, the minute, the break, and what the last walk of this break showed.
Several networks train side by side: the first axis of every array is the run.
"""
import json
import math
import os
import sys
import time

os.environ.setdefault("OMP_NUM_THREADS", "1")
import torch
import torch.nn.functional as F

torch.set_num_threads(1)
SHARE = torch.tensor([.4, .3, .2, .1])
MINUTES, BREAKS, MOMENTS, MEMORY = 8, 3, 15, 24
PLACES, MAP, BELL = 7, 4, 6                 # classroom, hall, four doors, bell; the walk number 4 goes to the map
SEEN = PLACES + 1 + BREAKS + 5 + 2 + 4
ARMS = ("recurrent", "foretell", "exact", "forgets")


class Net:
    def __init__(net, runs, g):
        def w(a, b, scale=1.):
            return (torch.randn(runs, a, b, generator=g) * scale / math.sqrt(a)).requires_grad_()

        def zero(b):
            return torch.zeros(runs, 1, b).requires_grad_()

        both, net.runs = SEEN + MEMORY, runs
        net.w = dict(keep=w(both, MEMORY), reset=w(both, MEMORY), fresh=w(both, MEMORY), keep0=zero(MEMORY),
                     bel=w(MEMORY, 4, .1), bel0=zero(4),
                     hid=w(SEEN + MEMORY + 4, 32), hid0=zero(32), out=w(32, 6, .1), out0=zero(6))


def play(net, arm, school, g=None):
    """Play whole weeks. Without a generator the likeliest walk is taken."""
    runs, weeks = school.shape
    w, zeros = net.w, torch.zeros
    place, k = zeros(runs, weeks, dtype=torch.long), zeros(runs, weeks, dtype=torch.long)
    t, memory = zeros(runs, weeks), zeros(runs, weeks, MEMORY)
    walk, result, sign = zeros(runs, weeks, 5), zeros(runs, weeks, 2), zeros(runs, weeks, 4)
    b, log = SHARE.expand(runs, weeks, 4).clone(), []
    for _ in range(MOMENTS):
        bell = place == BELL                 # at the bell the network reads the last walk and chooses nothing
        live = ((k < BREAKS) & ~bell).float()
        x = torch.cat([F.one_hot(place, PLACES).float(), t[..., None] / MINUTES,
                       F.one_hot(k.clamp(max=BREAKS - 1), BREAKS).float(), walk, result, sign], 2)
        xm = torch.cat([x, memory], 2)
        z = torch.sigmoid(xm.bmm(w["keep"]) + w["keep0"])
        r = torch.sigmoid(xm.bmm(w["reset"]))
        memory = (1 - z) * memory + z * torch.tanh(torch.cat([x, r * memory], 2).bmm(w["fresh"]))
        own = torch.log_softmax(memory.bmm(w["bel"]) + w["bel0"], 2)
        reads = memory if arm == "recurrent" else memory * 0
        told = own.exp().detach() if arm == "foretell" else b if arm == "exact" else b * 0
        y = torch.tanh(torch.cat([x, reads, told], 2).bmm(w["hid"]) + w["hid0"]).bmm(w["out"]) + w["out0"]
        score = y[..., :5] - 1e9 * F.pad((place != 0).float()[..., None], (4, 0))     # the hall only from the classroom
        logp = torch.log_softmax(score, 2)
        if g is None:
            a = logp.argmax(2)
        else:
            noise = torch.rand(logp.shape, generator=g).clamp(1e-9, 1 - 1e-7)
            a = (logp.detach() - torch.log(-torch.log(noise))).argmax(2)
        to_map = a == MAP
        t2 = t + torch.where(to_map, 1., 2.)
        fits = (t2 <= MINUTES) & (live > 0)
        tea = fits & (a == school)
        door, read = fits & ~to_map, fits & to_map
        pay = torch.where(tea, MINUTES - t2, zeros(()))
        log.append((logp, a, pay, y[..., 5], live, own, door.float(), tea.float(), read.float()))
        walk = F.one_hot(a, 5).float() * fits[..., None]
        result = torch.stack([(door & ~tea).float(), tea.float()], 2)
        right = F.one_hot(school, 4).float()
        sign = right * read[..., None]
        crossed = b * (1 - F.one_hot(a.clamp(max=3), 4) * (door & ~tea)[..., None].float())
        b = torch.where((tea | read)[..., None], right, crossed / crossed.sum(2, keepdim=True).clamp(min=1e-9))
        end = (tea | ~fits | (t2 >= MINUTES)) & (live > 0)
        went = torch.where(end, BELL, torch.where(to_map, 1, a + 2))
        place = torch.where(bell | (k >= BREAKS), 0, went)
        t = torch.where(end | bell, 0., t2)
        k = k + bell.long()
    return [torch.stack(v, 2) for v in zip(*log)]


def score(net, arm):
    """Exact mean minutes of a week: one played week for each school, weighted by its share."""
    with torch.no_grad():
        log = play(net, arm, torch.arange(4).expand(net.runs, 4))
        return (log[2].sum(2) * SHARE).sum(1), log[1][:, 0, 0], log[5][:, 0, 0].exp()


def next_walk_loss(own, a, school, door, tea, read):
    """How badly the belief foretold what the NEXT walk showed: tea or not at a door, the name on the map.

    The walk was chosen from the record so far. Asking about later doors too would teach a wrong belief."""
    p = own.exp().clamp(1e-6, 1 - 1e-6)
    at_door = p.gather(3, a.clamp(max=3)[..., None])[..., 0]
    named = p.gather(3, school[:, :, None, None].expand(-1, -1, MOMENTS, 1))[..., 0]
    return -torch.where(tea > 0, at_door.log(), (1 - at_door).log()) * door - named.log() * read


def train(arm, push, seed=100, runs=20, rate=.03, weeks=64, steps=100):
    g = torch.Generator().manual_seed(seed)
    net = Net(runs, g)
    weights = list(net.w.values())
    opt = torch.optim.Adam(weights, rate)
    for s in range(steps):
        left = 1 - s / steps
        for group in opt.param_groups:
            group["lr"] = rate * min(1, 2 * left + .02)
        school = torch.multinomial(SHARE, runs * weeks, True, generator=g).view(runs, weeks)
        logp, a, pay, guess, live, own, door, tea, read = play(net, arm, school, g)
        moments = live.sum((1, 2), keepdim=True)
        later = pay.flip(2).cumsum(2).flip(2) / 18
        gain = (later - guess).detach() * live
        gain = gain / ((gain ** 2).sum((1, 2), keepdim=True) / moments).sqrt().add(1e-6)
        chosen = logp.gather(3, a[..., None])[..., 0]
        entropy = -(logp.exp() * logp.clamp(min=-50)).sum(3)
        each = -chosen * gain + .5 * (guess - later) ** 2 - push * left * entropy
        if arm == "foretell":
            each = each + next_walk_loss(own, a, school, door, tea, read)
        loss = ((each * live).sum((1, 2)) / moments[:, 0, 0]).sum()
        opt.zero_grad()
        loss.backward()
        grads = [w.grad for w in weights if w.grad is not None]
        size = torch.sqrt(sum((v ** 2).sum((1, 2), keepdim=True) for v in grads))
        for v in grads:                                    # each run is clipped on its own
            v.mul_(torch.clamp(1 / (size + 1e-8), max=1))
        opt.step()
    return net


if __name__ == "__main__":
    arm, push = sys.argv[1], float(sys.argv[2])
    seed, runs = (int(v) for v in sys.argv[3:5]) if len(sys.argv) > 4 else (100, 20)
    start = time.process_time()
    net = train(arm, push, seed, runs)
    minutes, first, belief = score(net, arm)
    minutes = [round(v, 3) for v in minutes.tolist()]
    print(f"{arm}, entropy bonus {push}: minutes of 18 in {runs} runs")
    print("  ".join(f"{v:.1f}" for v in minutes))
    print(f"mean {sum(minutes) / runs:.2f}; 17.0 in {sum(abs(v - 17) < 1e-3 for v in minutes)}; first walk to the map in {int((first == MAP).sum())}")
    if arm == "foretell":
        print("learned belief before the first walk, mean of the runs:", " ".join(f"{v:.3f}" for v in belief.mean(0).tolist()))
    row = dict(arm=arm, push=push, seed=seed, minutes=minutes, first=first.tolist(), start=belief.tolist() if arm == "foretell" else None,
               seconds=round(time.process_time() - start, 1))
    json.dump(row, open(f"runs-{arm}-{push}-seed{seed}.json", "w"))
    print(f"processor time {row['seconds']} s", file=sys.stderr)
