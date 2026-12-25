"""python test_pond.py : tests of the world, the changes, the learner's update and the matching head."""
import inspect
from math import log

import numpy as np
import torch

import keeps
import pixel_dqn as p
from changes import EXCHANGE, MIRROR, SHIFTS, mirror, shift
from memory_table import solve, wandering_share
from pond import (BERRY, BERRY_COL, BERRY_ROW, BEST, DISTANCE, DUCK, DUCK_COL, DUCK_ROW, GAMMA, LIMIT, NEXT, Q, SHORE,
                  STARTS, STATES, Pond, number, picture, random_duck, share_of_best_return)
from views import two_orders


def settings(**changes):
    return p.DEFAULTS | changes


def fresh(seeds=(0, 1), input="pixels"):
    return p.first_weights([np.random.default_rng(s) for s in seeds], input)


def generators(seeds=(0, 1)):
    return [np.random.default_rng(s) for s in seeds]


def test_values_solve_the_optimality_equation():
    v = np.where(DISTANCE > 0, Q.max(1), 0)
    assert np.allclose(Q, np.where(DISTANCE[NEXT] == 0, 1, GAMMA * v[NEXT]))
    assert Q[number((2, 1), (2, 4))].round(4).tolist() == [0.8145, 0.8145, 0.8145, 0.9025]


def test_world_ends_and_cuts():
    pond = Pond()
    pond.reset(seed=0)
    pond.state, pond.clock = number((2, 1), (2, 3)), 0
    assert pond.step(3)[1:4] == (0.0, False, False)
    obs, reward, terminated, truncated, _ = pond.step(3)
    assert (reward, terminated, truncated) == (1.0, True, False)
    pond.state, pond.clock = number((0, 0), (4, 4)), 0
    ends = [pond.step(0)[1:4] for _ in range(LIMIT)]
    assert ends[-1] == (0.0, False, True) and not any(e[1] or e[2] for e in ends[:-1])
    pond.state, pond.clock = number((0, 0), (0, 1)), LIMIT - 1
    assert pond.step(3)[1:4] == (1.0, True, False)               # berry at the last moment: ended, not cut


def test_exact_score_against_played_episodes():
    rng = np.random.default_rng(0)
    buttons = rng.integers(4, size=len(STATES))
    total = 0
    for start in STARTS:
        pond = Pond()
        pond.reset(seed=0)
        pond.state, pond.clock = int(start), 0
        for t in range(LIMIT):
            _, reward, terminated, truncated, _ = pond.step(buttons[pond.state])
            total += GAMMA ** t * reward
            if terminated or truncated:
                break
    assert np.isclose(share_of_best_return(buttons)[0], total / Q[STARTS].max(1).sum())
    assert np.isclose(share_of_best_return(Q.argmax(1))[0], 1)
    assert np.isclose(wandering_share(np.zeros((len(STATES), 4))), random_duck()[0])


def drawn_at(state, down, right):
    """The pond painted from the start at the moved place, without calling shift."""
    pixels = np.zeros((9, 9, 3), np.float32)
    for row in range(9):
        for col in range(9):
            y, x = row - 2 - down, col - 2 - right               # square of the pond under this pixel
            if -1 <= y <= 5 and -1 <= x <= 5 and (y in (-1, 5) or x in (-1, 5)):
                pixels[row, col] = SHORE
            if (y, x) == (BERRY_ROW[state], BERRY_COL[state]):
                pixels[row, col] = BERRY
            if (y, x) == (DUCK_ROW[state], DUCK_COL[state]):
                pixels[row, col] = DUCK
    return pixels


def test_moved_pixels_equal_the_pond_drawn_at_the_moved_place():
    for state in STARTS:
        for k, (down, right) in enumerate(SHIFTS):
            moved = shift(picture(state), down, right)
            assert np.array_equal(moved, drawn_at(state, down, right))
            assert np.array_equal(moved.reshape(81, 3), p.PIXELS[k, state].numpy())


def test_mirror_and_exchange():
    for state in STARTS[::7]:
        assert np.array_equal(mirror(picture(state)), picture(MIRROR[state]))
    assert np.array_equal(Q[MIRROR], Q[:, EXCHANGE])
    assert np.array_equal(NEXT[MIRROR[STATES][:, None], EXCHANGE[None]], MIRROR[NEXT])


