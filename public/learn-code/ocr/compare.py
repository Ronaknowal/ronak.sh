"""Recompute the comparison of the two readers, and of the word-list penalties, from the counts for each test line."""
import json
import numpy as np

data = json.load(open("readings.json"))        # data[test][kind] = {"errors": 3 readers x 400 lines, "length": 400, "skipped": 3 x 400}
guesses = data["ordinary"].pop("guesses")
rng = np.random.default_rng(1)

def rate(errors, length):
    return 100 * errors.sum() / (length.sum() * len(errors))

print(f"{'test lines':12}{'CTC':>7}{'attention':>11}   difference and 95% interval   readers one by one: CTC | attention")
for test, kinds in data.items():
    e = {k: np.array(v["errors"]) for k, v in kinds.items()}
    n = np.array(kinds["ctc"]["length"])
    draws = []
    for _ in range(4000):                      # draw test lines and readers again, the same for both kinds
        i, r = rng.integers(0, 400, 400), rng.integers(0, 3, 3)
        draws.append(rate(e["attention"][r][:, i], n[i]) - rate(e["ctc"][r][:, i], n[i]))
    low, high = np.percentile(draws, [2.5, 97.5])
    a, b = rate(e["ctc"], n), rate(e["attention"], n)
    each = [" ".join(f"{100 * x.sum() / n.sum():.1f}" for x in e[k]) for k in ("ctc", "attention")]
    print(f"{test:12}{a:6.1f}%{b:10.1f}%   {b - a:+5.1f}  ({low:+.1f} to {high:+.1f})            {each[0]} | {each[1]}")

print("\nreadings of 1,200 that leave out four or more characters in a row: CTC | attention")
for test, kinds in data.items():
    print(f"{test:12}{np.sum(kinds['ctc']['skipped']):6} | {np.sum(kinds['attention']['skipped'])}")

print("\nguesses that do not read the picture, on the ordinary lines")
n = sum(data["ordinary"]["ctc"]["length"])
for guess, errors in guesses.items():
    print(f"{guess:24}{100 * sum(errors) / n:5.1f}%")

words = json.load(open("word-list-counts.json"))    # [kind of word][outcome]: 3 readers x 6 choices x 400 lines
n = sum(words["words per line"])
print(f"\nword list on blurred lines, share of {n} words: all three readers, then one by one")
for choice, label in enumerate(words["choices"]):
    print(label.replace("list", "penalty").replace("letters", "letter model, weight"))
    for kind, outcome, name in (("words", "right", "ordinary, read right"), ("altered", "turned back", "altered, turned back"), ("altered", "right", "altered, read as they stand")):
        each = [100 * sum(reader[choice]) / n for reader in words[kind][outcome]]
        print(f"  {name:28}{sum(each) / 3:5.1f}%   " + " ".join(f"{x:5.1f}" for x in each))
