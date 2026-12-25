"""Solution of practice 5: a policy that makes two independent choices at once."""
import torch

import trpo


class TwoChoices(torch.nn.Module):
    """Two choosers on one shared network. An action is a row of two numbers."""
    def __init__(self, n_obs, first, second):
        super().__init__()
        self.net, self.first = trpo.network(n_obs, first + second), first

    def forward(self, obs):
        out = self.net(obs)
        return torch.cat([torch.log_softmax(out[:, :self.first], 1),
                          torch.log_softmax(out[:, self.first:], 1)], dim=1)

    def log_prob(self, out, action):              # independent: chances multiply
        return (out[:, :self.first].gather(1, action[:, :1])
                + out[:, self.first:].gather(1, action[:, 1:]))[:, 0]

    def kl(self, old, new):                       # independent: the two KLs add
        return (old.exp() * (old - new)).sum(1)


if __name__ == "__main__":
    torch.manual_seed(0)
    policy, obs = TwoChoices(3, 3, 2), torch.randn(50, 3)
    action = torch.stack([torch.randint(3, (50,)), torch.randint(2, (50,))], dim=1)
    advantage = torch.randn(50)

    old, start = policy(obs).detach(), trpo.get_weights(policy)
    v = torch.randn_like(start)
    product = v @ trpo.fisher_times(policy, obs, 0.0)(v)
    print("v F v from the product:", f"{product:.6f}")
    for s in (1e-2, 1e-3, 1e-4):
        trpo.set_weights(policy, start + s * v)
        print(f"2 KL / s^2, s = {s:g}:".ljust(22), f"{2 * policy.kl(old, policy(obs)).mean() / s**2:.6f}")
    trpo.set_weights(policy, start)
    log = trpo.trpo_update(policy, obs, action, advantage - advantage.mean())
    print(f"one update: actual KL {log['kl']:.5f}, surrogate gain {log['gain']:+.4f}")
