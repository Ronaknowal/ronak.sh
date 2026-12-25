"""PPO on the icing slide, several runs side by side, each with its own random numbers.

What the acting part sees, by name:
  "last look"        the newest look and the time left
  "+ own pushes"     also its own last five pushes
  "+ past looks"     also the five looks before the newest one
All three use a network of the same size; inputs that a policy may not see are set to 0.
While training, the part that judges (the critic) is told the machine's settings. The part that
acts never is. On the machine only the acting part runs.
"""
import numpy as np
import torch

from slide import STEPS, NOISE, draw_machines, draw_starts, move, reward_of

torch.set_num_threads(1)
LOOKS, PUSHES = 6, 5
INPUTS = 2 * LOOKS + PUSHES + 1                 # each look twice: coarse (d/10) and fine (tanh d)
SEES = {"last look": (1, 0), "+ own pushes": (1, PUSHES), "+ past looks": (LOOKS, PUSHES)}
GAMMA, LAMBDA, CLIP, C_V = 0.97, 0.95, 0.2, 0.5
COPIES, PASSES, BATCH = 64, 5, 640


def view(looks, pushes, t, sees):
    """Build the network's input. looks[..., 0] and pushes[..., 0] are the newest."""
    n_looks, n_pushes = SEES[sees]
    looks = np.where(np.arange(LOOKS) < n_looks, looks, 0)
    pushes = np.where(np.arange(PUSHES) < n_pushes, pushes, 0)
    left = np.full(looks.shape[:-1] + (1,), 1 - t / STEPS)
    return np.concatenate([looks / 10, np.tanh(looks), pushes, left], -1).astype(np.float32)


def network(generators, sizes, last_gain):
    weights = []
    for i, (a, b) in enumerate(zip(sizes[:-1], sizes[1:])):
        w = torch.empty(len(generators), a, b)
        for r, g in enumerate(generators):
            torch.nn.init.orthogonal_(w[r], gain=last_gain if i == len(sizes) - 2 else 2 ** 0.5, generator=g)
        weights += [w.requires_grad_(), torch.zeros(len(generators), 1, b, requires_grad=True)]
    return weights


def forward(weights, x):
    for i in range(0, len(weights), 2):
        x = torch.baddbmm(weights[i + 1], x, weights[i])
        if i + 2 < len(weights):
            x = torch.tanh(x)
    return x[..., 0]


def policy_of(actor, sees, freeze_looks=False):
    """The finished policy, exploration off, in the form play() expects: (runs, trays)."""
    memory = {}

    def policy(t, look):
        look = np.broadcast_to(look, (actor[0].shape[0], look.shape[-1]))
        if t == 0 or freeze_looks:
            memory["looks"] = np.repeat(look[..., None], LOOKS, -1)
        if t == 0:
            memory["pushes"] = np.zeros(look.shape + (PUSHES,))
        if t > 0 and not freeze_looks:
            memory["looks"] = np.concatenate([look[..., None], memory["looks"][..., :-1]], -1)
        with torch.no_grad():
            push = forward(actor, torch.from_numpy(view(memory["looks"], memory["pushes"], t, sees))).numpy()
        push = np.clip(push, -1, 1)
        memory["pushes"] = np.concatenate([push[..., None], memory["pushes"][..., :-1]], -1)
        return push
    policy.runs = actor[0].shape[0]
    return policy


def settings_for_critic(m):
    return np.stack([np.log(m["strength"]), m["delay"] / 3, np.log(m["lag"]) + 3], -1).astype(np.float32)


def untrained(seeds):
    return network([torch.Generator().manual_seed(int(s)) for s in seeds], [INPUTS, 64, 64, 1], 0.01)


