"""python test_atari_scale.py      about 20 seconds"""
import unittest

import numpy as np
import torch

import archive_env
import archive_q
import compress
import cut_trace
import memory
import nights
import novelty
import run_summary
import scores
import two_networks


class Tests(unittest.TestCase):
    def test_env_contract(self):
        env = archive_env.Archive()
        for seed in range(6):
            obs, info = env.reset(seed=seed)
            parcel = info["parcel"]
            self.assertEqual(obs[parcel], 1)
            for t in range(archive_env.STEPS):
                obs, reward, terminated, truncated, _ = env.step(parcel)
                self.assertFalse(truncated)
                self.assertEqual(terminated, t == archive_env.STEPS - 1)
                self.assertEqual(reward, 1 + parcel if terminated else 0)
            with self.assertRaises(RuntimeError):
                env.step(0)

    def test_batch_equals_env(self):
        """The fast version of the environment inside archive_q.py shows the same observations."""
        batch = archive_q.observations(torch.tensor([[0, 1]]))[0].numpy()
        for parcel in (0, 1):
            for t in range(archive_env.STEPS):
                np.testing.assert_array_equal(batch[parcel, t], archive_env.observation(parcel, t))

    def test_greedy_return_in_env(self):
        """evaluate() agrees with a network that really plays the environment."""
        w = archive_q.new_network(3, torch.Generator().manual_seed(1))
        fast = archive_q.evaluate(w, 3)
        for run in range(3):
            mine, total = {k: v[run:run + 1] for k, v in w.items()}, 0
            for parcel in (0, 1):
                env = archive_env.Archive()
                obs, info = env.reset(seed=0)
                while info["parcel"] != parcel:
                    obs, info = env.reset()
                h, terminated = torch.zeros(1, 1, archive_q.HIDDEN), False
                while not terminated:
                    h = archive_q.next_memory(mine, torch.tensor(obs)[None, None], h)
                    door = int(archive_q.read_out(mine, h[:, :, None])[0, 0, 0].argmax())
                    obs, reward, terminated, _, _ = env.step(door)
                    total += reward / 2
            self.assertAlmostEqual(total, fast[run])

    def test_stored_start_is_the_true_memory_at_first(self):
        """With unchanged weights, a piece begun from the saved memory gives the values of the whole episode."""
        w = archive_q.new_network(1, torch.Generator().manual_seed(2))
        obs = archive_q.observations(torch.tensor([[0, 1, 1]]))
        whole = archive_q.unroll(w, obs, torch.zeros(1, 3, archive_q.HIDDEN))
        piece = archive_q.unroll(w, obs[:, :, 4:], whole[:, :, 3])
        self.assertTrue(torch.allclose(whole[:, :, 4:], piece))

    def test_compress(self):
        x = np.array([-1e6, -100, -0.5, 0, 0.3, 7, 1e5])
        np.testing.assert_allclose(compress.expand(compress.compress(x)), x, rtol=1e-6, atol=1e-6)
        self.assertTrue((np.diff(compress.compress(x)) > 0).all())

    def test_memory_formula(self):
        rng = np.random.default_rng(0)
        obs = rng.standard_normal((4000, 400))
        (c0, w0), (c1, w1), lead = (0.95, 1.0), (0.96, 1.1), 10
        true, old, zero = np.zeros(4000), np.zeros(4000), np.zeros(4000)
        for t in range(400):
            true = c1 * true + w1 * obs[:, t]
            old = c0 * old + w0 * obs[:, t] if t < 400 - lead else c1 * old + w1 * obs[:, t]
            zero = zero if t < 400 - lead else c1 * zero + w1 * obs[:, t]
        for name, h in (("zero", zero), ("stored", old)):
            seen = np.abs(h - true).mean() / true.std()
            self.assertLess(abs(seen - memory.mean_error(name, (c0, w0), (c1, w1), lead)), 0.02)

    def test_cut_trace(self):
        q, r, best, g, lam = [2.0, 3.0, 2.0], [0.0, 1.0, 4.0], [3.0, 2.0, 5.0], 0.5, 0.9
        never, yes = [False] * 3, [True] * 3
        self.assertAlmostEqual(cut_trace.target(q, r, best, yes, never, g, 0.0), 0 + 0.5 * 3)
        # lambda 1, all greedy, and the next value equal to the stored action's value: the plain three-step return
        self.assertAlmostEqual(cut_trace.target(q, r, best, yes, never, g, 1.0), 0 + 0.5 * 1 + 0.25 * 4 + 0.125 * 5)
        # nothing after a true ending
        a = cut_trace.target(q, r, best, yes, [False, True, False], g, lam)
        self.assertAlmostEqual(a, 1.5 + g * lam * (1 - 3))

    def test_novelty(self):
        self.assertAlmostEqual(novelty.near(0.0), 1)
        self.assertAlmostEqual(novelty.near(novelty.D_MIN), 1)
        self.assertLess(max(1 / novelty.tonight([0.0] * n) for n in range(1, 40)), 3.164)

    def test_nights(self):
        self.assertEqual((nights.ROOMS, len(nights.walks), nights.different.max()), (14, 13729, 8))
        for a, b in zip(nights.walks[5000][:-1], nights.walks[5000][1:]):
            self.assertTrue(a == b or b in nights.doors[a])

    def test_exact_values(self):
        """Weight 0: the value is the discount to the power of the way still to go."""
        q_ext, _ = two_networks.exact_values(0.0, 0.3)
        for s in two_networks.SQUARES:
            far = abs(s // 7 - 3) + abs(s % 7 - 3)
            self.assertAlmostEqual(q_ext[s].max(), two_networks.GAMMA ** (far - 1))

    def test_flat_policy_is_left_undivided(self):
        """On the border c * bonus = 1 - gamma all values of a policy are equal; its spread is rounding error only."""
        for c, bonus in ((0.1, 0.3), (1.0, 0.03)):
            q_ext, q_int = two_networks.exact_values(c, bonus)
            q = (q_ext + c * q_int)[two_networks.SQUARES]
            self.assertLess(q.std(), two_networks.FLAT)
            self.assertAlmostEqual(q.mean(), 1)
        others = [two_networks.exact_values(c, b) + (c,) for b in (0.03, 0.3) for c in two_networks.WEIGHTS
                  if (c, b) not in ((0.1, 0.3), (1.0, 0.03))]
        for q_ext, q_int, c in others:
            self.assertGreater((q_ext + c * q_int)[two_networks.SQUARES].std(), 0.01)

    def test_exact_interval(self):
        self.assertEqual([round(100 * v) for v in run_summary.exact_interval(20, 20)], [83, 100])
        self.assertEqual([round(100 * v) for v in run_summary.exact_interval(26, 40)], [48, 79])

    def test_scores(self):
        self.assertEqual(len(scores.games), 57)
        self.assertAlmostEqual(scores.normalised("agent57").mean(), 4766.25, 1)


if __name__ == "__main__":
    unittest.main()
