"""What does the cheap look cost, counted in tries? One thread; the shortest of three timings; 12 datasets."""
import time
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from worlds import SETTINGS, make_dataset

rng = np.random.default_rng(4700)
look = [KNeighborsClassifier(1), LogisticRegression(max_iter=300), DecisionTreeClassifier(max_depth=1), GaussianNB(), DecisionTreeClassifier()]
rows = []
for number in range(12):
    (X, y), _, _ = make_dataset("like", number)[0]
    chosen = SETTINGS[rng.choice(72, 6, False)]
    models = look + [SVC(C=10 ** c, gamma=10 ** g / X.shape[1]) for c, g in chosen]
    def seconds(model):
        times = []
        for _ in range(3):
            start = time.perf_counter(); cross_val_score(make_pipeline(StandardScaler(), model), X, y, cv=5); times.append(time.perf_counter() - start)
        return min(times)
    t = [seconds(m) for m in models]
    rows.append([sum(t[:5]), np.mean(t[5:])])
rows = np.array(rows)
for number, (a, b) in enumerate(rows): print(f"dataset {number:2d}: look {1000 * a:4.0f} ms, one try {1000 * b:4.0f} ms, ratio {a / b:.1f}")
print(f"look {1000 * np.median(rows[:, 0]):.0f} ms, one try {1000 * np.median(rows[:, 1]):.0f} ms, look in tries (median of the ratios) {np.median(rows[:, 0] / rows[:, 1]):.1f}")
