"""Learn how the pendulum moves, then choose every push by planning inside the learned model.

    python pendulum_model.py 3001                 one learning run, written to be read
    python pendulum_model.py 3001 --true          the same planner with the true equations

The loop: one episode of random pushes; fit the network to all moves so far; play the next
episode with the planner; fit again; and so on. The planner looks h_plan steps ahead, uses only
the first push of its plan, and plans again after every real step.
"""
import sys
import time

import numpy as np
import torch

from pendulum import advance, observe

torch.set_num_threads(1)
LIMIT = 200                                             # an episode is cut here; it never ends by itself
SCALE = torch.tensor([[1], [1], [1 / 8], [1 / 2]])      # brings the four inputs to about -1 to 1
ROUNDS, N_TRY, BEST = 3, 50, 8                          # the search: 3 rounds of 50 plans, keep the best 8


class LearnedModel:
    """(cos, sin, speed, push) -> change of the three numbers, and the reward."""

    def __init__(self, seed, fit_steps):
        self.rng, self.fit_steps = np.random.default_rng([seed, 1]), fit_steps
        self.w = [torch.tensor(self.rng.uniform(-1, 1, shape) / np.sqrt(n), dtype=torch.float32, requires_grad=True)
                  for n, m in ((4, 64), (64, 64), (64, 4)) for shape in ((m, n), (m, 1))]
        self.adam = torch.optim.Adam(self.w, lr=0.001)  # step size never tuned
        self.moves, self.gradient_steps, self.imagined = [], 0, 0

    def network(self, x):                               # one column for each example: faster here
        for i in (0, 2):
            x = torch.relu(torch.addmm(self.w[i + 1], self.w[i], x))
        return torch.addmm(self.w[5], self.w[4], x)

    def fit(self):
        data = torch.tensor(np.concatenate(self.moves), dtype=torch.float32)
        x, y = data.T[:4] * SCALE, data.T[4:]
        self.middle, self.spread = y.mean(1, keepdim=True), y.std(1, keepdim=True) + 1e-6
        y = (y - self.middle) / self.spread
        for _ in range(self.fit_steps):
            i = torch.from_numpy(self.rng.integers(0, len(data), 256))
            loss = ((self.network(x[:, i]) - y[:, i]) ** 2).mean()
            self.adam.zero_grad()
            loss.backward()
            self.adam.step()
        self.gradient_steps += self.fit_steps

    def step(self, obs, push):                          # obs: three rows, one column for each plan
        self.imagined += len(push)
        y = self.network(torch.cat([obs, push[None]]).mul_(SCALE)).mul_(self.spread).add_(self.middle)
        y[:3] += obs                                    # the network predicts the change
        cos, sin, speed, reward = y
        shrink = (cos * cos + sin * sin).clamp_min_(1e-6).rsqrt_()
        cos.mul_(shrink), sin.mul_(shrink), speed.clamp_(-8, 8)      # back on the circle; the speed's limit
        return y[:3], reward


class TrueModel:
    """The equations themselves, for the control."""
    imagined = 0

    def step(self, obs, push):
        self.imagined += len(push)
        cos, sin, speed = obs.numpy().astype(float)
        nxt, reward = advance(np.stack([np.arctan2(sin, cos), speed], 1), push.numpy().astype(float))
        return torch.tensor(observe(nxt).T), torch.tensor(reward, dtype=torch.float32)


@torch.inference_mode()
def plan(model, obs, middle, rng, rounds=ROUNDS, n_try=N_TRY, n_best=BEST):
    """CEM: draw plans round a middle, keep the best, draw again round those. For n pendulums at once."""
    n, h_plan = middle.shape
    middle, width = torch.tensor(middle, dtype=torch.float32), torch.full((n, h_plan), 2.0)
    start = torch.tensor(obs, dtype=torch.float32).T.repeat_interleave(n_try, 1)
    for _ in range(rounds):
        noise = torch.tensor(rng.standard_normal((n, n_try, h_plan)), dtype=torch.float32)
        plans = (middle[:, None] + width[:, None] * noise).clamp(-2, 2)
        now, total = start, 0
        for h in range(h_plan):                         # an imagined piece; nothing is added after its last step
            now, reward = model.step(now, plans[:, :, h].reshape(-1))
            total = total + reward
        score, best = total.reshape(n, n_try).topk(n_best, 1)
        kept = plans.gather(1, best[:, :, None].expand(n, n_best, h_plan))
        middle, width = kept.mean(1), kept.std(1) + 0.05
    return middle.numpy(), score.mean(1).numpy()


def episode(model, state, h_plan, rng, keep=None, **search):
    """Play from the given states. Returns the total real reward of each, and promised minus received."""
    n, middle, promised, rewards = len(state), np.zeros((len(state), h_plan)), [], []
    for t in range(LIMIT):
        obs = observe(state).astype(float)
        if model is None:
            push = rng.uniform(-2, 2, n)
        else:
            middle, hope = plan(model, obs, middle, rng, **search)
            push = middle[:, 0].astype(float)
            middle = np.concatenate([middle[:, 1:], np.zeros((n, 1))], 1)      # start the next search from the rest
            promised.append(hope)
        nxt, reward = advance(state, push)
        rewards.append(reward)
        if keep is not None:
            keep.append(np.concatenate([obs, push[:, None], observe(nxt) - obs, reward[:, None]], 1))
        state = nxt
    rewards, gap = np.array(rewards), None
    if promised:
        received = np.array([rewards[t:t + h_plan].sum(0) for t in range(LIMIT - h_plan)])
        gap = float((np.array(promised)[:LIMIT - h_plan] - received).mean())
    return rewards.sum(0), gap


draw_starts = lambda rng, n: rng.uniform([-np.pi, -1], [np.pi, 1], (n, 2))


def learn(seed, fit_steps, h_plan, starts=None, episodes=7, last_starts=None, watch=lambda *a: None,
          stop=lambda checks: False):
    """One run. `starts`: where the checks begin; they do not touch the learner's random numbers."""
    model, rng, checks = LearnedModel(seed, fit_steps), np.random.default_rng([seed, 2]), []
    model.seconds = 0.0
    for e in range(episodes):
        began = time.process_time()
        episode(None if e == 0 else model, draw_starts(rng, 1), h_plan, rng, keep=model.moves)
        model.fit()
        model.seconds += time.process_time() - began
        if starts is not None and e >= 1:
            used, seen = model.imagined, np.random.default_rng([seed, 3, e])
            score, gap = episode(model, starts, h_plan, seen)
            checks.append(((e + 1) * LIMIT, float(score.mean()), gap))
            model.imagined = used                       # checks are not part of the bill
            watch(checks[-1])
            if stop(checks):
                break
    if last_starts is not None:
        used = model.imagined
        model.last = float(episode(model, last_starts, h_plan, np.random.default_rng([seed, 4]))[0].mean())
        model.imagined = used
    return model, checks


if __name__ == "__main__":
    seed, h_plan = int(sys.argv[1]), 20
    starts = draw_starts(np.random.default_rng(4242), 20)
    if "--true" in sys.argv:
        score, gap = episode(TrueModel(), starts, h_plan, np.random.default_rng([seed, 3, 0]))
        print(f"true equations, no learning: mean return {score.mean():.1f}, promised minus received {gap:.2f}")
    else:
        show = lambda c: print(f"{c[0]:5d} real steps  mean return {c[1]:8.1f}   promised minus received {c[2]:6.2f}", flush=True)
        model, _ = learn(seed, 200, h_plan, starts, watch=show)
        print(f"gradient steps {model.gradient_steps:,}, imagined moves {model.imagined:,}")
