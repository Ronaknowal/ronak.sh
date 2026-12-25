"""Recurrent Q-learning from stored pieces: with which memory should a piece begin?

    python archive_q.py                     one short comparison (about a minute)
    python archive_q.py stored 0.01 0 10    one arm, step size, first run, number of runs

Several independent runs are trained side by side: the first axis of every tensor is the run.
Each run has its own weights, its own replay store and its own play.
"""
import json
import sys
import time

import numpy as np
import torch

torch.set_num_threads(1)

STEPS = 8            # steps in one episode (see archive_env.py)
PIECE = 4            # trained steps in one piece, so an episode gives two pieces
HIDDEN = 16
GAMMA = 0.97         # a reward k steps later counts GAMMA**k
COPY_EVERY = 100     # updates between two copies into the slow network
CAPACITY = 2000      # episodes kept
EPS = 0.1            # chance of a random action while playing
NEW, BATCH = 4, 32   # episodes played and pieces replayed per update
UPDATES = 1000
ARMS = ("zero", "lead2", "lead4", "stored", "stored_lead2", "whole")


def new_network(runs, gen):
    def weights(rows, cols, scale=1.0):
        return torch.randn(runs, rows, cols, generator=gen) * scale / np.sqrt(rows)

    w = {}
    for name in "zrc":                                   # the three parts of a GRU
        w["W" + name] = weights(3 + HIDDEN, HIDDEN)
        w["b" + name] = torch.zeros(runs, 1, HIDDEN)
    w["Wq"], w["bq"] = weights(HIDDEN, 2, 0.1), torch.zeros(runs, 1, 2)
    return {k: v.requires_grad_() for k, v in w.items()}


def next_memory(w, obs, h):
    """h_t from o_t and h_{t-1}: one GRU step."""
    x = torch.cat([obs, h], -1)
    z = torch.sigmoid(x @ w["Wz"] + w["bz"])
    r = torch.sigmoid(x @ w["Wr"] + w["br"])
    c = torch.tanh(torch.cat([obs, r * h], -1) @ w["Wc"] + w["bc"])
    return (1 - z) * h + z * c


def read_out(w, h):
    """Q for both doors from memories of shape (run, batch, time, HIDDEN)."""
    return h @ w["Wq"][:, None] + w["bq"][:, None]


def observations(parcel):
    """The same numbers as archive_env.observation, for a whole batch of episodes."""
    obs = torch.zeros(*parcel.shape, STEPS, 3)
    obs[..., 0, 0] = (parcel == 0).float()
    obs[..., 0, 1] = (parcel == 1).float()
    obs[..., STEPS - 1, 2] = 1
    return obs


def unroll(w, obs, h):
    memories = []
    for t in range(obs.shape[2]):
        h = next_memory(w, obs[:, :, t], h)
        memories.append(h)
    return torch.stack(memories, 2)


def cut(x, start, length):
    """x[run, item, start:start+length] with another start for every item."""
    index = (start[..., None] + torch.arange(length))[..., None].expand(-1, -1, -1, x.shape[-1])
    return torch.gather(x, 2, index)


def evaluate(w, runs):
    """Greedy return averaged over the two parcels. Exact: the episode has no other chance in it."""
    with torch.no_grad():
        parcel = torch.tensor([[0, 1]]).expand(runs, 2)
        h = unroll(w, observations(parcel), torch.zeros(runs, 2, HIDDEN))
        door = read_out(w, h)[:, :, -1].argmax(-1)
        return ((door == parcel).float() * (1 + parcel)).mean(1).tolist()


