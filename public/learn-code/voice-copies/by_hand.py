"""The small worked cases of the lesson."""
import numpy as np

print("Few sounds: average voice 500 Hz, this sample's sounds average 580 Hz")
for heard in (0, 2, 8, 32):
    print(f"  after {heard:2} sounds the guess is {500 + heard / (heard + 2) * 80:.0f} Hz")

print("\nTen voices: the code for 'a', the code for 'o', how many voices")
voices = [(3, 7, 6), (4, 9, 3), (4, 7, 1)]
for sample in (None, 4):
    fit = [(o, n) for a, o, n in voices if sample is None or a == sample]
    total = sum(n for _, n in fit)
    chance = {o: sum(n for p, n in fit if p == o) / total for o in (7, 9)}
    print(f"  sample's 'a':", "none  " if sample is None else f"code {sample}", " next code for 'o':", chance)

print("\nA vowel that the sample never held: average 'a' 730 Hz and 'o' 570 Hz, heard 'a' 818 Hz")
factor = 818 / 730
for name, true in (("regular voice", 627), ("voice with its own 'o'", 581)):
    print(f"  {name}: true 'o' {true}; one factor {570 * factor:.0f} misses by {abs(570 * factor - true):.0f}; left at 570 misses by {true - 570}")

print("\nCosines: the third number is the room")
sample, clean = np.array([3, 1, 2.]), np.array([3, 1, 0.])
cosine = lambda a, b: a @ b / np.linalg.norm(a) / np.linalg.norm(b)
for name, copy in (("copy A", np.array([2, 2, 2.])), ("copy B", np.array([3, .5, 0]))):
    print(f"  {name}: against the sample {cosine(copy, sample):.3f}, against a clean clip {cosine(copy, clean):.3f}")

print("\n1,000 calls, 10 of them copies; the detector finds 90% of copies and flags 5% of real calls")
found, false = .9 * 10, .05 * 990
print(f"  found {found:.0f}, false alarms {false:.1f}, copies among the flagged calls {found / (found + false):.0%}")
