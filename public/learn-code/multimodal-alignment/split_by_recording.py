"""The same clips and the same model, split by window and by recording."""
import numpy as np
from sklearn.model_selection import GroupShuffleSplit

from kitchen import HERE, SEEDS, line

RECORDINGS, WINDOWS = 40, 30


def make(rng, room_tied):
    group = np.repeat(np.arange(RECORDINGS), WINDOWS)
    if room_tied:  # most windows of one recording have the same answer
        usual = rng.permutation(np.arange(RECORDINGS) % 2)
        answer = np.where(rng.random(len(group)) < 0.85, usual[group], 1 - usual[group])
    else:
        answer = rng.integers(0, 2, len(group))
    room = rng.normal(0, 1, (RECORDINGS, 4))  # colours and hum of the room: no use in a new room
    rows = np.c_[answer + rng.normal(0, 1, len(group)), room[group] + rng.normal(0, 0.15, (len(group), 4))]
    return group, answer, rows


def nearest(rows, answer, train, test):
    gap = ((rows[test][:, None] - rows[train][None]) ** 2).sum(2)
    return answer[train][gap.argmin(1)]


if __name__ == "__main__":
    table, saved = {}, {}
    for seed in SEEDS:
        for case in ("room and useful reading", "useful reading only", "room not tied to the answer"):
            rng = np.random.default_rng([seed, 5])
            group, answer, rows = make(rng, case != "room not tied to the answer")
            if case == "useful reading only":
                rows = rows[:, :1]
            mixed = rng.permutation(len(answer))
            splits = {"window": (mixed[300:], mixed[:300]),
                      "recording": next(GroupShuffleSplit(1, test_size=10, random_state=seed).split(rows, answer, group))}
            for name, (train, test) in splits.items():
                if name == "recording" and set(group[train]) & set(group[test]):
                    raise RuntimeError("a recording stands on both sides")
                said = nearest(rows, answer, train, test)
                common = int(answer[train].mean() > 0.5)
                table.setdefault((case, name), []).append((said == answer[test]).mean())
                table.setdefault((case, name, "commonest"), []).append((answer[test] == common).mean())
                saved.setdefault(f"{case}, by {name}", []).append(np.packbits(np.c_[said, answer[test]].astype(bool), axis=0))
    print(f"{'share of right answers, 20 draws':34s} mean    lowest to highest")
    for case in ("room and useful reading", "useful reading only", "room not tied to the answer"):
        print(case)
        for name in ("window", "recording"):
            print(line(f"  split by {name}", table[case, name]))
            print(line("    commonest answer", table[case, name, "commonest"]))
        gap = np.array(table[case, "window"]) - np.array(table[case, "recording"])
        print(line("  gap", gap) + f"   above zero in {(gap > 0).sum()} of 20")
    np.savez_compressed(HERE / "split_answers.npz", **{k.replace(" ", "_").replace(",", ""): np.array(v) for k, v in saved.items()})