def train(arm, step_size, first_run, runs, updates=UPDATES):
    assert arm in ARMS
    lead = int(arm[-1]) if arm[-1].isdigit() else 0
    use_stored = arm.startswith("stored")
    length = STEPS if arm == "whole" else PIECE
    gen = torch.Generator().manual_seed(first_run)
    w = new_network(runs, gen)
    w_slow = {k: v.detach().clone() for k, v in w.items()}
    adam = torch.optim.Adam(w.values(), lr=step_size)
    run = torch.arange(runs)[:, None]

    # the replay store: label, actions, and the memory the player had BEFORE each step
    store_parcel = torch.zeros(runs, CAPACITY, dtype=torch.long)
    store_action = torch.zeros(runs, CAPACITY, STEPS, dtype=torch.long)
    store_memory = torch.zeros(runs, CAPACITY, STEPS + 1, HIDDEN)
    size = place = 0
    untrained, checks = evaluate(w, runs), []

    for update in range(updates):
        with torch.no_grad():
            # 1. play whole episodes with the present network and store them
            n = NEW if update else 64
            parcel = torch.randint(2, (runs, n), generator=gen)
            h = unroll(w, observations(parcel), torch.zeros(runs, n, HIDDEN))
            action = read_out(w, h).argmax(-1)
            explore = torch.rand(action.shape, generator=gen) < EPS
            action = torch.where(explore, torch.randint(2, action.shape, generator=gen), action)
            slot = (place + torch.arange(n)) % CAPACITY
            store_parcel[:, slot], store_action[:, slot] = parcel, action
            store_memory[:, slot, 1:] = h
            place, size = (place + n) % CAPACITY, min(size + n, CAPACITY)

            # 2. draw pieces: an episode and the step at which the piece starts
            item = torch.randint(size, (runs, BATCH), generator=gen)
            start = torch.randint(STEPS // length, (runs, BATCH), generator=gen) * length
            parcel = store_parcel[run, item]
            obs = observations(parcel)
            obs_front = torch.cat([torch.zeros(runs, BATCH, lead, 3), obs], 2)
            obs_back = torch.cat([obs, torch.zeros(runs, BATCH, 1, 3)], 2)

        def first_memory(net):
            """Memory just before the first trained step."""
            h = torch.zeros(runs, BATCH, HIDDEN)
            if use_stored:
                h = store_memory[run, item, (start - lead).clamp(min=0)]
            if lead:
                with torch.no_grad():                        # the lead-in: no loss, no gradient
                    warm = cut(obs_front, start, lead)
                    inside = (start > 0).float()[..., None]  # nothing lies before the first step
                    for t in range(lead):
                        h = inside * next_memory(net, warm[:, :, t], h)
            return h

        # 3. values of the piece, and targets from the slow network
        q = read_out(w, unroll(w, cut(obs, start, length), first_memory(w)))
        with torch.no_grad():
            h_slow = unroll(w_slow, cut(obs_back, start, length + 1), first_memory(w_slow))
            q_slow = read_out(w_slow, h_slow)
            t = start[..., None] + torch.arange(length)
            terminated = (t == STEPS - 1).float()
            taken = torch.gather(store_action[run, item], 2, t)
            reward = terminated * (taken == parcel[..., None]).float() * (1 + parcel[..., None])
            target = reward + GAMMA * (1 - terminated) * q_slow[:, :, 1:].max(-1).values
        q_taken = torch.gather(q, 3, taken[..., None])[..., 0]
        loss = ((q_taken - target) ** 2).mean((1, 2)).sum()  # runs do not touch each other

        adam.zero_grad()
        loss.backward()
        for v in w.values():                                 # limit each gradient to length 1, run by run
            norm = v.grad.flatten(1).norm(dim=1).clamp(min=1.0)
            v.grad /= norm.view(-1, *[1] * (v.dim() - 1))
        adam.step()
        if (update + 1) % COPY_EVERY == 0:
            w_slow = {k: v.detach().clone() for k, v in w.items()}
        if (update + 1) % (updates // 10) == 0:
            checks.append(evaluate(w, runs))
    return {"arm": arm, "step_size": step_size, "first_run": first_run, "runs": runs,
            "updates": updates, "untrained": untrained, "checks": checks}


def report(result):
    checks = np.array(result["checks"])                      # (check, run)
    solved = int((checks[-1] == 1.5).sum())
    print(f"{result['arm']:13s} step size {result['step_size']:<6} solved {solved:2d} of {result['runs']}"
          f"   speed (mean of 10 checks) {checks.mean():.3f}", flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        arm, step_size, first_run, runs = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
        clock = time.process_time()
        result = train(arm, step_size, first_run, runs)
        result["cpu_seconds"] = time.process_time() - clock
        report(result)
        if len(sys.argv) > 5:
            json.dump(result, open(sys.argv[5], "w"))
    else:
        print("always the large door 1.00, a coin 0.75, best 1.50. 4 runs per arm, step size 0.01")
        for arm in ARMS:
            report(train(arm, 0.01, 5000, 4))
