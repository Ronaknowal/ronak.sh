"""The pieces that turn Q-learning into DQN, and DQN into its extensions.

Every function works on arrays with any leading dimensions, so the readable learner
(dqn.py) and the one that trains many runs side by side (compare_arms.py) share them.
"""
import numpy as np
import torch


def bootstrap_value(q_target, q_online=None):
    """The value of the next picture. Plain DQN: the target network chooses and judges.

    Double DQN: pass q_online as well. The online network chooses, the target network judges.
    """
    chooser = q_target if q_online is None else q_online
    choice = chooser.argmax(-1, keepdim=True)
    return q_target.gather(-1, choice).squeeze(-1)


def huber(delta):
    """delta^2 / 2 for errors up to 1, a straight line beyond: its slope never exceeds 1."""
    size = delta.abs()
    return torch.where(size <= 1, 0.5 * delta ** 2, size - 0.5)


def join_streams(value, advantage):
    """Dueling: one value for the picture plus one advantage per action, mean taken out."""
    return value + advantage - advantage.mean(-1, keepdim=True)


def n_step(rewards, terminated, truncated, gamma):
    """rewards, terminated, truncated: k steps in the last dimension, oldest first.

    Returns the discounted sum up to the first flag, the discount for the value that
    follows (0 after a real ending), and the position of the last step used.
    """
    k = rewards.shape[-1]
    ended = np.logical_or.accumulate(terminated | truncated, axis=-1)
    used = np.concatenate([np.ones(ended.shape[:-1] + (1,), bool), ~ended[..., :-1]], -1)
    total = (used * gamma ** np.arange(k) * rewards).sum(-1)
    last = used.sum(-1) - 1
    real_ending = np.take_along_axis(terminated, last[..., None], -1)[..., 0]
    return total, gamma ** (last + 1.0) * (1 - real_ending), last


class SumTree:
    """Priorities of `size` items for `runs` separate buffers. Each parent holds a sum."""

    def __init__(self, size, runs=1):
        self.leaves = 1
        while self.leaves < size:
            self.leaves *= 2
        self.sums = np.zeros((runs, 2 * self.leaves))
        self.run = np.arange(runs)[:, None]

    def set(self, item, priority):
        node = np.asarray(item) + self.leaves
        self.sums[self.run, node] = priority
        while node.flat[0] > 1:
            node = node // 2
            self.sums[self.run, node] = self.sums[self.run, 2 * node] + self.sums[self.run, 2 * node + 1]

    def find(self, share):
        """share in [0, 1) marks a place along all priorities laid end to end."""
        left = np.asarray(share) * self.sums[:, 1:2]
        node = np.ones(left.shape, int)
        while node.flat[0] < self.leaves:
            first = self.sums[self.run, 2 * node]
            right = (left >= first) & (self.sums[self.run, 2 * node + 1] > 0)
            left = np.where(right, left - first, left)
            node = 2 * node + right
        return node - self.leaves, self.sums[self.run, node] / self.sums[:, 1:2]


def replay_weights(chance, size, zeta):
    """Smaller loss weights for items drawn more often, divided by the largest in the batch."""
    weight = (size * chance) ** -zeta
    return weight / weight.max(-1, keepdims=True)


def shaped_noise(inputs, outputs, rng):
    """Factorised noise: inputs + outputs draws give a whole inputs x outputs table."""
    squash = lambda x: np.sign(x) * np.sqrt(np.abs(x))
    into, out = squash(rng.standard_normal((inputs, 1))), squash(rng.standard_normal((1, outputs)))
    return into * out, out


if __name__ == "__main__":
    q_online, q_target = torch.tensor([1.0, 3.0, 2.0]), torch.tensor([4.0, 1.5, 2.5])
    print("next value, plain DQN: ", bootstrap_value(q_target).item())
    print("next value, double DQN:", bootstrap_value(q_target, q_online).item())
    tree = SumTree(4)
    tree.set(np.array([[0, 1, 2, 3]]), np.array([[3.0, 1.0, 4.0, 2.0]]))
    item, chance = tree.find(np.array([[5.5 / 10]]))
    print(f"priorities 3, 1, 4, 2 and a draw at 5.5 of 10: item {item[0, 0]}, chance {chance[0, 0]:.1f}")
    value, advantage = torch.zeros(1, requires_grad=True), torch.zeros(4, requires_grad=True)
    join_streams(value, advantage)[0].backward()      # raise Q(s, a) for the first action
    with torch.no_grad():
        print("dueling, change after one step:", join_streams(value + value.grad, advantage + advantage.grad).tolist())
