"""Checks for the programs of this folder.   python test_impala.py"""
import pathlib

import numpy as np
import torch

import lagged_learning as ll
from vtrace import policy_advantage, v_trace

rng = np.random.default_rng(5)
G = 0.9


def case(n=7, poles=6):
    """Random numbers with ends placed by hand: a real end and a cut inside one piece in different
    poles, a cut on the last step, a real end on the last step, both kinds in one pole, and none."""
    rho = rng.uniform(0.1, 3, (n, poles))
    reward, value, next_value = rng.normal(size=(3, n, poles))
    terminated, truncated = np.zeros((2, n, poles), bool)
    terminated[3, 0] = truncated[3, 1] = truncated[n - 1, 2] = terminated[n - 1, 3] = True
    terminated[1, 4] = truncated[4, 4] = True
    for t in range(n - 1):                          # inside an episode the next value is the next row's value
        inside = ~(terminated[t] | truncated[t])
        next_value[t, inside] = value[t + 1, inside]
    return rho, reward, value, next_value, terminated, truncated


def by_the_sum(k, t, c, rho_max, c_max):
    """The paper's sum for one pole, written out, without the backward shortcut."""
    rho, reward, value, next_value, terminated, truncated = (x[:, k] for x in c)
    total, weight, s = value[t], 1.0, t
    while s < len(value):
        after = 0 if terminated[s] else G * next_value[s]
        total += weight * min(rho_max, rho[s]) * (reward[s] + after - value[s])
        if terminated[s] or truncated[s]:
            break
        weight *= G * min(c_max, rho[s])
        s += 1
    return total


def test_target_equals_the_sum():
    c = case()
    for limits in ((1, 1), (1, 0.5), (2, 1), (1, 0), (99, 99)):
        target = v_trace(*c, G, *limits)
        for t in range(7):
            for k in range(6):
                assert abs(target[t, k] - by_the_sum(k, t, c, *limits)) < 1e-12


def test_torch_and_numpy_agree():
    c = case()
    t = [torch.from_numpy(x) for x in c]
    assert np.allclose(v_trace(*c, G), v_trace(*t, G).numpy())
    a = policy_advantage(v_trace(*c, G), *c, G)
    assert np.allclose(a, policy_advantage(v_trace(*t, G), *t, G).numpy())


def test_equal_policies_give_the_n_step_return():
    rho, *rest = case()
    reward, _, next_value, terminated, truncated = rest
    target = v_trace(np.ones_like(rho), *rest, G)
    for k in range(6):
        running = None
        for t in reversed(range(7)):
            if terminated[t, k]:
                running = reward[t, k]
            elif truncated[t, k] or running is None:
                running = reward[t, k] + G * next_value[t, k]
            else:
                running = reward[t, k] + G * running
            assert abs(target[t, k] - running) < 1e-12


def test_no_limits_is_the_backward_estimate_of_the_off_policy_lesson():
    c = case()
    rho, reward, value, next_value, terminated, truncated = c
    target = v_trace(*c, G, np.inf, np.inf)
    k, after = 5, next_value[-1, 5]                 # the pole without an end
    for t in reversed(range(7)):
        after = value[t, k] + rho[t, k] * (reward[t, k] + G * after - value[t, k])
        assert abs(target[t, k] - after) < 1e-9


def test_nothing_crosses_an_end():
    c = [x.copy() for x in case()]
    before = v_trace(*c, G)
    c[1][4:, :2] += 100                             # rewards of the NEXT episode of poles 0 and 1
    after = v_trace(*c, G)
    assert np.array_equal(before[:4, :2], after[:4, :2]) and (before[4:, :2] != after[4:, :2]).all()
    c[3][3, 0] += 100                               # a terminated step has no next value ...
    assert np.array_equal(v_trace(*c, G)[:4, 0], after[:4, 0])
    c[3][3, 1] += 100                               # ... a cut one keeps it
    assert (v_trace(*c, G)[3, 1] != after[3, 1])


def test_policy_step_looks_one_target_ahead():
    c = case()
    rho, reward, value, next_value, terminated, truncated = c
    target = v_trace(*c, G)
    advantage = policy_advantage(target, *c, G)
    for t in range(7):
        for k in range(6):
            stop = terminated[t, k] or truncated[t, k] or t == 6
            after = 0 if terminated[t, k] else next_value[t, k] if stop else target[t + 1, k]
            assert abs(advantage[t, k] - min(1, rho[t, k]) * (reward[t, k] + G * after - value[t, k])) < 1e-12


def test_piece_keeps_the_old_episodes_last_observation():
    env = ll.Poles([[1, 0]], 3)
    env.limit = 4                                   # cuts inside a piece of 10
    obs = env.restart(np.ones(3, bool))
    policy = ll.start_weights([1], 2, True)
    _, piece = ll.collect(env, obs, policy, torch.rand(ll.PIECE, 1, 3, generator=torch.Generator().manual_seed(0)))
    x, action, log_beta, _, after, terminated, truncated = piece
    assert truncated[3].all() and not terminated.any()
    from cartpole import advance
    assert np.allclose(after.numpy(), advance(x.numpy(), action.numpy()), atol=1e-6)
    assert (x[4].abs() <= ll.START).all() and not torch.equal(after[3], x[4])
    want = torch.log_softmax(ll.forward(policy, x[:, 0]. reshape(1, -1, 4)), -1).gather(-1, action.reshape(1, -1, 1))
    assert torch.allclose(log_beta.reshape(-1), want.reshape(-1), atol=1e-6)


