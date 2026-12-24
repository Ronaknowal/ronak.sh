"""One output step of a pointer model, and the overlap penalty. All input numbers are set by hand."""
source = "a smaller boat the skerrawick will carry passengers but no cars".split()
attention = dict(zip(source, [0.02, 0.05, 0.12, 0.05, 0.68, 0.03, 0.02, 0.01, 0.01, 0.00, 0.01]))
vocabulary = {"the": 0.40, "called": 0.25, "boat": 0.15, "will": 0.10, "a": 0.06, "ferry": 0.04}
p_gen = 0.3

final = {w: p_gen * vocabulary.get(w, 0) + (1 - p_gen) * attention.get(w, 0) for w in {**vocabulary, **attention}}
for word, p in sorted(final.items(), key=lambda item: -item[1])[:5]:
    print(f"{word:11s} 0.3 x {vocabulary.get(word, 0):.2f} + 0.7 x {attention.get(word, 0):.2f} = {p:.3f}")
print(f"sum of all  {sum(final.values()):.3f}")

tally = attention  # coverage after one step: what has been read so far
again = dict.fromkeys(source, 0.0) | {"skerrawick": 0.60, "will": 0.30, "carry": 0.10}
moved = dict.fromkeys(source, 0.0) | {"skerrawick": 0.05, "will": 0.75, "carry": 0.20}
for name, step in (("reads the name again", again), ("moves on", moved)):
    print(f"{name:21s} overlap penalty {sum(min(step[w], tally[w]) for w in source):.2f}")
