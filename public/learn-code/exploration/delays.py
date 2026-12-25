"""Reports that come late: the courier hears nothing until the end of a batch.

python delays.py            about 1 minute; writes results/delays.npz and delays.json
"""
import json
import numpy as np
from bandits import Q_TRUE, best_with_ties, epsilon_greedy, interval, reward_tables, thompson, ucb

RUNS, PULLS, BATCHES = 1000, 2000, [1, 10, 50, 200]
tables = reward_tables(np.tile(Q_TRUE, (RUNS, 1)), PULLS, np.random.default_rng(9300))


def counting_bonus(on_time, reported, sent, t, rng, c_bonus):
    """Averages use the reports that arrived; the bonus shrinks with every pull already sent out."""
    q_heard = np.divide(on_time, reported, out=np.ones_like(on_time), where=reported > 0)    # nothing heard: 1
    bonus = c_bonus * np.sqrt(np.log(max(t, 1)) / np.maximum(sent, 1e-12))
    return best_with_ties(np.where(sent > 0, q_heard + bonus, np.inf), rng)


def run(rule, setting, batch):
    rng, r = np.random.default_rng(9310), np.arange(RUNS)
    on_time, reported, sent = np.zeros((RUNS, 3)), np.zeros((RUNS, 3)), np.zeros((RUNS, 3))
    waiting, regret, in_batch, largest = np.zeros((RUNS, 3)), np.zeros(RUNS), np.zeros((RUNS, 3)), []
    for t in range(PULLS):
        if rule == "counting bonus":
            a = counting_bonus(on_time, reported, sent, t, rng, setting)
        else:
            a = {"bonus": ucb, "Thompson": thompson, "epsilon": epsilon_greedy}[rule](on_time, reported, t, rng, setting)
        waiting[r, a] += tables[r, a, sent[r, a].astype(int)]
        sent[r, a] += 1
        in_batch[r, a] += 1
        regret += Q_TRUE.max() - Q_TRUE[a]
        if (t + 1) % batch == 0:                       # all reports of this batch arrive together
            on_time += waiting
            reported = sent.copy()
            waiting[:] = 0
            if t == 2 * batch - 1:                     # the second batch is the first one chosen with reports
                largest.append(in_batch.max(1).mean() / batch)
            in_batch[:] = 0
    return regret, float(np.mean(largest))


if __name__ == "__main__":
    rules = [("bonus", 0.5), ("counting bonus", 0.5), ("bonus", 2 ** 0.5), ("counting bonus", 2 ** 0.5), ("Thompson", (1, 1)), ("epsilon", 0.1)]
    saved, out = {}, {}
    print(f"Regret after {PULLS:,} pulls ({RUNS:,} runs, 95% interval), and the share of the second batch that goes to one route")
    print("rule                     " + "".join(f"reports every {b:<13}" for b in BATCHES) + "second batch at 200")
    for rule, setting in rules:
        name = f"{rule} {setting:.2f}" if rule != "Thompson" else rule
        cells = []
        for b in BATCHES:
            regret, share = run(rule, setting, b)
            low, high = interval(regret)
            saved[f"{name}/{b}"] = regret.astype(np.float32)
            cells.append({"mean": regret.mean(), "interval": [low, high], "share": share})
        out[name] = cells
        print(f"{name:24} " + "".join(f"{c['mean']:6.1f} ({c['interval'][0]:.1f} to {c['interval'][1]:.1f})".ljust(27) for c in cells) + f"{cells[-1]['share']:.0%}")
    print("\nReports every 200 pulls, differences on the same runs (95% interval)")
    for a, b in (("counting bonus 0.50", "bonus 0.50"), ("Thompson", "bonus 0.50"), ("counting bonus 0.50", "Thompson")):
        d = saved[f"{a}/200"].astype(float) - saved[f"{b}/200"]
        low, high = interval(d)
        out[f"{a} - {b}"] = [d.mean(), low, high]
        print(f"   {a} minus {b}: {d.mean():.1f} ({low:.1f} to {high:.1f})")
    np.savez_compressed("results/delays.npz", **saved)
    json.dump(out, open("results/delays.json", "w"), indent=1, default=float)
