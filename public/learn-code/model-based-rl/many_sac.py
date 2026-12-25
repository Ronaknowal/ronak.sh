"""Many runs of sac.py side by side: the same update, with one more axis for the runs.

A copy of many_sac.py from the lesson on SAC with a few additions, all marked "added here":
`updates` gradient updates for each real step, checks that measure only the score, a choice
of the starting states for the checks, a last score on more starts, and an early stop.
With updates=1 it repeats a saved run of that lesson (repeat_saved_run.py).

Each run draws all its random numbers, those of its checks included, from its own seed.
So it does not depend on the runs beside it (up to the last digits of rounding, which can
grow in training). Actions are shares of a_max here.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import math

import numpy as np
import torch

import pendulum
import rooms
from sac import log_slope

torch.set_num_threads(1)


class RoomsWorld:
    n_obs, n_actions, a_max, limit, true_steps = 4, 4, 1.0, rooms.LIMIT, 80

    def start(self, rng, n):
        return rng.uniform(-rooms.START, rooms.START, (n, 4))

    advance = staticmethod(rooms.advance)

    def observe(self, state):
        return np.asarray(state, np.float32)


class PendulumWorld:
    n_obs, n_actions, a_max, limit, true_steps = 3, 1, pendulum.MAX_TORQUE, pendulum.LIMIT, 700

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


def train_many(world, s, seeds, steps, random_steps, blur=0.0, reward_times=1.0, check_every=1000,
               eval_starts=50, eval_states=200, updates=1, score_only=False, starts_from=999, final_starts=0,
               stop_after=None, stop=lambda out: False):                            # last six: added here
    """reward_times multiplies the reward that the critics read. Every score uses the reward itself.
    Returns a dict of arrays (checks, runs)."""
    w, S, A = WORLDS[world](), len(seeds), WORLDS[world].n_actions
    aim = -float(A) if s.target_entropy is None else s.target_entropy
    rngs = [np.random.default_rng(seed) for seed in seeds]
    xi_gen = [np.random.default_rng([seed, 1]) for seed in seeds]
    check_gen = [np.random.default_rng([seed, 2]) for seed in seeds]
    draw = lambda f, *shape: np.stack([getattr(r, f)(size=shape) for r in rngs])
    normal = lambda gens, *shape: torch.from_numpy(np.stack([g.standard_normal(shape, np.float32) for g in gens]))
    actor = Nets((w.n_obs, s.hidden, s.hidden, 2 * A), rngs)
    critics = [Nets((w.n_obs + A, s.hidden, s.hidden, 1), rngs) for _ in range(2)]
    first = draw("uniform", random_steps, A) * 2 - 1
    xi_play = torch.tensor(draw("normal", steps, A), dtype=torch.float32)
    xi_blur = draw("normal", steps)
    starts = np.stack([w.start(r, steps // w.limit + 1) for r in rngs])
    picks = draw("random", steps, updates * s.batch).astype("f")     # added here: updates

    def pi(obs, xi):
        m, log_sigma = actor(obs).chunk(2, -1)
        log_sigma = log_sigma.clamp(-20, 2)
        u = m + log_sigma.exp() * xi
        return torch.tanh(u), (-0.5 * xi**2 - log_sigma - 0.5 * math.log(2 * math.pi) - log_slope(u)).sum(-1)

    q = lambda i, obs, a, p=None: critics[i](torch.cat([obs, a], -1), p)[..., 0]
    slow = [[x.detach().clone() for x in c.p] for c in critics]
    log_tau = torch.full((S, 1), math.log(s.tau_ent), requires_grad=True)
    critic_opt = torch.optim.Adam([x for c in critics for x in c.p], s.step)
    actor_opt, tau_opt = torch.optim.Adam(actor.p, s.step), torch.optim.Adam([log_tau], s.step)

    obs_b, next_b = (torch.zeros(S, steps, w.n_obs) for _ in range(2))
    act_b, rew_b = torch.zeros(S, steps, A), torch.zeros(S, steps)
    states = np.zeros((S, steps, starts.shape[-1]))
    row = torch.arange(S)[:, None]
    eval_state = np.repeat(w.start(np.random.default_rng(starts_from), eval_starts)[None], S, 0)
    out = {k: [] for k in ("evaluation", "drawn", "entropy", "temperature", "level", "error_even", "added",
                           "saturated", "silent_units")}
    see = lambda state: torch.from_numpy(w.observe(state))

    @torch.no_grad()
    def roll(state, n, gamma, tau=None, centre=False):
        """Ordinary return, or with tau the soft return of the critics' (multiplied) reward."""
        total, fade = 0.0, 1.0
        for _ in range(n):
            if centre:
                share = torch.tanh(actor(see(state)).chunk(2, -1)[0])
            else:
                share, log_pi = pi(see(state), normal(check_gen, state.shape[1], A))
            state, r = w.advance(state, w.a_max * share.numpy().astype(float))
            total = total + fade * (r if tau is None else reward_times * r - tau * log_pi.numpy())
            fade *= gamma
        return total

    @torch.no_grad()
    def check(t):
        out["evaluation"].append(roll(eval_state, w.limit, 1.0, centre=True).mean(1))
        if score_only:                                      # added here
            return
        out["drawn"].append(roll(eval_state, w.limit, 1.0).mean(1))
        k = np.stack([g.integers(0, t, eval_states) for g in check_gen])
        even = torch.tensor(np.stack([g.uniform(-1, 1, (eval_states, A)) for g in check_gen]), dtype=torch.float32)
        state = np.take_along_axis(states, k[..., None], 1)
        obs, tau = see(state), log_tau.exp().numpy()
        share, log_pi = pi(obs, normal(check_gen, eval_states, A))
        errors = []
        for a in (share, even):
            nxt, r = w.advance(state, w.a_max * a.numpy().astype(float))
            true = reward_times * r + s.gamma * roll(nxt, w.true_steps, s.gamma, tau)
            errors.append(((q(0, obs, a).numpy() - true) / reward_times).mean(1))
        out["level"].append(errors[0]); out["error_even"].append(errors[1])
        out["added"].append(errors[0] - errors[1])
        out["entropy"].append(-log_pi.mean(1).numpy()); out["temperature"].append(tau[:, 0].copy())
        centre = torch.tanh(actor(obs).chunk(2, -1)[0])
        out["saturated"].append((centre.abs() > 0.99).float().mean((1, 2)).numpy())
        seen = [h for net, x in ((actor, obs), (critics[0], torch.cat([obs, share], -1))) for h in net(x, layers=True)[1]]
        out["silent_units"].append(np.mean([(h.amax(1) <= 0).float().mean(1).numpy() for h in seen], 0))

    state = starts[:, 0].copy()
    for t in range(stop_after or steps):
        obs = see(state)
        with torch.no_grad():
            a = torch.tensor(first[:, t], dtype=torch.float32) if t < random_steps else \
                pi(obs[:, None], xi_play[:, t, None])[0][:, 0]
        states[:, t] = state
        state, reward = w.advance(state, w.a_max * a.numpy().astype(float))
        obs_b[:, t], act_b[:, t], next_b[:, t] = obs, a, see(state)
        rew_b[:, t] = torch.tensor(reward_times * (reward + blur * xi_blur[:, t]), dtype=torch.float32)
        if (t + 1) % w.limit == 0:                          # cut, not ended: no mask is needed
            state = starts[:, (t + 1) // w.limit].copy()
        for u in range(updates if t >= random_steps else 0):    # added here: more than one update a step
            i = picks[:, t, u * s.batch:(u + 1) * s.batch]
            i = torch.from_numpy(np.minimum((i * (t + 1)).astype(int), t))
            obs, a_, r, nxt = obs_b[row, i], act_b[row, i], rew_b[row, i], next_b[row, i]
            xi_next, xi_new = normal(xi_gen, s.batch, A), normal(xi_gen, s.batch, A)
            tau = log_tau.detach().exp()
            with torch.no_grad():
                a2, log_pi2 = pi(nxt, xi_next)
                y = r + s.gamma * (torch.minimum(q(0, nxt, a2, slow[0]), q(1, nxt, a2, slow[1])) - tau * log_pi2)
            loss = sum(((q(c, obs, a_) - y) ** 2).mean(1).sum() for c in range(2))
            critic_opt.zero_grad(); loss.backward(); critic_opt.step()
            new, log_pi = pi(obs, xi_new)
            loss = (tau * log_pi - torch.minimum(q(0, obs, new), q(1, obs, new))).mean(1).sum()
            actor_opt.zero_grad(); loss.backward(); actor_opt.step()
            if s.learn_temperature:
                loss = -(log_tau * (log_pi.detach() + aim)).mean(1).sum()
                tau_opt.zero_grad(); loss.backward(); tau_opt.step()
            with torch.no_grad():
                for old, now in zip(slow, critics):
                    torch._foreach_lerp_(old, now.p, s.kappa)
        if (t + 1) % check_every == 0:
            check(t + 1)
            if stop(out):                                   # added here
                break
    if final_starts:                                        # added here: one last score on more starts
        eval_state = np.repeat(w.start(np.random.default_rng(starts_from), final_starts)[None], S, 0)
        with torch.no_grad():
            out["final"] = [roll(eval_state, w.limit, 1.0, centre=True).mean(1)]
    return {k: np.array(v) for k, v in out.items()}
