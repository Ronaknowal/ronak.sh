"""Train small trackers on simulated dialogues and score them on simulated and on written ones."""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
import re

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

import rules
from booking import SLOTS, follow, joint_by_turn, scores, split_errors, written_dialogues
from simulator import ASK, corpus

TESTS = {"simulated": corpus(300, 99), "written": written_dialogues()}
SEEDS = (0, 1, 2)


def features(turn, with_system):
    """Words, pairs and triples of the user turn; on request, each one again, tagged with the question asked."""
    system, user = turn
    words = ["<s>"] + re.findall(r"\d+[:.]\d+|\w+", user.lower()) + ["</s>"]
    grams = [" ".join(words[i:i + n]) for n in (1, 2, 3) for i in range(len(words) - n + 1)]
    if not with_system:
        return grams
    asked = next((slot for slot in SLOTS if system.endswith(ASK[slot])), "confirm" if "right?" in system else "open")
    return grams + [f"{asked}|{gram}" for gram in grams]


def train(seed, with_system):
    turns = [turn for dialogue in corpus(250, seed + 1) for turn in dialogue]
    reader = TfidfVectorizer(analyzer=lambda turn: features(turn, with_system), min_df=2, use_idf=False)
    X = reader.fit_transform([turn[:2] for turn in turns])
    models = {slot: LogisticRegression(C=30, max_iter=100).fit(X, [str(update.get(slot, "keep")) for *_, update in turns])
              for slot in SLOTS}

    def read(dialogues):
        """Label every turn once; return the tracker and the confidence of each filled slot."""
        pairs = [turn[:2] for dialogue in dialogues for turn in dialogue]
        found, sure = {pair: {} for pair in pairs}, {pair: {} for pair in pairs}
        Z = reader.transform(pairs)
        for slot, model in models.items():
            for pair, p in zip(pairs, model.predict_proba(Z)):
                value = str(model.classes_[p.argmax()])
                if value != "keep":
                    found[pair][slot] = int(value) if value.isdigit() else value
                    sure[pair][slot] = p.max()
        return (lambda system, user: found[system, user]), sure
    return read


def right_per_dialogue(dialogues, tracker):
    """For each dialogue: updates right, states right."""
    rows = [list(follow(dialogue, tracker)) for dialogue in dialogues]
    return np.array([[sum(u for u, _ in row), sum(not w for _, w in row)] for row in rows], float)


def report(name, test, results):
    cells = [f"{min(r[m] for r in results):.3f}-{max(r[m] for r in results):.3f}" if len(results) > 1 else f"{results[0][m]:.3f}"
             for m in ("update", "slot", "joint")]
    print(f"{name:<26}{test:<11}{cells[0]:<13}{cells[1]:<13}{cells[2]}")


if __name__ == "__main__":
    print(f"{'tracker':<26}{'test':<11}{'update':<13}{'slot':<13}joint")
    report("never fills anything", "written", [scores(TESTS["written"], lambda system, user: {})])
    for test, dialogues in TESTS.items():
        report("rules", test, [scores(dialogues, rules.track)])
    trained = {(way, seed): train(seed, way) for way in (False, True) for seed in SEEDS}
    trackers = {(way, test): [trained[way, seed](dialogues) for seed in SEEDS]
                for way in (False, True) for test, dialogues in TESTS.items()}
    for (way, test), rows in trackers.items():
        report("trained, " + ("with question" if way else "user turn only"), test, [scores(TESTS[test], t) for t, _ in rows])

    print("\nadding the system's question, 95% interval from drawing whole dialogues again")
    rng = np.random.default_rng(0)
    for test, dialogues in TESTS.items():
        gain = (np.mean([right_per_dialogue(dialogues, t) for t, _ in trackers[True, test]], 0)
                - np.mean([right_per_dialogue(dialogues, t) for t, _ in trackers[False, test]], 0))
        turns = np.array([len(d) for d in dialogues])
        draws = rng.integers(0, len(turns), (5000, len(turns)))
        for j, name in enumerate(("update", "joint")):
            low, high = np.percentile(gain[draws, j].sum(1) / turns[draws].sum(1), [2.5, 97.5])
            print(f"  {test:<11}{name:<8}{gain[:, j].sum() / turns.sum():+.3f}  [{low:+.3f}, {high:+.3f}]")

    print("\nwritten turns whose whole state is right, of 107, seed by seed")
    for way in (False, True):
        right = [int(right_per_dialogue(TESTS["written"], t)[:, 1].sum()) for t, _ in trackers[way, "written"]]
        print(f"  {'with question' if way else 'user turn only':<16}{right}")

    print("\nthe 107 written turns, by where the wrong slots come from")
    print("  rules  ", split_errors(TESTS["written"], rules.track))
    for seed, (t, _) in zip(SEEDS, trackers[True, "written"]):
        print(f"  seed {seed} ", split_errors(TESTS["written"], t))

    print("\nstates right at turn t, written dialogues (right/total)")
    for name, t in [("rules", rules.track)] + [(f"seed {s}", t) for s, (t, _) in zip(SEEDS, trackers[True, "written"])]:
        print(f"  {name:<7}" + "  ".join(f"{t_}: {a}/{b}" for t_, (a, b) in joint_by_turn(TESTS["written"], t).items()))

    print("\nconfidence of the slots it filled, written dialogues, with question")
    for seed, (_, sure) in zip(SEEDS, trackers[True, "written"]):
        rows = [(p, slot in update and str(update[slot]) == str(trackers[True, "written"][seed][0](system, user)[slot]))
                for dialogue in TESTS["written"] for system, user, update in dialogue for slot, p in sure[system, user].items()]
        print(f"  seed {seed}  {len(rows)} slots, mean confidence {np.mean([p for p, _ in rows]):.2f}, right {np.mean([r for _, r in rows]):.2f}")
