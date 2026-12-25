"""python test_decision_transformer.py   every test names the fault it would catch."""
import inspect
import numpy as np
import torch
import compare, networks
from ask_table import AskTable, best_at_poster, best_inside
from networks import DecisionTransformer, NowNetwork, act, loss_on, tensors
from street import *
from torn_pages import number_of


def test_no_look_ahead():
    torch.manual_seed(0); net = DecisionTransformer(); data = [x.clone() for x in tensors(make_notebook("poster", 4, 0))]
    before = net(*data)
    for t in range(HALF_HOURS):
        changed = [x.clone() for x in data]
        changed[2][:, t:] = (changed[2][:, t:] + 1) % 4              # own action and all later ones
        for i in (0, 1): changed[i][:, t + 1:] = changed[i][:, t + 1:] * 0
        assert torch.allclose(net(*changed)[:, : t + 1], before[:, : t + 1], atol=1e-6)
    changed = [x.clone() for x in data]; changed[2][:, 0] = (changed[2][:, 0] + 1) % 4
    assert not torch.allclose(net(*changed)[:, 1:], before[:, 1:], atol=1e-4)   # but the past is seen


def test_present_only_control():
    torch.manual_seed(0); net = compare.build("present-only transformer", 0); data = [x.clone() for x in tensors(make_notebook("poster", 4, 0))]
    before = net(*data); changed = [x.clone() for x in data]
    for i in range(4): changed[i][:, :5] = 0                         # everything before half-hour 5
    assert torch.allclose(net(*changed)[:, 5:], before[:, 5:], atol=1e-6)
    changed[0][:, 5] += 9; assert not torch.allclose(net(*changed)[:, 5], before[:, 5], atol=1e-4)


def test_return_to_go():
    assert return_to_go(np.array([[3, 0, 2]])).tolist() == [[5, 2, 2]]           # the present coin is included


def test_loop_subtracts_the_same_way():
    book = make_notebook("lucky-whole", 200, 3); g = return_to_go(book["coins"])
    assert (g[:, 1:] == g[:, :-1] - book["coins"][:, :-1]).all()


def test_without_number_the_number_does_nothing():
    for net in (NowNetwork(False), DecisionTransformer(False)):
        ask, *rest = tensors(make_notebook("steady-whole", 5, 0))
        assert torch.equal(net(ask, *rest), net(ask + 9, *rest))


def test_exact_score_against_played_evenings():
    torch.manual_seed(2); net = NowNetwork(True); torch.nn.init.zeros_(net.layers[-1].weight)
    with torch.no_grad(): net.layers[-1].bias[:] = torch.tensor([1., 0, 0, 0])
    assert act(net, [30], "steady-whole")[0][0] == 9                              # always play: Station, 9 coins
    go = NowNetwork(True)
    with torch.no_grad():                                                         # on twice, then play
        for p in go.parameters(): p.zero_()
        go.layers[0].weight[0, 1 + 3 + 3:1 + 3 + 3 + 2] = 1; go.layers[2].weight[0, 0] = 1; go.layers[4].weight[3, 0] = 2
        go.layers[4].bias[:] = torch.tensor([1., 0, 0, 0])
    exact = act(go, [30], "lucky-whole")[0][0]; assert abs(exact - 6) < 1e-6
    street, total = Street(lucky=True), 0
    for seed in range(4000):
        street.reset(seed)
        for t in range(HALF_HOURS): total += street.step(ON if t < 2 else PLAY)[1]
    assert abs(total / 4000 - 6) < 5 * 30 * np.sqrt(6 * PRIZE_CHANCE / 4000)


def test_step_and_notebook_agree():
    for name in NOTEBOOKS:
        shares, lucky, poster = NOTEBOOKS[name]; book = make_notebook(name, 50, 4)
        assert (book["place"][:, 0] == STATION).all()
        for i in range(50):
            for t in range(HALF_HOURS - 1): assert book["place"][i, t + 1] == walk(book["place"][i, t], book["action"][i, t])
    street = Street(); street.reset(0)
    ends = [street.step(PLAY)[2:4] for _ in range(HALF_HOURS)]
    assert ends == [(False, False)] * 7 + [(True, False)]


def test_drawn_notebook_follows_the_exact_law():
    book = make_notebook("lucky-whole", 20000, 5); table = AskTable("lucky-whole"); total = book["coins"].sum(1)
    for least in (12, 21, 30):
        p = table.pages_with(least); assert abs((total >= least).mean() - p) < 5 * np.sqrt(p / 20000)


def test_known_values():
    assert best_plan()[0][0].tolist() == best_plan(True)[0][0].round(9).tolist() == [21, 18, 15]
    assert best_plan(False, True)[0][0, STATION] == 21
    assert best_inside("steady-halves") == 21
    assert best_at_poster(False)[0] == 17 and best_at_poster(True)[0] == 19.5


def test_torn_page_is_refused():
    try: number_of([3, 3], False)
    except ValueError: return
    raise AssertionError


def test_learners_do_not_see_the_writer():
    for f in (networks.train, networks.tensors, networks.loss_on):
        assert "who" not in inspect.getsource(f) and "writer" not in inspect.getsource(f)


def test_one_run_repeats():
    a, b = (networks.train(compare.build("transformer", 5), make_notebook("poster", 60, 5), 5, 3e-3, 20) for _ in range(2))
    assert all(torch.equal(x, y) for x, y in zip(a.parameters(), b.parameters()))


def test_summaries():
    assert abs(compare.iqm(range(8)) - 3.5) < 1e-9 and abs(compare.iqm([0] * 9 + [100])) < 1e-9
    low, high = compare.exact(10, 10); assert abs(low - .6915) < 1e-3 and high == 1


if __name__ == "__main__":
    for name, test in list(globals().items()):
        if name.startswith("test_"): test(); print("ok", name)
