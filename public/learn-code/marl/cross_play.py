"""Who was the score measured with?

1. Tonight's play: 1,000 pairs learn a code for a red or blue card. Then strangers meet.
2. Strike the set: Mira of one run with Joss of another. Needs the saved runs:
     for each arm: python team_ppo.py <shared> <all_seeing> <step size> 1000 20
     then:         python cross_play.py runs

The first part always runs; the second only if the folder is given."""
import glob
import json
import os
import re
import sys

os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np


def learn_codes(pairs=1000, rounds=3000, alpha=0.1, epsilon=0.1, seed=0):
    """Mira sees the play (0 or 1) and holds up a card; Joss sees only the card and brings a set. Reward 1 if it fits."""
    rng, pair = np.random.default_rng(seed), np.arange(pairs)
    mira, joss = np.zeros((pairs, 2, 2)), np.zeros((pairs, 2, 2))
    choose = lambda q: np.where(rng.random(pairs) < epsilon, rng.integers(2, size=pairs), (q + 1e-9 * rng.random(q.shape)).argmax(1))
    for _ in range(rounds):
        play = rng.integers(2, size=pairs)
        card = choose(mira[pair, play])
        brought = choose(joss[pair, card])
        reward = (brought == play) * 1.0
        mira[pair, play, card] += alpha * (reward - mira[pair, play, card])
        joss[pair, card, brought] += alpha * (reward - joss[pair, card, brought])
    return mira.argmax(2), joss.argmax(2)


def meet(mira, joss):
    """Score of every Mira (rows) with every Joss (columns): share of the two plays with the right set."""
    return np.stack([(joss[:, mira[:, play]] == play) for play in (0, 1)]).mean(0).T


def stage_matrix(path, nights=1000):
    """Evaluation return of Mira of run r with Joss of run c, likeliest move, the same nights for all pairs."""
    import torch
    from strike_the_set import LIMIT, Strike, draw_layouts
    torch.set_num_threads(1)
    weights = [torch.tensor(w) for w in np.load(path).values()]
    shared = os.path.basename(path)[0] == "1"
    runs = len(weights[0]) if shared else len(weights[0]) // 2
    layouts = draw_layouts(np.random.default_rng(778), nights)

    def logits(networks, x):
        for k in range(0, len(weights), 2):
            x = torch.baddbmm(weights[k + 1][networks], x, weights[k][networks])
            x = torch.tanh(x) if k < len(weights) - 2 else x
        return x

    result = np.zeros((runs, runs))
    for shift in range(runs):                                 # Mira of run r meets Joss of run r + shift
        partner = (np.arange(runs) + shift) % runs
        env = Strike(nights * runs)
        obs, _ = env.reset(layouts=np.tile(layouts, (runs, 1)))
        total = np.zeros(env.n)
        for _ in range(LIMIT):
            acts = []
            for hand, run in ((0, np.arange(runs)), (1, partner)):
                view = torch.tensor(obs[:, hand]).reshape(runs, nights, -1)
                label = torch.zeros(runs, nights, 2)
                label[..., hand] = 1
                acts.append(logits(run if shared else 2 * run + hand, torch.cat([view, label], -1)).argmax(-1).reshape(-1).numpy())
            obs, reward, *_ = env.step(np.stack(acts, 1))
            total += reward
        result[np.arange(runs), partner] = total.reshape(runs, nights).mean(1)
    return result


if __name__ == "__main__":
    mira, joss = learn_codes()
    scores = meet(mira, joss)
    own, others = np.diag(scores), scores[~np.eye(len(scores), dtype=bool)]
    print(f"tonight's play: {int((own == 1).sum()):,} of {len(own):,} pairs always bring the right set with their own partner")
    print(f"play 0 is shown as card 0 by {int((mira[:, 0] == 0).sum())} Miras, as card 1 by {int((mira[:, 0] == 1).sum())}")
    print(f"with strangers: score 1 in {int((others == 1).sum()):,} meetings, 0 in {int((others == 0).sum()):,}, average {others.mean():.3f}")
    if len(sys.argv) > 1:
        for path in sorted(glob.glob(os.path.join(sys.argv[1], "*_1000.npz"))):
            name = re.match(r"(\d\d)_", os.path.basename(path)).group(1)
            matrix = stage_matrix(path)
            json.dump(matrix.round(4).tolist(), open(os.path.join(sys.argv[1], f"cross_{name}.json"), "w"))
            off = matrix[~np.eye(len(matrix), dtype=bool)]
            print(f"stage, shared={name[0]} all_seeing={name[1]}: own partner {np.diag(matrix).mean():.3f}, partners from other runs {off.mean():.3f}")
