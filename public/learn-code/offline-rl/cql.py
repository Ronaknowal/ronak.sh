"""One policy from one notebook: a clone, plain Q-learning, allowed actions (discrete BCQ) or CQL.

    python cql.py cql mixed 0          method, notebook, seed
    python cql.py plain careful 3      methods: clone, plain, allowed, cql

Every update uses the whole notebook through its counts. Released programs draw random
minibatches instead. Nothing here reads the exact model except the two last lines printed."""
import sys

import torch

from make_notebooks import count_table, make_notebook
from sail_cart import GAMMA, MILES, SAILS, START, WINDS, always, score, start_value

torch.set_num_threads(1)
# (step, slow copy) and the method's own number, chosen for mixed notebooks by compare.py
SETTINGS = {"plain": (1e-4, 0.06, None), "allowed": (3e-4, 0.01, 0.2), "cql": (3e-4, 0.03, 0.05)}
SCALE = 10.0            # the networks see rewards divided by 10; c_cql belongs to this size

# one row for each state: miles left and wind, both from -1 to 1
STATES_IN = torch.tensor([[2 * (m - 1) / (MILES - 1) - 1, 2 * w / (WINDS - 1) - 1]
                          for m in range(1, MILES + 1) for w in range(WINDS)])


def network(seed, hidden=32):
    torch.manual_seed(seed)
    return torch.nn.Sequential(torch.nn.Linear(2, hidden), torch.nn.ReLU(),
                               torch.nn.Linear(hidden, hidden), torch.nn.ReLU(),
                               torch.nn.Linear(hidden, SAILS))


def clone(tables, seed, updates=2000, lr=1e-3):
    """Behaviour cloning: predict the logged sail. Returns its chances for every state."""
    share = tables[0] / tables[0].sum()
    net = network(seed)
    optimiser = torch.optim.Adam(net.parameters(), lr)
    for _ in range(updates):
        loss = -(share * torch.log_softmax(net(STATES_IN), 1)).sum()
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    return torch.softmax(net(STATES_IN), 1).detach()


def learn_values(tables, seed, allowed=None, c_cql=0.0, updates=2000, lr=1e-3, kappa=0.03):
    """Q-learning on a notebook. `allowed` limits the maximum; c_cql > 0 adds the CQL penalty."""
    N, r, T = tables                      # tries, mean reward, share of next states (0 after an end)
    share = N / N.sum()                   # weight of each pair: how often it was logged
    in_state = share.sum(1)
    logged = share / in_state.clamp_min(1e-9)[:, None]
    allowed = torch.ones_like(N, dtype=torch.bool) if allowed is None else allowed
    net, slow = network(seed), network(seed)
    optimiser = torch.optim.Adam(net.parameters(), lr)
    for _ in range(updates):
        with torch.no_grad():
            after = slow(STATES_IN).masked_fill(~allowed, -torch.inf).max(1).values
            target = r / SCALE + GAMMA * T @ after
        Q = net(STATES_IN)
        loss = 0.5 * (share * (Q - target) ** 2).sum()                       # only logged pairs count
        push_down = torch.logsumexp(Q, 1)                                    # all five sails
        push_up = (logged * Q).sum(1)                                        # the logged sails
        loss = loss + c_cql * (in_state * (push_down - push_up)).sum()
        optimiser.zero_grad(); loss.backward(); optimiser.step()
        with torch.no_grad():
            for old, new in zip(slow.parameters(), net.parameters()):
                old.lerp_(new, kappa)
    return net(STATES_IN).detach()


def train(method, tables, seed):
    """Returns the chosen sail for each state, and the value promised at the start."""
    if method == "clone":
        return clone(tables, seed).argmax(1).numpy(), None
    lr, kappa, own = SETTINGS[method]
    if method == "allowed":
        chances = clone(tables, seed + 7000)
        allowed = chances >= own * chances.max(1, keepdim=True).values       # own: min_share
        Q = learn_values(tables, seed, allowed, lr=lr, kappa=kappa).masked_fill(~allowed, -torch.inf)
    else:
        Q = learn_values(tables, seed, c_cql=own or 0.0, lr=lr, kappa=kappa)  # own: c_cql
    promise = SCALE * float(torch.tensor(START, dtype=torch.float32) @ Q.max(1).values)
    return Q.argmax(1).numpy(), promise


if __name__ == "__main__":
    method, name, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
    tables = [torch.tensor(x, dtype=torch.float32) for x in count_table(make_notebook(name, 2000, seed))]
    sails, promise = train(method, tables, seed)
    print(f"{method} on the {name} notebook, seed {seed}")
    print("sail for wind 0 to 4, from 8 miles left (top) to 1:")
    print(sails.reshape(MILES, WINDS)[::-1])
    print("promise at the start:", "none" if promise is None else round(promise, 2))
    print(f"exact value {start_value(always(sails)):.2f}, normalised score {score(always(sails)):.0f}")
