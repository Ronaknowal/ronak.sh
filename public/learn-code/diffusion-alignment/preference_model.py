"""Ask the simulated person about pairs of generated digits, fit the reward model to the answers,
and test it on 4,000 new pairs. Also traces the first decisions of one chain. Writes figures.json."""
import json

import torch

import digits_core as d
from align_core import log_prob, rollout

torch.set_num_threads(1)
base = d.base_model()
new_winner, new_loser = d.pairs(base, 4000, 2)
share = lambda score: float((score(new_winner) > score(new_loser)).float().mean())
print("share of 4,000 new pairs in which the chosen image gets the higher score")
print(f"  the person's own noise-free judgment  {share(d.judge):.3f}")
print(f"  ink alone                              {share(lambda x: d.ink(d.to_image(x))):.3f}")
print(f"  closeness to a real digit alone        {share(lambda x: -d.strangeness(d.to_image(x))):.3f}")
for n in (250, 1000, 4000):
    winner, loser = d.pairs(base, n, 1)
    reward, loss = d.fit_reward(winner, loser)
    print(f"  reward model from {n:4d} pairs           {share(reward):.3f}")

x = rollout(base, base, d.steps, 2000, 64, torch.Generator().manual_seed(5))[-1]
print(f"\n2,000 generated digits: reward {float(reward(x).mean()):.2f} (spread {float(reward(x).std()):.2f}), "
      f"judgment {float(d.judge(x).mean()):.2f} (spread {float(d.judge(x).std()):.2f}), "
      f"correlation {float(torch.corrcoef(torch.stack([reward(x), d.judge(x)]))[0, 1]):.2f}")

grey = lambda rows: [(v * 255).round().int().tolist() for v in d.to_image(rows)]
shown = []
for i in range(3):
    w, l = winner[i:i + 1], loser[i:i + 1]
    shown.append({"winner": grey(w)[0], "loser": grey(l)[0], "judge": [round(float(d.judge(v)), 2) for v in (w, l)],
                  "reward": [round(float(reward(v)), 2) for v in (w, l)]})
    print(f"pair {i + 1}: judgment {shown[-1]['judge']}, reward {shown[-1]['reward']}")

# One chain, and the log-probability of what it did at three of its decisions.
xs = rollout(base, base, d.steps, 1, 64, torch.Generator().manual_seed(21))
print("\n  from t    to s   spread   |shift of the state|   log-probability (constant left out)")
trace = []
for j in range(d.steps.decisions + 1):
    row = {"t": d.steps.t[j], "s": d.steps.s[j], "state": grey(xs[j])[0]}
    if j < d.steps.decisions:
        mean, sigma = d.steps.mean(base, xs[j], torch.tensor([j])).detach(), d.steps.sigma[j]
        row.update(mean=grey(mean)[0], next=grey(xs[j + 1])[0], sigma=round(float(sigma), 3), logp=round(float(log_prob(xs[j + 1], mean, sigma)), 1))
        if j in (0, 12, 23):
            print(f"{row['t']:8d} {row['s']:7d} {float(sigma):8.3f} {float((xs[j + 1] - xs[j]).norm()):18.2f} {row['logp']:22.1f}")
    trace.append(row)
json.dump({"pairs": shown, "chain": [trace[j] for j in (0, 6, 12, 18, 23, 24)], "final": grey(xs[-1])[0]}, open("figures.json", "w"), separators=(",", ":"))
