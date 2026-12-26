"""python -B test_ssl_pretext.py   (about a minute on one processor thread)"""
import hashlib
import os
import unittest

import numpy as np
import torch
from torch import nn

import prints
import puzzle
import runs
import ssl_eval
from turns import network, run


class Tests(unittest.TestCase):
    def test_ruler_is_the_shared_one(self):
        code = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ssl_eval.py"), "rb").read()
        self.assertEqual(hashlib.sha256(code).hexdigest(), "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4")

    def test_a_turn_only_moves_pixels(self):
        x = prints.make(5, 1)[0]
        for k in range(4):
            y = prints.turn(x, k)
            self.assertTrue((torch.rot90(torch.tensor(x), k, (2, 3)).numpy() == y).all())
            np.testing.assert_array_equal(np.sort(x.reshape(5, 3, -1)), np.sort(y.reshape(5, 3, -1)))
        by_flip = x.swapaxes(2, 3)[:, :, ::-1]          # transpose, then flip: one quarter turn against the clock
        np.testing.assert_array_equal(by_flip, prints.turn(x, 1))

    def test_same_prints_in_every_box(self):
        things, kinds, _ = prints.paper(6, 3)
        full, same = prints.make(6, 3)
        bare = prints.make(6, 3, light=0, date=False)[0]
        np.testing.assert_array_equal(kinds, same)
        np.testing.assert_array_equal(bare, np.clip(things, 0, 1))
        self.assertTrue((full[:, :, 26, 20] != bare[:, :, 26, 20]).any())

    def test_repairs_look_the_same_after_a_turn(self):
        x = prints.make(20, 4)[0]
        for name in ("cover", "level", "both"):
            f = prints.REPAIRS[name]
            for k in range(4):
                self.assertLess(abs(f(prints.turn(x, k)) - prints.turn(f(x), k)).max(), 1e-5)
        one = prints.REPAIRS["one box"](x)
        self.assertTrue((one[:, :, 24:, 18:] == .5).all() and not (one[:, :, :8, :14] == .5).all())

    def test_light_is_levelled(self):
        things = prints.paper(50, 5)[0] * .4 + .3       # no value is cut at 0 or 1
        f = prints.REPAIRS["level"]
        self.assertLess(abs(f(things + prints.light_field()) - f(things)).max(), 1e-5)

    def test_cover_hides_the_date(self):
        things, dates = prints.paper(30, 6)[0], prints.date_layer(30, 6)[0]
        self.assertEqual(abs(prints.cover(prints.put_together(things, 0, dates)) - prints.cover(prints.put_together(things, 0, None))).max(), 0)

    def test_grey_hides_the_paint(self):
        self.assertLess(abs(prints.TINT.sum(1)).max(), 1e-6)
        x, _, paint = prints.paper(4000, 7, custom=0)
        grey = np.clip(x, 0, 1).mean(1).reshape(len(x), -1)
        F = np.stack([grey.mean(1), grey.std(1), grey.min(1), grey.max(1)], 1)
        said = ssl_eval.linear_probe(F[:2000], paint[:2000], F[2000:])
        self.assertLess(abs((said == paint[2000:]).mean() - .25), .03)

    def test_custom_share(self):
        _, kinds, paint = prints.paper(4000, 8, custom=.5)
        self.assertLess(abs((paint == prints.CUSTOM[kinds]).mean() - .625), .03)

    def test_side_by_side_equals_one_by_one(self):
        nets = runs.Nets([5, 6], 4); x = prints.make(8, 9)[0]
        torch.manual_seed(6); encoder, head = network()
        got = nets.over(np.stack([x, x]), nets.answer)[1]
        self.assertLess(abs(got - run(nn.Sequential(encoder, head), x)).max(), 1e-4)

    def test_votes_and_alone(self):
        votes, k, alone = runs.suspects(40, 11, {}, "none")
        things, dates = prints.paper(40, 11)[0], prints.date_layer(40, 11)[0]
        same = np.flatnonzero((k == k[:, :1]).all(1))[0]
        np.testing.assert_allclose(prints.turn(votes[same], -k[same, 0]), prints.make(40, 11)[0][same], atol=1e-6)
        np.testing.assert_array_equal(alone["thing"], np.clip(things, 0, 1))
        self.assertTrue((alone["date"][dates >= 0] == dates[dates >= 0]).all())

    def test_puzzle_rule(self):
        self.assertEqual(puzzle.ORDERS[0], (0, 1, 2, 3)); self.assertEqual(len(puzzle.ORDERS), 24)
        x = prints.make(20, 12, date=False)[0]; tiles = puzzle.cut(x, 2)
        self.assertEqual(tiles.shape, (20, 4, 3, 15, 15))
        cost = puzzle.mismatch(tiles)
        a, b, c, d = tiles[3, [2, 0, 3, 1]]             # one order by hand
        edge = lambda p, q: ((p - q) ** 2).mean()
        want = edge(a[:, :, -1], b[:, :, 0]) + edge(c[:, :, -1], d[:, :, 0]) + edge(a[:, -1], c[:, 0]) + edge(b[:, -1], d[:, 0])
        self.assertAlmostEqual(float(cost[3, puzzle.ORDERS.index((2, 0, 3, 1))]), float(want), places=5)

    def test_edges_ignore_which_side_is_light(self):
        x = np.random.default_rng(0).random((3, 3, 32, 32))
        np.testing.assert_allclose(prints.edges(x), prints.edges(1 - x), atol=1e-9)
        self.assertEqual(prints.edges(x).shape, (3, 392))


if __name__ == "__main__":
    unittest.main()
