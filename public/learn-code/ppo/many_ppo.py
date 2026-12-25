"""The update of ppo.py for many runs side by side, on our Pendulum only.

Every tensor has the run as its first axis, so 16 runs cost little more than one.
test_ppo.py checks that a run here equals the same run in ppo.py.
"""
import numpy as np
import torch

from pendulum import LIMIT, MAX_TORQUE, PendulumBatch, advance, observe
from ppo import gae, start_weights, tensor

HALF_LOG = 0.9189385332046727                     # half of log(2 pi)


def stack(networks):
    """[[(weights, bias), ...] per run] -> flat list of tensors with a run axis."""
    tensors = []
    for layer in zip(*networks):
        tensors.append(tensor(np.stack([w for w, _ in layer])).transpose(1, 2).contiguous())
        tensors.append(tensor(np.stack([b for _, b in layer]))[:, None])
    return tensors


def forward(tensors, x):
    for i in range(0, len(tensors), 2):
        x = torch.baddbmm(tensors[i + 1], x, tensors[i])
        if i + 2 < len(tensors):
            x = torch.tanh(x)
    return x[..., 0]


def log_prob(mean, log_spread, action):
    return -0.5 * ((action - mean) / log_spread.exp())**2 - log_spread - HALF_LOG


def kl(mean0, log0, mean1, log1):                 # KL(old || new) in every state
    return log1 - log0 + ((2 * log0).exp() + (mean0 - mean1)**2) / (2 * (2 * log1).exp()) - 0.5


def explained(target, value):
    return 1 - (target - value).var(1) / target.var(1)


def evaluate(actor, episodes=50, seed=10**6):
    """Same 50 starts for every run, exploration off, original rewards: one mean per run."""
    env = PendulumBatch(episodes)
    env.reset(seed=seed)
    runs = actor[0].shape[0]
    state, total = np.repeat(env.state[None], runs, 0), np.zeros((runs, episodes))
    for _ in range(LIMIT):
        with torch.no_grad():
            mean = forward(actor, tensor(observe(state))).numpy()
        state, reward = advance(state, MAX_TORQUE * mean)
        total += reward
    return total.mean(1)


def explained_by_complete_returns(actor, log_spread, critic, s, episodes=20, seed=2 * 10**6, leave=50):
    """The critic against what really followed: fresh episodes of the final policy, exploration
    on. The last `leave` steps are left out, because their return is not complete."""
    env = PendulumBatch(episodes)
    env.reset(seed=seed)
    rng = np.random.default_rng(seed + 1)
    runs = actor[0].shape[0]
    state = np.repeat(env.state[None], runs, 0)
    values, rewards = [], []
    for _ in range(LIMIT):
        obs = tensor(observe(state))
        with torch.no_grad():
            mean, value = forward(actor, obs).numpy(), forward(critic, obs).numpy()
        action = mean + np.exp(log_spread.detach().numpy()) * rng.standard_normal((runs, episodes))
        state, reward = advance(state, MAX_TORQUE * action)
        values.append(value)
        rewards.append(reward * s.reward_scale)
    complete, running = [], 0.0
    for reward in reversed(rewards):
        running = reward + s.gamma * running
        complete.append(running)
    target = np.stack(complete[::-1])[:LIMIT - leave]        # steps, runs, episodes
    value = np.stack(values)[:LIMIT - leave]
    return 1 - (target - value).var((0, 2)) / target.var((0, 2))


