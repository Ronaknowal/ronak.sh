"""What a batch hands back when one episode ends, and what each mistake costs.

First a batch of docks that restarts itself under two reset rules. Then the
values a table settles on, solved exactly for uniformly random actions."""
import numpy as np

from dock import FERRY, GAMMA, LETTER, PLANKS, Dock, TimeLimit, cut_share, exact_values, move


class Batch:
    """Several docks in step. rule = "next step" or "same step"."""

    def __init__(self, size, limit, rule):
        self.envs = [TimeLimit(Dock(), limit) for _ in range(size)]
        self.rule, self.over = rule, np.zeros(size, bool)

    def reset(self, seed):
        self.over[:] = False
        seeds = np.random.SeedSequence(seed).spawn(len(self.envs))
        return np.array([env.reset(s)[0] for env, s in zip(self.envs, seeds)])

    def step(self, actions):
        rows, final = [], np.full(len(self.envs), -1)
        for i, env in enumerate(self.envs):
            if self.over[i]:                          # next step: the action is ignored
                obs, reward, terminated, truncated = env.reset()[0], 0.0, False, False
            else:
                obs, reward, terminated, truncated, _ = env.step(int(actions[i]))
            ended = terminated or truncated
            self.over[i] = ended and self.rule == "next step"
            if ended and self.rule == "same step":    # the true last one moves to info
                final[i], obs = obs, env.reset()[0]
            rows.append((obs, reward, terminated, truncated))
        obs, reward, terminated, truncated = map(np.array, zip(*rows))
        return obs, reward, terminated, truncated, {"final_obs": final}


def ignored_share(limit):
    """Share of rows seen at (plank, action) that are ignored restart rows, when a
    learner under the next-step rule stores every row it is handed."""
    where = np.full(PLANKS, 1 / PLANKS)
    played, ended = np.zeros(PLANKS), np.zeros(PLANKS)
    for t in range(limit):
        after = np.zeros(PLANKS)
        for plank in range(PLANKS):
            played[plank] += where[plank]
            for action in range(3):
                obs, _, terminated = move(plank, action)
                if not terminated:
                    after[obs] += where[plank] / 3
        where = after
    ended = where                                     # planks on which the limit cut
    return ended / (played + ended)


def settle(limit, mistake):
    """The table's resting point under one mistake."""
    cut, extra = cut_share(limit), ignored_share(limit)
    Q = np.zeros((PLANKS, 3))
    for _ in range(100_000):
        best, new = Q.max(1), np.zeros_like(Q)
        fresh = best.mean()                           # value of a new first plank
        for plank in range(PLANKS):
            for action in range(3):
                obs, reward, terminated = move(plank, action)
                future = 0.0 if terminated else best[obs]
                if mistake == "restarted obs":
                    future += cut[plank, action] * (fresh - future)
                if mistake == "restarted obs, no mask":
                    future = fresh if terminated else future + cut[plank, action] * (fresh - future)
                new[plank, action] = reward + GAMMA * future
                if mistake == "stores ignored row":
                    new[plank, action] += extra[plank] * (GAMMA * fresh - new[plank, action])
        if np.abs(new - Q).max() < 1e-12:
            return new
        Q = new
    raise RuntimeError("did not settle")


if __name__ == "__main__":
    for rule in ("next step", "same step"):
        batch = Batch(2, limit=3, rule=rule)
        obs = batch.reset(seed=4)
        print(f"{rule}: first observations {obs}")
        for k in range(1, 6):
            obs, reward, terminated, truncated, info = batch.step([1, 1])
            print(f"  call {k}: obs {obs} truncated {truncated.astype(int)} final_obs {info['final_obs']}")
    print("\nlimit 6: settled values at plank 4 (left, stay, right), and the plan")
    print("correct                 ", exact_values()[4].round(1), "RRRRS")
    for mistake in ("restarted obs", "stores ignored row", "restarted obs, no mask"):
        Q = settle(6, mistake)
        print(f"{mistake:24s}", Q[4].round(1), "".join(LETTER[a] for a in Q.argmax(1)))
