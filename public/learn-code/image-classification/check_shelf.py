"""Is the handle really the only difference between a mug and a tumbler? Ask models that cannot see it."""
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from shelf import KINDS, load, new_object


def bodies(kind, number, seed):
    """Everything about the body, and the glaze, but not a word about the handle."""
    rows = []
    for j in range(number):
        o = new_object(kind, np.random.default_rng([seed, KINDS.index(kind), j]))
        rows.append([o["height"], o["radius"], o["taper"], o["curve"], *o["glaze"], o["gloss"], o["band"] is not None])
    return np.array(rows)


train = np.r_[bodies("mug", 2000, 7), bodies("tumbler", 2000, 7)]
test = np.r_[bodies("mug", 2000, 8), bodies("tumbler", 2000, 8)]
y = np.repeat([0, 1], 2000)
print("told apart by body and glaze, 4,000 other objects (guessing gives 0.500)")
for name, model in [("logistic regression", make_pipeline(StandardScaler(), LogisticRegression())),
                    ("random forest", RandomForestClassifier(200, random_state=0))]:
    print(f"  {name:20} {model.fit(train, y).score(test, y):.3f}")

v = load("validation")
mugs = v["handle"][v["y"] == 0]
print(f"\nhow far the handle sticks out, {len(mugs)} validation pictures of mugs")
for low, high in [(0, 1), (1, 3), (3, 5), (5, 99)]:
    share = ((mugs >= low) & (mugs < high)).mean()
    print(f"  {'under 1 pixel' if low == 0 else 'over 5 pixels' if high == 99 else f'{low} to {high} pixels':15} {share:.2f}")