def test_target_of_an_ended_step_is_one_and_a_cut_step_keeps_its_value():
    w, s = fresh(), settings(batch=2)
    next_state = np.tile([number((1, 1), (1, 1)), number((0, 0), (4, 4))], (2, 1))
    terminated = torch.tensor([[1.0, 0.0]] * 2)                  # the second step was cut: no mask
    target = p.make_target(s, w, terminated, next_state, terminated, generators())
    value = p.all_values(w, "pixels")[:, number((0, 0), (4, 4))].max(1)
    assert torch.equal(target[:, 0], torch.ones(2))
    assert np.allclose(target[:, 1], GAMMA * value, atol=1e-6)


def test_a_cut_step_stores_the_last_picture_of_its_own_episode():
    players, memory = p.Players([5], 3000), p.Memory(1, 3000)
    clock = cuts = 0
    for t in range(3000):
        players.step(memory)
        s, a, s2, end = (x[0, t] for x in (memory.state, memory.button, memory.next_state, memory.terminated))
        clock += 1
        assert s2 == NEXT[s, a] and end == (DISTANCE[s2] == 0) and DISTANCE[s] > 0
        if not end and clock == LIMIT:
            cuts += 1
            assert players.state[0] == players.starts[0, t + 1]
        if end or clock == LIMIT:
            clock = 0
        else:
            assert players.state[0] == s2
    assert cuts > 10


def test_labels_follow_the_change():
    state, button = np.tile(STARTS[:32], (2, 1)), np.tile(np.arange(32) % 4, (2, 1))
    for change in ("mirror", "mirror and exchange"):
        view, its_button = p.changed_view(settings(change=change), state, button, generators())
        flipped = ~(view == p.WINDOWS[p.STILL, state]).all(-1).numpy()
        flipped |= (MIRROR[state] == state)
        assert torch.equal(view[flipped], p.WINDOWS[p.STILL, MIRROR[state]][flipped]) and 5 < flipped.sum() < 60
        moved = its_button != button
        if change == "mirror":
            assert not moved.any()
        else:
            assert (moved <= flipped).all() and (its_button[moved] == EXCHANGE[button[moved]]).all() and moved.any()
            assert not ((~moved) & flipped & (button > 1) & (MIRROR[state] != state)).any()


def test_no_change_while_playing_or_measuring():
    assert "changed_view" not in inspect.getsource(p.all_values)
    source = inspect.getsource(p.train)
    greedy = source[source.index("def greedy"):source.index("def update")]
    assert "changed_view" not in greedy and "look(" in greedy


def test_no_gradient_reaches_the_slow_copy():
    w, copy = fresh(), {n: x.clone().requires_grad_() for n, x in fresh().items()}
    state = np.tile(STARTS[:32], (2, 1))
    assert not p.make_target(settings(), copy, torch.zeros(2, 32), state, torch.zeros(2, 32), generators()).requires_grad
    assert not w["conv1"].requires_grad


def test_two_equal_views_equal_one():
    w, state = fresh(), np.tile(STARTS[:32], (2, 1))
    button, target = state % 4, torch.rand(2, 32)
    one, _ = p.value_loss(settings(), w, state, button, target, generators())
    two, _ = p.value_loss(settings(value_views=2), w, state, button, target, generators())
    assert torch.allclose(one, two)
    ended = torch.zeros(2, 32)
    a = p.make_target(settings(), w, ended, state, ended, generators())
    b = p.make_target(settings(target_views=2), w, ended, state, ended, generators())
    assert torch.allclose(a, b)
    a = p.make_target(settings(change="shift"), w, ended, state, ended, generators())
    b = p.make_target(settings(change="shift", target_views=2), w, ended, state, ended, generators())
    assert not torch.allclose(a, b)


def test_matching_head():
    x = torch.eye(32)[None]
    assert np.isclose(p.matching_loss(x, x, torch.zeros(1, 32, 32)).item(), log(32), atol=1e-6)
    assert p.matching_loss(x, x, 50 * torch.eye(32)[None]).item() < 1e-6
    assert p.matching_loss(x, x.roll(1, 1), 50 * torch.eye(32)[None]).item() > 40
    rng = np.random.default_rng(0)
    a, b, m = rng.normal(size=(32, 32)), rng.normal(size=(32, 32)), rng.normal(size=(32, 32)) / 9
    ours = p.matching_loss(*(torch.tensor(z)[None] for z in (a, b, m))).item()
    assert np.isclose(ours, keeps.matching_loss(a, b, m)[1].mean())


