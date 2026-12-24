"""Score answers and captions: ten people, shared word runs, objects that are not there, and always yes."""
import math
import re
from collections import Counter

import numpy as np

import scenes as S


def vqa_accuracy(answer, people):
    """Leave each of the ten people out once; full marks from three matches among the other nine."""
    return sum(min(1, sum(a == answer for j, a in enumerate(people) if j != i) / 3) for i in range(len(people))) / len(people)


def runs(text):
    """How often each run of one to four words occurs."""
    w = re.findall(r"[a-z]+", text.lower())
    return [Counter(tuple(w[i:i + n]) for i in range(len(w) - n + 1)) for n in range(1, 5)]


class Cider:
    """CIDEr by the formula of 2015, times 10, without cutting words to their stem. Not the official program."""

    def __init__(self, reference_sets):
        self.scenes = len(reference_sets)
        self.seen = [Counter() for _ in range(4)]          # in how many scenes does a run occur?
        for refs in reference_sets:
            for n in range(4):
                self.seen[n].update(set().union(*(runs(r)[n] for r in refs)))

    def weigh(self, counts, n):
        total = sum(counts.values()) or 1
        return {g: c / total * math.log(self.scenes / max(1, self.seen[n][g])) for g, c in counts.items()}

    def score(self, caption, refs):
        out = 0
        for n in range(4):
            c = self.weigh(runs(caption)[n], n)
            for r in refs:
                q = self.weigh(runs(r)[n], n)
                size = math.sqrt(sum(v * v for v in c.values()) * sum(v * v for v in q.values()))
                out += sum(v * q.get(g, 0) for g, v in c.items()) / size if size else 0
        return 10 * out / (4 * len(refs))


def words(scene, wrong=None):
    """(color, shape) of each object; `wrong` replaces the color of the second one."""
    w = [(S.NAMES[o["color"]], S.SHAPES[o["shape"]]) for o in scene["objects"]]
    return [w[0], (wrong, w[1][1]), w[2]] if wrong else w


usual = lambda w: "a {} {}, a {} {} and a {} {}".format(*(x for p in w for x in p))
reworded = lambda w: "a {} that is {}, a {} that is {} and a {} that is {}".format(*(x for p in w for x in p[::-1]))
ordered = lambda w: usual([w[1], w[2], w[0]])

if __name__ == "__main__":
    people = ["couch"] * 5 + ["sofa"] * 3 + ["bed"] * 2
    for a in ("couch", "sofa", "bed", "chair"):
        print(f"{a:6s} given by {people.count(a)}: leave one out {vqa_accuracy(a, people):.2f}, short formula {min(people.count(a) / 3, 1):.2f}")

    test = S.splits()["test"]
    rng = np.random.default_rng(51)
    for name, third in (("no reference uses the new wording", ordered), ("one reference uses it", reworded)):
        refs = [[usual(words(s)), "there is " + usual(words(s)), third(words(s))] for s in test]
        cider, rows = Cider(refs), []
        for s, r in zip(test[:500], refs):
            absent = [c for c in S.NAMES if c not in [w[0] for w in words(s)]]
            rows.append([cider.score(usual(words(s)), r), cider.score(usual(words(s, rng.choice(absent))), r), cider.score(reworded(words(s)), r)])
        rows = np.array(rows)
        print(f"\n{name}: mean CIDEr of 500 scenes")
        print("  right, usual wording %.1f | one wrong color, usual wording %.1f | right, new wording %.1f" % tuple(rows.mean(0)))
        print(f"  the wrong color beats the right new wording in {(rows[:, 1] > rows[:, 2]).sum()} of 500")

    captions = [("a dog on a sofa", {"dog", "sofa"}), ("a dog and a ball on a sofa", {"dog", "sofa"}), ("a cat", {"cat", "chair"})]
    objects = {"dog", "sofa", "ball", "cat", "chair"}
    named = [[w for w in c.split() if w in objects] for c, _ in captions]
    extra = [[w for w in n if w not in there] for n, (_, there) in zip(named, captions)]
    print(f"\ninvented objects: {sum(map(len, extra))} of {sum(map(len, named))} named; captions with one: {sum(map(bool, extra))} of {len(captions)}")

    truth = np.array([1, 0] * 50)
    says = np.ones(100, int)
    hit = (says & truth).sum()
    print(f"always yes: right {np.mean(says == truth):.0%}, share of yes {says.mean():.0%}, F1 {2 * hit / (says.sum() + truth.sum()):.2f}")
