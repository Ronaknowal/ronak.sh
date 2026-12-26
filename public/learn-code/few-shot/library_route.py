"""The same cards with scikit-learn. Run: python -B library_route.py"""
import warnings
import numpy as np
import sklearn
from sklearn.neighbors import KNeighborsClassifier, NearestCentroid
from cards import class_distances
from glyphs import make_glyphs, split_signs, sample_episodes

warnings.filterwarnings("ignore", message="self.within_class_std_dev_")   # pixels without ink on a whole card; harmless here
world = make_glyphs(203)
pixels = world.flat().astype(float)
cards = sample_episodes(world, np.random.default_rng(7), split_signs(world)["test"], episodes=100, way=5, shot=5, query=15)
label = np.arange(5)
same = {"mean": 0, "nearest": 0}
for support, query in zip(cards.support, cards.query):
    examples, asked = pixels[support.ravel()], pixels[query.ravel()]
    for rule, model in (("mean", NearestCentroid()), ("nearest", KNeighborsClassifier(n_neighbors=1))):
        model.fit(examples, np.repeat(label, 5))       # a new, small training set for every card
        ours = class_distances(pixels, support, query, rule).argmin(-1).ravel()
        same[rule] += int((model.predict(asked) == ours).sum())
print("scikit-learn", sklearn.__version__)
print(f"NearestCentroid:          {same['mean']} of 7500 answers equal ours")
print(f"KNeighborsClassifier(1):  {same['nearest']} of 7500 answers equal ours")
