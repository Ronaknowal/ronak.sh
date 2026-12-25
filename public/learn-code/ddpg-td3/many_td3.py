"""Many runs of td3.py side by side: the same update, with one more axis for the runs.

Each run draws all its random numbers from its own seed, so it does not depend on
the runs beside it (up to the last digits of rounding, which can grow in training).
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import math

import numpy as np
import torch

import pendulum
import rooms

torch.set_num_threads(1)


class RoomsWorld:
    n_obs, n_actions, a_max, limit = 4, 4, 1.0, rooms.LIMIT
    reward_scale, true_steps = 1.0, 80

    def start(self, rng, n):
        return rng.uniform(-rooms.START, rooms.START, (n, 4))

    advance = staticmethod(rooms.advance)

    def observe(self, state):
        return np.asarray(state, np.float32)


class PendulumWorld:
    n_obs, n_actions, a_max, limit = 3, 1, pendulum.MAX_TORQUE, pendulum.LIMIT
    reward_scale, true_steps = 0.1, 700       # rewards are divided by 10 for the critic only

    def start(self, rng, n):
        return rng.uniform([-pendulum.START_ANGLE, -pendulum.START_SPEED],
                           [pendulum.START_ANGLE, pendulum.START_SPEED], (n, 2))

    def advance(self, state, action):
        return pendulum.advance(state, action[..., 0])

    def observe(self, state):
        return pendulum.observe(state) * np.array([1, 1, 1 / pendulum.MAX_SPEED], np.float32)


WORLDS = {"rooms": RoomsWorld, "pendulum": PendulumWorld}


class Nets:
    """One network per run: weights of shape (runs, in, out)."""

    def __init__(self, sizes, rngs):
        self.p = []
        for n_in, n_out in zip(sizes[:-1], sizes[1:]):        # PyTorch's default starting range
            for shape in ((n_in, n_out), (1, n_out)):
                w = np.stack([r.uniform(-1, 1, shape) for r in rngs]) / math.sqrt(n_in)
                self.p.append(torch.tensor(w, dtype=torch.float32, requires_grad=True))

    def __call__(self, x, p=None, layers=False):
        p, seen = p or self.p, []
        for i in range(0, len(p), 2):
            x = torch.baddbmm(p[i + 1], x, p[i])
            if i < len(p) - 2:
                x = torch.relu(x)
                seen.append(x)
        return (x, seen) if layers else x


def train_many(world, s, seeds, steps, random_steps, blur=0.0, check_every=1000,
               eval_starts=50, eval_states=200):
    """Actions are shares of a_max here. Returns a dict of arrays (checks, runs)."""
    w, S = WORLDS[world](), len(seeds)
    rngs = [np.random.default_rng(seed) for seed in seeds]
    draw = lambda f, *shape: np.stack([getattr(r, f)(size=shape) for r in rngs])
    nets = lambda *sizes: Nets((*sizes[:1], s.hidden, s.hidden, *sizes[1:]), rngs)
    actor, critics = nets(w.n_obs, w.n_actions), [nets(w.n_obs + w.n_actions, 1) for _ in range(2)]
    critics = critics[:1 + s.two_critics]           # both are drawn, so all arms start alike
    first = draw("uniform", random_steps, w.n_actions) * 2 - 1
    xi_exp = draw("normal", steps, w.n_actions)
    xi_blur = draw("normal", steps)
    starts = np.stack([w.start(r, steps // w.limit + 1) for r in rngs])
    picks = draw("random", steps, s.batch).astype("f")
    smooth_gen = [np.random.default_rng([seed, 1]) for seed in seeds]

    mu = lambda obs, p=None: torch.tanh(actor(obs, p))
    q = lambda i, obs, a, p=None: critics[i](torch.cat([obs, a], -1), p)[..., 0]
    copy = lambda net: [x.detach().clone() for x in net.p]
    slow_actor, slow_critics = copy(actor), [copy(c) for c in critics]
    actor_opt = torch.optim.Adam(actor.p, s.actor_step)
    critic_opt = torch.optim.Adam([x for c in critics for x in c.p], s.critic_step)

    obs_b, next_b = (torch.zeros(S, steps, w.n_obs) for _ in range(2))
    act_b, rew_b = torch.zeros(S, steps, w.n_actions), torch.zeros(S, steps)
    states = np.zeros((S, steps, starts.shape[-1]))
    row = torch.arange(S)[:, None]
    est = np.random.default_rng(999)                       # the same evaluation for every arm
    eval_state = np.repeat(w.start(est, eval_starts)[None], S, 0)
    out = {k: [] for k in ("evaluation", "level", "error_even", "added", "saturated", "silent_units")}

    @torch.no_grad()
    def policy(state):
        return mu(torch.from_numpy(w.observe(state))).numpy().astype(float)

    def roll(state, n, gamma):
        total, fade = 0.0, 1.0
        for _ in range(n):
            state, r = w.advance(state, w.a_max * policy(state))
            total, fade = total + fade * r, fade * gamma
        return total

    def check(t):
        out["evaluation"].append(roll(eval_state, w.limit, 1.0).mean(1))
        k = est.integers(0, t, (S, eval_states))
        state = np.take_along_axis(states, k[..., None], 1)
        even = est.uniform(-1, 1, (S, eval_states, w.n_actions))
        obs, errors = torch.from_numpy(w.observe(state)), []
        for a in (policy(state), even):
            nxt, r = w.advance(state, w.a_max * a)
            true = r + s.gamma * roll(nxt, w.true_steps, s.gamma)
            with torch.no_grad():
                promise = q(0, obs, torch.tensor(a, dtype=torch.float32)).numpy() / w.reward_scale
            errors.append((promise - true).mean(1))
        out["level"].append(errors[0]); out["error_even"].append(errors[1])
        out["added"].append(errors[0] - errors[1])
        out["saturated"].append((np.abs(policy(state)) > 0.99).mean((1, 2)))
        with torch.no_grad():
            seen = [h for net, x in ((actor, obs), (critics[0], torch.cat([obs, mu(obs)], -1)))
                    for h in net(x, layers=True)[1]]
        out["silent_units"].append(np.mean([(h.amax(1) <= 0).float().mean(1).numpy() for h in seen], 0))

    state, updates = starts[:, 0].copy(), 0
    for t in range(steps):
        obs = torch.from_numpy(w.observe(state))
        if t < random_steps:
            a = first[:, t]
        else:
            with torch.no_grad():
                a = np.clip(mu(obs[:, None])[:, 0].numpy() + s.sigma_exp * xi_exp[:, t], -1, 1)
        states[:, t] = state
        state, reward = w.advance(state, w.a_max * a)
        obs_b[:, t], act_b[:, t] = obs, torch.tensor(a, dtype=torch.float32)
        next_b[:, t] = torch.from_numpy(w.observe(state))
        rew_b[:, t] = torch.tensor(w.reward_scale * (reward + blur * xi_blur[:, t]), dtype=torch.float32)
        if (t + 1) % w.limit == 0:                          # cut, not ended: no mask is needed
            state = starts[:, (t + 1) // w.limit].copy()
        if t >= random_steps:
            i = torch.from_numpy(np.minimum((picks[:, t] * (t + 1)).astype(int), t))
            obs, a_, r, nxt = obs_b[row, i], act_b[row, i], rew_b[row, i], next_b[row, i]
            with torch.no_grad():
                a2 = mu(nxt, slow_actor)
                if s.sigma_smooth:
                    xi = np.stack([g.normal(size=a2.shape[1:]) for g in smooth_gen])
                    noise = np.clip(s.sigma_smooth * xi, -s.c_smooth, s.c_smooth)
                    a2 = (a2 + torch.tensor(noise, dtype=torch.float32)).clamp(-1, 1)
                value = q(0, nxt, a2, slow_critics[0])
                if s.two_critics:
                    value = torch.minimum(value, q(1, nxt, a2, slow_critics[1]))
                y = r + s.gamma * value
            loss = sum(((q(c, obs, a_) - y) ** 2).mean(1).sum() for c in range(len(critics)))
            critic_opt.zero_grad(); loss.backward(); critic_opt.step()
            updates += 1
            if updates % s.actor_every == 0:
                loss = -q(0, obs, mu(obs)).mean(1).sum()
                actor_opt.zero_grad(); loss.backward(); actor_opt.step()
            if updates % s.copies_every == 0:
                with torch.no_grad():
                    torch._foreach_lerp_(slow_actor, actor.p, s.kappa)
                    for slow, now in zip(slow_critics, critics):
                        torch._foreach_lerp_(slow, now.p, s.kappa)
        if (t + 1) % check_every == 0:
            check(t + 1)
    return {k: np.array(v) for k, v in out.items()}
