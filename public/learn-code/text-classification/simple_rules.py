"""What do rules find that never look at meaning? Run before trusting any score on these sentences."""
from collections import Counter

from sentences import groups
from spans import count, score, without_type

rows = [(name, tokens, gold) for name, part in groups.items() for tokens, gold in part]


def capital_runs(tokens):
    spans, start = [], None
    for t, word in enumerate([*tokens, ""]):
        if word[:1].isupper() and start is None:
            start = t
        elif not word[:1].isupper() and start is not None:
            spans.append((start, t, "PER"))
            start = None
    return spans


def guess_type(clue):
    """Share of entity types guessed from one clue, counting the other sentences. Borders are given."""
    right = total = 0
    for i, (_, tokens, gold) in enumerate(rows):
        seen = {}
        for j, (_, other, spans) in enumerate(rows):
            if i != j:
                for span in spans:
                    seen.setdefault(clue(other, span), Counter())[span[2]] += 1
        for span in gold:
            total += 1
            options = seen.get(clue(tokens, span))
            right += bool(options) and options.most_common(1)[0][0] == span[2]
    return right, total


if __name__ == "__main__":
    print("group             sentences  entities  start with one  none")
    for name, part in groups.items():
        print(f"{name:17s}{len(part):9d}{sum(len(g) for _, g in part):10d}{sum(any(s[0] == 0 for s in g) for _, g in part):15d}{sum(not g for _, g in part):7d}")
    print(dict(Counter(s[2] for _, _, g in rows for s in g)))
    rules = {"first token is a person": lambda t: [(0, 1, "PER")], "capital runs, all people": capital_runs}
    for name, rule in rules.items():
        exact = score([(g, rule(t)) for _, t, g in rows])["counts"]
        border = score([(without_type(g), without_type(rule(t))) for _, t, g in rows])["counts"]
        print(f"{name}: exact {exact}, border only {border}   (TP, FP, FN)")
    clues = {"word before": lambda t, s: t[s[0] - 1].lower() if s[0] else "", "number of tokens": lambda t, s: s[1] - s[0],
             "last word": lambda t, s: t[s[1] - 1].lower()}
    for name, clue in clues.items():
        print("type guessed from the {}: {} of {}".format(name, *guess_type(clue)))
    before_in = Counter(s[2] for _, t, g in rows for s in g if s[0] and t[s[0] - 1].lower() == "in")
    print("types after the word 'in':", dict(before_in))
