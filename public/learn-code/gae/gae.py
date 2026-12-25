"""Generalised advantage estimation, written out.

Arrays have the shape (T,) or (T, environments). At step t:
  reward[t]      the reward that followed the action at t
  value[t]       V of the observation before the action
  next_value[t]  V of the observation the action really led to: the last one of
                 the OLD episode, never the first one of a new episode
  terminated[t]  the task ended with this step
  truncated[t]   the walk was cut from outside after this step
"""
import numpy as np


def td_errors(reward, value, next_value, terminated, gamma):
    return reward + gamma * (1.0 - terminated) * next_value - value


def gae(reward, value, next_value, terminated, truncated, gamma, lam):
    """Return the advantages and the targets for the critic."""
    reward, value, next_value = (np.asarray(x, float) for x in (reward, value, next_value))
    terminated, truncated = (np.asarray(x, bool) for x in (terminated, truncated))
    delta = td_errors(reward, value, next_value, terminated, gamma)
    goes_on = ~(terminated | truncated)
    advantage = np.zeros_like(reward)
    later = np.zeros_like(reward[0])            # nothing is known after the last step
    for t in reversed(range(len(reward))):
        later = delta[t] + gamma * lam * goes_on[t] * later
        advantage[t] = later
    return advantage, advantage + value


def gae_as_mix(reward, value, next_value, terminated, truncated, gamma, lam):
    """The same numbers from the definition: a weighted mix of all looks. For (T,) arrays."""
    T = len(reward)
    advantage = np.zeros(T)
    for t in range(T):
        looks, total, fade = [], 0.0, 1.0
        for u in range(t, T):
            total += fade * reward[u]
            fade *= gamma
            looks.append(total + fade * (0.0 if terminated[u] else next_value[u]) - value[t])
            if terminated[u] or truncated[u]:
                break
        last = len(looks) - 1
        for i, look in enumerate(looks):
            weight = lam ** i * (1.0 if i == last else 1 - lam)
            advantage[t] += weight * look
    return advantage


if __name__ == "__main__":
    no = np.zeros(5, bool)
    end = np.array([0, 0, 0, 0, 1], bool)
    reward = np.array([-2.0, 6, 2, 0, 10])
    value = np.array([13.0, 14, 11, 9, 6])
    next_value = np.append(value[1:], 0.0)
    print("One walk: carry, ridge in sun, valley, ridge in rain, river")
    print("TD errors      ", td_errors(reward, value, next_value, end, 1.0))
    for lam in (0.0, 0.5, 1.0):
        advantage, _ = gae(reward, value, next_value, end, no, 1.0, lam)
        print(f"lambda = {lam}    ", advantage)
    print("as a mix, 0.5  ", gae_as_mix(reward, value, next_value, end, no, 1.0, 0.5))

    print("\nSix steps of a rollout: cut after step 1, ended after step 3, ran out after step 5")
    rollout = dict(
        reward=np.array([2.0, 1, 4, 6, 1, 0]), value=np.array([5.0, 6, 3, 4, 5, 7]),
        next_value=np.array([6.0, 8, 4, 0, 7, 6]),
        terminated=np.array([0, 0, 0, 1, 0, 0], bool), truncated=np.array([0, 1, 0, 0, 0, 0], bool))
    advantage, target = gae(**rollout, gamma=1.0, lam=0.5)
    print("TD errors      ", td_errors(rollout["reward"], rollout["value"], rollout["next_value"], rollout["terminated"], 1.0))
    print("advantages     ", advantage)
    print("critic targets ", target)