def train(trained_on, sees, seeds, step_size, updates=120, log=None):
    """trained_on: the name of a range, or a list with one machine (dict of numbers) per run."""
    runs = len(seeds)
    generators = [torch.Generator().manual_seed(int(s)) for s in seeds]
    rngs = [np.random.default_rng(int(s)) for s in seeds]
    actor = network(generators, [INPUTS, 64, 64, 1], 0.01)
    critic = network(generators, [INPUTS + 3, 64, 64, 1], 1.0)
    log_spread = torch.full((runs, 1), -1.2, requires_grad=True)
    optimiser = torch.optim.Adam([dict(params=actor + critic), dict(params=[log_spread])], lr=step_size, eps=1e-5)
    together = lambda parts: {k: np.stack([p[k] for p in parts]) for k in parts[0]}

    for update in range(updates):
        for group, factor in zip(optimiser.param_groups, (1, 5)):
            group["lr"] = factor * step_size * (1 - update / updates)

        # one line changes the machine at every reset: this is domain randomisation
        if isinstance(trained_on, str):
            machine = together([draw_machines(rng, trained_on, COPIES) for rng in rngs])
        else:
            machine = together([{k: np.full(COPIES, v) for k, v in m.items()} for m in trained_on])

        # 64 trays per run, 40 steps each
        distance = np.stack([draw_starts(rng, COPIES) for rng in rngs])
        speed = np.zeros_like(distance)
        sent = np.zeros((9, runs, COPIES))
        looks, pushes = None, np.zeros((runs, COPIES, PUSHES))
        spread = np.exp(log_spread.detach().numpy())
        X, U, R = [], [], []
        for t in range(STEPS):
            draws = np.stack([rng.standard_normal((2, COPIES)) for rng in rngs], 1)
            look = distance + NOISE * draws[0]
            looks = np.repeat(look[..., None], LOOKS, -1) if t == 0 else np.concatenate([look[..., None], looks[..., :-1]], -1)
            x = view(looks, pushes, t, sees)
            with torch.no_grad():
                wish = forward(actor, torch.from_numpy(x)).numpy() + spread * draws[1]
            push = np.clip(wish, -1, 1)
            pushes = np.concatenate([push[..., None], pushes[..., :-1]], -1)
            sent = np.concatenate([push[None], sent[:-1]])
            distance, speed = move(distance, speed, np.take_along_axis(sent, machine["delay"][None], 0)[0], machine)
            X.append(x); U.append(wish); R.append(reward_of(distance))
        x, u, reward = (torch.from_numpy(np.stack(z, 1)).float() for z in (X, U, R))
        told = torch.from_numpy(settings_for_critic(machine))[:, None].expand(-1, STEPS, -1, -1)
        x_critic = torch.cat([x, told], -1)

        count = STEPS * COPIES
        flat = lambda z: z.reshape(runs, count, *z.shape[3:])
        with torch.no_grad():
            value = forward(critic, flat(x_critic)).view(runs, STEPS, COPIES)
            advantage, running, next_value = torch.zeros_like(value), 0.0, 0.0
            for t in reversed(range(STEPS)):     # next_value starts at 0: the task has ended
                delta = reward[:, t] + GAMMA * next_value - value[:, t]
                running = delta + GAMMA * LAMBDA * running
                advantage[:, t], next_value = running, value[:, t]
            target, advantage = flat(advantage + value), flat(advantage)
            old_log_spread = log_spread.detach().clone()
            old_logp = -0.5 * ((flat(u) - forward(actor, flat(x))) / old_log_spread.exp()) ** 2 - old_log_spread
        fx, fc, fu = flat(x), flat(x_critic), flat(u)
        for _ in range(PASSES):
            order = torch.stack([torch.randperm(count, generator=g) for g in generators])
            for i in range(0, count, BATCH):
                k = order[:, i:i + BATCH]
                pick = lambda z: z.gather(1, k[..., None].expand(-1, -1, z.shape[-1]))
                logp = -0.5 * ((fu.gather(1, k) - forward(actor, pick(fx))) / log_spread.exp()) ** 2 - log_spread
                ratio = (logp - old_logp.gather(1, k)).exp()
                a = advantage.gather(1, k)
                a = (a - a.mean(1, keepdim=True)) / (a.std(1, keepdim=True) + 1e-8)
                gain = torch.min(ratio * a, ratio.clamp(1 - CLIP, 1 + CLIP) * a).mean(1)
                loss = -gain + C_V * (forward(critic, pick(fc)) - target.gather(1, k)).pow(2).mean(1)
                optimiser.zero_grad(); loss.sum().backward(); optimiser.step()
        if log and (update + 1) % log == 0:
            print(f"update {update + 1:3d}  training return", np.round(reward.sum(1).mean(1).numpy(), 2),
                  " spread", np.round(spread[:, 0], 2), flush=True)
    return actor