def train_many(s, seeds, test_every=5):
    """Returns {name: array (updates, runs)}; evaluation has one row per test."""
    runs, size = len(seeds), s.copies * s.n_steps
    streams = [np.random.SeedSequence(seed).spawn(4) for seed in seeds]
    envs = [PendulumBatch(s.copies) for _ in seeds]          # only their starts are used
    for env, q in zip(envs, streams):
        env.reset(seed=q[0])
    state = np.stack([env.state for env in envs])
    net_rng, act_rng, mix_rng = ([np.random.default_rng(q[i]) for q in streams] for i in (1, 2, 3))
    actor = [start_weights(r, [3, 64, 64, 1], 0.01, s.start) for r in net_rng]
    critic = [start_weights(r, [3, 64, 64, 1], 1.0, s.start) for r in net_rng]
    actor, critic, log_spread = stack(actor), stack(critic), tensor(np.zeros((runs, 1)))
    weights = [*actor, log_spread, *critic]
    for w in weights:
        w.requires_grad_()
    first, second, count = [torch.zeros_like(w) for w in weights], [torch.zeros_like(w) for w in weights], 0
    c_pen, played, logs = torch.full((runs,), float(s.c_pen)), 0, []

    for u in range(1, s.updates + 1):
        step_size = s.step_size * (1 - (u - 1) / s.updates if s.decay else 1)
        seen, after, act, rew, cut = [], [], [], [], []
        for _ in range(s.n_steps):
            obs = observe(state)
            with torch.no_grad():
                mean = forward(actor, tensor(obs)).numpy()
            noise = np.stack([r.standard_normal(s.copies) for r in act_rng])
            action = mean + np.exp(log_spread.detach().numpy()) * noise
            state, reward = advance(state, MAX_TORQUE * action)
            played += 1
            over = played % LIMIT == 0            # all copies are cut on the same step
            for column, x in zip((seen, after, act, rew, cut), (obs, observe(state), action, reward, over)):
                column.append(x)
            if over:
                for env in envs:
                    env.reset()
                state = np.stack([env.state for env in envs])

        flat = lambda x: tensor(np.stack(x)).transpose(0, 1).reshape(runs, size, *np.shape(x[0])[2:])
        obs, action = flat(seen), flat(act)
        with torch.no_grad():
            value, next_value = forward(critic, obs), forward(critic, flat(after))
            shape = lambda x: x.reshape(runs, s.n_steps, s.copies).transpose(0, 1).numpy()
            stops = np.array(cut, float)[:, None, None]
            advantage = gae(np.stack(rew) * s.reward_scale, shape(value), shape(next_value),
                            np.zeros_like(stops), stops, s.gamma, s.lam)
            advantage = tensor(advantage).transpose(0, 1).reshape(runs, size)
            target = advantage + value
            old_mean, old_log = forward(actor, obs), log_spread.detach().clone()
            old_log_prob = log_prob(old_mean, old_log, action)

        for _ in range(s.epochs):
            order = torch.as_tensor(np.stack([r.permutation(size) for r in mix_rng]))
            for start in range(0, size, s.batch_size):
                pick = order[:, start:start + s.batch_size]
                take = lambda x: x.gather(1, pick)
                seen_now = obs.gather(1, pick[..., None].expand(-1, -1, 3))
                mean = forward(actor, seen_now)
                ratio = (log_prob(mean, log_spread, take(action)) - take(old_log_prob)).exp()
                adv = take(advantage)
                if s.normalise:
                    adv = (adv - adv.mean(1, keepdim=True)) / (adv.std(1, keepdim=True) + 1e-8)
                gain = ratio * adv
                if s.objective == "clip":
                    gain = torch.min(gain, ratio.clamp(1 - s.clip, 1 + s.clip) * adv)
                elif s.objective == "penalty":
                    gain = gain - c_pen[:, None] * kl(take(old_mean), old_log, mean, log_spread)
                new, aim = forward(critic, seen_now), take(target)
                error = (new - aim)**2
                if s.clip_value:
                    old = take(value)
                    error = torch.max(error, (old + (new - old).clamp(-s.clip, s.clip) - aim)**2)
                loss = -gain.mean(1) + s.c_v * error.mean(1)      # one loss per run
                slopes = torch.autograd.grad(loss.sum(), weights)

                with torch.no_grad():             # gradient limit and Adam, run by run
                    count += 1
                    norm = sum((g**2).flatten(1).sum(1) for g in slopes).sqrt()
                    scale = (s.max_norm / (norm + 1e-6)).clamp(max=1) if s.max_norm else torch.ones(runs)
                    for w, g, m, v in zip(weights, slopes, first, second):
                        g = g * scale.view(-1, *[1] * (g.dim() - 1))
                        m.lerp_(g, 0.1)
                        v.mul_(0.999).addcmul_(g, g, value=0.001)
                        w -= step_size / (1 - 0.9**count) * m / ((v / (1 - 0.999**count)).sqrt() + 1e-5)

        with torch.no_grad():
            mean = forward(actor, obs)
            ratio = (log_prob(mean, log_spread, action) - old_log_prob).exp()
            moved = kl(old_mean, old_log, mean, log_spread).mean(1)
            sign = advantage - advantage.mean(1, keepdim=True) if s.normalise else advantage
            silent = torch.where(sign > 0, ratio > 1 + s.clip, ratio < 1 - s.clip)
            log = dict(kl=moved, clip_fraction=((ratio - 1).abs() > s.clip).double().mean(1),
                       silent=silent.double().mean(1), max_ratio=ratio.max(1).values,
                       explained=explained(target, value), spread=log_spread.exp()[:, 0], c_pen=c_pen)
            if s.objective == "penalty":
                c_pen = torch.where(moved < s.delta_kl / 1.5, c_pen / 2,
                                    torch.where(moved > s.delta_kl * 1.5, c_pen * 2, c_pen))
            log = {k: v.detach().numpy().copy() for k, v in log.items()}
            if u % test_every == 0:
                log["evaluation"] = evaluate(actor)
        logs.append(log)

    table = {k: np.array([log[k] for log in logs if k in log]) for k in logs[-1]}
    table["explained_complete"] = explained_by_complete_returns(actor, log_spread, critic, s)[None]
    return table, (actor, log_spread, critic)