def test_least_loss_by_counting():
    rng = np.random.default_rng(0)
    for kinds in (1, 25, 64):
        draws = rng.integers(kinds, size=(20_000, 32))
        counted = np.log((draws == draws[:, :1]).sum(1)).mean()
        assert abs(counted - keeps.least_loss(kinds)) < 0.01


def test_encoder_is_a_convolution():
    w, state = fresh(), np.tile(STARTS[:8], (2, 1))
    ours = p.encode(w, p.WINDOWS[p.STILL, state])
    for run in range(2):
        def kernel(name, channels):                              # (9 places * channels, out) -> torch's order
            return w[name][run].reshape(3, 3, channels, -1).permute(3, 2, 0, 1)
        x = p.PIXELS[p.STILL, state[run]].reshape(8, 9, 9, 3).permute(0, 3, 1, 2)
        x = torch.conv2d(x, kernel("conv1", 3)).relu()
        x = torch.conv2d(x, kernel("conv2", 6), stride=2).relu().permute(0, 2, 3, 1).reshape(8, 108)
        x = torch.tanh(torch.nn.functional.layer_norm(x @ w["features"][run], (32,)))
        assert torch.allclose(x, ours[run], atol=1e-5)


def test_adam_equals_the_library():
    w = {"a": torch.randn(1, 3, 4)}
    theirs = w["a"].clone().requires_grad_()
    ours, library = p.Adam(w, [0.01]), torch.optim.Adam([theirs], lr=0.01)
    for _ in range(20):
        g = torch.randn(1, 3, 4)
        ours.step(w, {"a": g})
        theirs.grad = g
        library.step()
    assert torch.allclose(w["a"], theirs, atol=1e-6)


def test_runs_do_not_touch_each_other():
    short = dict(updates=40, check_every=40, change="shift", matching=0.3)
    together, w, memory = p.train([3, 4], [1e-3, 3e-3], **short)
    alone, v, alone_memory = p.train([4], 3e-3, **short)
    assert np.array_equal(memory.state[1], alone_memory.state[0])
    assert max((w[n][1] - v[n][0]).abs().max() for n in w) < 1e-4


def test_every_arm_of_a_seed_sees_the_same_steps():
    _, _, a = p.train([7], 1e-3, updates=1)
    _, _, b = p.train([7], 1e-3, updates=1, change="shift", batch=64)
    assert np.array_equal(a.state, b.state) and np.array_equal(a.button, b.button)


def test_table_with_every_pair_is_exact():
    s, a = np.repeat(STARTS, 4), np.tile(np.arange(4), len(STARTS))
    q = solve(s, a, NEXT[s, a], (DISTANCE[NEXT[s, a]] == 0) * 1.0)
    assert np.allclose(q[STARTS], Q[STARTS])


def test_seeing_counts_only_unmet_pictures():
    memory = p.Memory(1, 1)
    memory.add(np.array([STARTS[0]]), np.array([0]), np.array([STARTS[1]]), np.array([0.0]))
    right, guess, unseen = p.seeing(Q[None], memory)
    assert unseen[0] == 598 and right[0] == 1 and np.isclose(guess[0], BEST[STARTS[2:]].mean())


def test_mirrored_pictures_count_as_met():
    memory = p.Memory(1, 1)
    memory.add(np.array([STARTS[0]]), np.array([0]), np.array([STARTS[1]]), np.array([0.0]))
    met = np.unique(np.concatenate([STARTS[:2], p.MIRROR[STARTS[:2]]]))
    right, guess, unseen = p.seeing(Q[None], memory, mirrored=True)
    rest = np.setdiff1d(STARTS, met)
    assert unseen[0] == len(rest) and right[0] == 1 and np.isclose(guess[0], BEST[rest].mean())


def test_averaging():
    a, b = two_orders(1, 0, np.random.default_rng(1))
    assert np.array_equal(a, b)
    a, b = two_orders(4, 0, np.random.default_rng(1))
    assert abs(a.mean() - 1.03) < 0.01 and abs(b.mean() - 0.515) < 0.01


if __name__ == "__main__":
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_")]
    for name, test in tests:
        test()
        print("passed", name[5:].replace("_", " "))
    print(f"{len(tests)} tests passed")
