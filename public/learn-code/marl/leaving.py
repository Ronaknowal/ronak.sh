"""One hand leaves before the team is done. Three masks, three jobs."""
import numpy as np

GAMMA = 0.9
team_reward = np.array([-1.0, -1.0, -1.0, 10.0])         # one shared reward per step
terminated = np.array([False, False, False, True])       # the TEAM's night ends here
truncated = np.array([False, False, False, False])       # an outside cut would keep the value
acts = np.array([[True, True], [False, True], [False, True], [False, True]])   # Mira leaves after her first act


def value_targets(reward, terminated, truncated, value_after_cut=0.0):
    """Return of the team from every step on. Only the team's own ending removes the value."""
    targets, later = np.zeros(len(reward)), 0.0
    for t in reversed(range(len(reward))):
        if truncated[t]:
            later = value_after_cut                      # value of the last observation of this night
        targets[t] = later = reward[t] + GAMMA * (1 - terminated[t]) * later
    return targets


def policy_loss_steps(acts, hand):
    """Steps that may teach this hand's policy: the ones in which it had an act."""
    return np.flatnonzero(acts[:, hand])


if __name__ == "__main__":
    right = value_targets(team_reward, terminated, truncated)
    hers_as_an_end = np.array([True, False, False, True])
    wrong = value_targets(team_reward, hers_as_an_end, truncated)
    print("team returns from each step:         ", right.round(2))
    print("target for Mira's last act, her exit kept as an exit:  ", round(right[0], 2))
    print("the same, her exit stored as an end of the night:      ", round(wrong[0], 2))
    print("steps that teach Mira's policy:", policy_loss_steps(acts, 0), "  Joss's:", policy_loss_steps(acts, 1))