def test_gradient_equals_one_step_at_a_time():
    torch.manual_seed(0)
    policy, critic = ll.start_weights([4], 2, True), ll.start_weights([9], 1, False)
    old = [w + 0.3 * torch.randn_like(w) for w in policy]
    env = ll.Poles([[4, 0]], 5)
    env.limit = 6
    _, piece = ll.collect(env, env.restart(np.ones(5, bool)), [w.detach() for w in old], torch.rand(ll.PIECE, 1, 5))
    x, action, log_beta, reward, after, terminated, truncated = piece
    for arm in ("none", "policy", "vtrace"):
        ll.learn(policy, critic, piece, [arm])
        got = [w.grad.clone() for w in policy + critic]
        for w in policy + critic:
            w.grad = None
        loss = 0
        for k in range(5):
            see = lambda net, o: ll.forward(net, o[:, 0, k][None])[0]
            logs = torch.log_softmax(see(policy, x), -1)[range(ll.PIECE), action[:, 0, k]]
            v, nv = see(critic, x)[:, 0], see(critic, after)[:, 0].detach()
            rho = (logs - log_beta[:, 0, k]).exp().detach()
            one = torch.ones_like(rho)
            c = [y.numpy()[:, None] for y in (rho if arm == "vtrace" else one, reward[:, 0, k], v.detach(), nv,
                                              terminated[:, 0, k], truncated[:, 0, k])]
            target = np.array([by_the_sum_gamma(c, t) for t in range(ll.PIECE)])
            for t in range(ll.PIECE):
                over = bool(terminated[t, 0, k] or truncated[t, 0, k]) or t == ll.PIECE - 1
                nxt = 0 if terminated[t, 0, k] else float(nv[t]) if over else target[t + 1]
                weight = 1 if arm == "none" else min(1, float(rho[t]))
                advantage = weight * (float(reward[t, 0, k]) + ll.GAMMA * nxt - float(v[t]))
                loss = loss + (-logs[t] * advantage + 0.5 * (float(target[t]) - v[t]) ** 2) / (5 * ll.PIECE)
        loss.backward()
        for w, g in zip(policy + critic, got):
            assert torch.allclose(w.grad, g, atol=2e-4, rtol=1e-3), arm
            w.grad = None


def by_the_sum_gamma(c, t):
    global G
    keep, G = G, ll.GAMMA
    try:
        return by_the_sum(0, t, c, 1, 1)
    finally:
        G = keep


def test_adam_equals_pytorch():
    ours = ll.start_weights([3], 2, True)
    theirs = [w.detach()[0].clone().requires_grad_() for w in ours]
    a, b = ll.Adam(ours, torch.tensor([0.01])), torch.optim.Adam(theirs, lr=0.01, eps=1e-8)
    for size in (3.0, 0.01, 1.0):
        for w, q in zip(ours, theirs):
            q.grad = size * torch.randn_like(q)
            w.grad = q.grad[None].clone()
        torch.nn.utils.clip_grad_norm_(theirs, ll.LONGEST_STEP)
        a.step(), b.step()
    assert all(torch.allclose(w[0], q, atol=1e-6) for w, q in zip(ours, theirs))


def test_a_run_does_not_depend_on_its_group_and_lag_means_updates():
    s = [dict(correction=c, lag=l, alpha=0.01, seed=e) for c, l, e in
         (("vtrace", 3, 1), ("none", 0, 1), ("none", 40, 1), ("policy", 2, 7))]
    together = ll.train(s, steps=1600, checks=2)
    for setting, r in zip(s, together):
        alone = ll.train([setting], steps=1600, checks=2)[0]
        assert np.allclose(alone["checks"], r["checks"], atol=1.0) and abs(alone["ratio_from_1"] - r["ratio_from_1"]) < 1e-3
    assert together[1]["ratio_from_1"] == 0         # no lag: every ratio is 1
    assert together[2]["ratio_from_1"] > 0


def test_lag_uses_the_right_copy():
    """Watch which weights act: at update u they must be the weights after max(u - lag, 0) updates."""
    seen, after, collect, step = [], [], ll.collect, ll.Adam.step
    ll.collect = lambda env, obs, policy, draws: (seen.append(policy[0].clone()), collect(env, obs, policy, draws))[1]
    def note(self):
        if self.weights[4].shape[1] == 2:           # the policy, not the critic
            after or after.append(self.weights[0].detach().clone())
            step(self)
            after.append(self.weights[0].detach().clone())
        else:
            step(self)
    ll.Adam.step = note
    try:
        ll.train([dict(correction="vtrace", lag=3, alpha=0.01, seed=0)], steps=800, checks=1)
    finally:
        ll.collect, ll.Adam.step = collect, step
    assert len(seen) == 10 and all(torch.equal(w, after[max(u - 3, 0)]) for u, w in enumerate(seen))


def test_shared_file_is_a_copy():
    here = pathlib.Path(__file__).parent
    original = here.parent / "rl-contracts" / "cartpole.py"
    assert not original.exists() or original.read_bytes() == (here / "cartpole.py").read_bytes()


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    for name, test in tests:
        test()
        print("passed", name[5:].replace("_", " "))
    print(len(tests), "checks passed")
