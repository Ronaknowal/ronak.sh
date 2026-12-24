"""The small calculations of the lesson. NumPy only."""
import numpy as np

r = np.random.default_rng(0)
N = 400_000


def views_agree(redraw=0., mirror=0.):
    """Correlation between two views of a yes-or-no property, by simulation. Yes is +1, no is -1."""
    truth = r.choice([-1, 1], N)
    one, two = (np.where(r.random(N) < redraw, r.choice([-1, 1], N), truth) * np.where(r.random(N) < mirror, -1, 1) for _ in range(2))
    return (one * two).mean()


print("1. What two views still share")
for q in (0, .25, .5, 1):
    print(f"   redrawn with chance {q:4}: (1 - q)^2  = {(1 - q)**2:.4f}   simulated {views_agree(redraw=q):+.4f}")
for f in (.1, .5, .9, 1):
    print(f"   mirrored with chance {f:3}: (1 - 2f)^2 = {(1 - 2 * f)**2:.4f}   simulated {views_agree(mirror=f):+.4f}")

softmax = lambda s: np.exp(s) / np.exp(s).sum()
cost = lambda target, answer: -(np.array(target) * np.log(np.maximum(answer, 1e-300))).sum() + 0.
candidates = 2 * 128 - 1
print("\n2. The same answer for every picture")
print(f"   squared difference of two equal answers: {(.7 - .7)**2:.0f}")
print(f"   find the partner among {candidates} candidates that all look alike: ln {candidates} = {np.log(candidates):.2f}")

print("\n3. A hidden leaf: 0 is left, 1 is right, equally likely")
for guess in (0, .5, 1):
    print(f"   guess {guess:3}: mean squared error {(guess**2 + (1 - guess)**2) / 2:.2f}")

print("\n4. Matching a teacher that sorts pictures into two groups")
certain = softmax(np.array([4., 0.]))
print(f"   useful:  teacher (0.9, 0.1), student the same:       cost {cost([.9, .1], [.9, .1]):.3f}")
print(f"   certain: teacher (1, 0) for every picture, matched:  cost {cost([1, 0], [1, 0]):.3f}")
print(f"   centred: teacher becomes (0.5, 0.5), and a student with scores (4, 0) answers ({certain[0]:.3f}, {certain[1]:.3f}): cost {cost([.5, .5], certain):.2f}")
print(f"   even:    teacher (0.5, 0.5), student the same:       cost {cost([.5, .5], [.5, .5]):.3f}")

print("\n5. Two pictures with the same caption in one batch")
print(f"   the best a picture can do is to share its answer between both captions: ln 2 = {np.log(2):.3f}")
