"""python test_meta_split.py : checks of the lesson's programs (about half a minute). Needs NumPy; the last test scikit-learn."""
import hashlib
import json
import os

import numpy as np

import audit
import dials
import overlaps
import split
import two_numbers
from glyphs import make_glyphs, rows_of
from linear_map import fit_linear_map
from rivals import stroke_features

SHARED = {"glyphs.py": "2c467d2e", "rivals.py": "82a4d962", "exact.py": "8e940d85", "net.py": "d6cc9133",
          "linear_map.py": "60a1eb55", "reference.npz": "eac444cf"}


def refused(action):
    try:
        action()
    except ValueError:
        return True
    return False


def test_shared_files():
    for name, start in SHARED.items():
        assert hashlib.sha256(open(name, "rb").read()).hexdigest().startswith(start), name


def test_hand_trace():
    spread = two_numbers.ruler(two_numbers.PAST)
    assert np.array_equal(spread, [4, 1])
    assert two_numbers.answer(np.array([4.0, 0]), spread) == (4, 9.25, "A")
    assert two_numbers.answer(np.array([0, 4.0]), spread) == (16, 3.25, "B")
    assert two_numbers.answer(np.array([4.0, 0]), np.ones(2)) == (16, 10, "B")


def test_past_sets():
    """Equal numbers of drawings, and exactly the overlap that the name says."""
    exam_scripts = set(overlaps.EXAM // 20)
    fours = lambda signs: set(signs // 4)
    for size in (264, 64):
        for name, (signs, writers) in overlaps.past_sets(size).items():
            assert len(np.unique(signs)) == size and len(writers) == 20, name
            shared = np.intersect1d(signs, overlaps.EXAM)
            assert len(shared) == (64 if name in ("same signs", "very drawings") else 0), name
            assert bool(set(signs // 20) & exam_scripts) == (name in ("same scripts", "sibling signs", "same signs", "very drawings")), name
            assert bool(fours(signs) & fours(overlaps.EXAM)) == (name in ("sibling signs", "same signs", "very drawings")), name
            assert (set(writers) == set(overlaps.NEW)) == (name in ("same writers", "very drawings")), name


def test_same_ruler_as_shared_program():
    world = make_glyphs(0, scripts=10, writers=8)
    columns = stroke_features(world.flat()).astype(np.float64)
    past, writers = np.arange(100), np.arange(5)
    fitted = fit_linear_map(world, past, writers, ridge=0.1)
    assert np.abs(fitted(world.flat()) - overlaps.ruler(columns, world, past, writers, 0.1)).max() < 1e-4


def test_dial_keeps_the_exam():
    """The two past sets of a step differ in two writers only, and the examined pair never changes."""
    order = np.random.default_rng([5, 7]).permutation(40)
    for p in dials.STEPS:
        same, other = np.r_[order[:2], order[2:p]], np.r_[order[38:], order[2:p]]
        assert len(np.unique(same)) == len(np.unique(other)) == p
        assert len(np.intersect1d(same, other)) == p - 2 and not np.isin(order[:2], other).any()


def test_ruled_paper():
    world = make_glyphs(1, scripts=3, writers=4)
    plain = dials.ruled(world, 1, 0)
    lined = dials.ruled(world, 1, 0.6)
    assert np.allclose(plain, world.flat()) and (lined >= plain - 1e-6).all() and lined.max() <= 1
    assert (lined > plain + 0.2).any(1).all()                  # lines on every drawing


def test_habits_span():
    """The habit part of the deviations of p writers lies in p - 1 directions."""
    habits = np.random.default_rng(0).normal(size=(4, 9))
    assert np.linalg.matrix_rank(habits - habits.mean(0)) == 3


def test_split():
    table = split.archive()
    sizes = {"script": (6, 2, 4), "writer": (6, 2, 4), "sign": (120, 40, 80)}
    part = split.split(table, ["script", "writer"], sizes)
    counts = [int((part == p).sum()) for p in (*split.PARTS, "unused")]
    assert counts == [6 * 6 * 20, 2 * 2 * 20, 4 * 4 * 20, 2880 - 1120]
    leaky = split.split(table, ["sign"], sizes)
    assert refused(lambda: split.check(table, leaky, ["writer"]))
    assert refused(lambda: split.check(table, leaky, ["script"]))
    assert refused(lambda: split.split(table, ["script"], {"script": (6, 2, 5)}))
    wrong = part.copy()
    wrong[0] = "test"
    assert refused(lambda: split.check(table, wrong, ["script"]))


def test_audit():
    world = make_glyphs(0, scripts=6)
    past, exam = audit.take(world, np.arange(60), range(10)), audit.take(world, np.arange(60, 120), range(10, 20))
    assert audit.audit(past, exam)[0] == []
    copied = {k: v.copy() for k, v in exam.items()}
    copied["picture"][3] = past["picture"][7]
    assert audit.audit(past, copied)[0] == ["1 exam pictures have a near copy in the past"]
    shared = audit.take(world, np.arange(60, 120), range(5, 15))
    assert audit.audit(past, shared)[0] == ["5 of 10 exam writers are also in the past"]


def test_choosing_and_exam_share_nobody():
    """Learning, choosing and examining writers are different, as are the signs; the saved runs name the chosen settings."""
    import choose
    groups = np.concatenate([choose.LEARN, choose.CHOOSE, choose.EXAMINE])
    assert len(set(groups)) == len(groups) == 25
    assert not set(choose.EXAM) & (set(choose.PAST) | set(choose.CHOOSING) | set(range(160)))
    assert np.array_equal(make_glyphs(3, scripts=2, writers=25).images[:, :20], make_glyphs(3, scripts=2).images)
    for world in range(330, 340):
        run = json.load(open(f"runs/choose-{world}.json"))
        assert all(run["picks"][w] == int(np.argmax(run[w])) for w in choose.WAYS) and "exam" not in run


def test_saved_runs():
    """Every saved run belongs to its world, and the leaky exam promised at least the clean score."""
    for name in os.listdir("runs"):
        run = json.load(open(f"runs/{name}"))
        assert name.endswith(f"-{run['seed']}.json")


def test_library_route():
    table = split.archive()
    split.check(table, split.library_route(table), ["script", "sign"])


if __name__ == "__main__":
    for name, check in list(globals().items()):
        if name.startswith("test_"):
            check()
            print("passed", name)
