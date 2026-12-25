"""Practice 6: the policy stops at a KL limit, the critic goes on.

"zero" multiplies the policy loss by 0 after the stop. "apart" gives each network its own
optimiser and stops calling the policy's. Both start from the same batch and weights.
"""
import numpy as np
import torch

from ppo import PENDULUM, Aimer, collect, gae, make, network, policy_loss, start_weights, tensor, value_loss


def one_batch(s, seed=0):
    rng = np.random.default_rng(seed)
    env, to_env = make("pendulum", s.copies)
    policy = Aimer(start_weights(rng, [3, 64, 64, 1], 0.01, "orthogonal"))
    critic = network(start_weights(rng, [3, 64, 64, 1], 1.0, "orthogonal"))
    obs, _ = env.reset(seed=seed)
    (seen, action, reward, after, ended, cut), _ = collect(env, to_env, obs, policy, s.n_steps, rng)
    with torch.no_grad():
        value, next_value = critic(tensor(seen))[..., 0], critic(tensor(after))[..., 0]
        advantage = tensor(gae(reward * s.reward_scale, value.numpy(), next_value.numpy(),
                               ended.astype(float), cut.astype(float), s.gamma, s.lam))
        flat, action = tensor(seen).reshape(-1, 3), tensor(action).reshape(-1)
        out = policy(flat)
        batch = (flat, action, out, policy.log_prob(out, action), advantage.reshape(-1),
                 (advantage + value).reshape(-1))
    return policy, critic, batch


def update(version, s, stop_kl):
    policy, critic, (obs, action, old_out, old_log_prob, advantage, target) = one_batch(s)
    groups = [list(policy.parameters()), list(critic.parameters())]
    if version == "zero":
        groups = [groups[0] + groups[1]]
    optimisers = [torch.optim.Adam(group, lr=s.step_size, eps=1e-5) for group in groups]
    rng, at_stop, steps = np.random.default_rng(1), None, 0
    copy = lambda net: torch.cat([w.detach().clone().reshape(-1) for w in net.parameters()])

    for _ in range(s.epochs):
        for pick in torch.as_tensor(rng.permutation(len(obs))).split(s.batch_size):
            if at_stop is None:                   # exact KL on the whole batch, before each step
                with torch.no_grad():
                    moved = float(policy.kl(old_out, policy(obs)).mean())
                if moved > stop_kl:
                    at_stop = (steps, moved, copy(policy), copy(critic))
            adv = advantage[pick]
            adv = (adv - adv.mean()) / (adv.std() + 1e-8)
            ratio = (policy.log_prob(policy(obs[pick]), action[pick]) - old_log_prob[pick]).exp()
            first = policy_loss(ratio, adv, None, 0, s) * (at_stop is None)
            loss = first + s.c_v * value_loss(critic(obs[pick])[:, 0], None, target[pick], s)
            for optimiser in optimisers:
                optimiser.zero_grad()
            loss.backward()
            for i, (group, optimiser) in enumerate(zip(groups, optimisers)):
                if version == "apart" and i == 0 and at_stop is not None:
                    continue                      # the policy has stopped
                torch.nn.utils.clip_grad_norm_(group, s.max_norm)
                optimiser.step()
            steps += 1

    with torch.no_grad():
        end = float(policy.kl(old_out, policy(obs)).mean())
    step, moved, old_policy, old_critic = at_stop
    print(f"{version:5s}  stopped after {step} of {steps} steps at KL {moved:.4f}, KL at the end {end:.4f}")
    print(f"       largest change of a weight after the stop: policy "
          f"{float((copy(policy) - old_policy).abs().max()):.6f}, critic "
          f"{float((copy(critic) - old_critic).abs().max()):.6f}")


if __name__ == "__main__":
    for version in ("zero", "apart"):
        update(version, PENDULUM, stop_kl=0.002)
