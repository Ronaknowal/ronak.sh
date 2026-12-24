"""How many labelled digits does a linear classifier need to pass the zero-shot one?"""
import warnings

import numpy as np
from sklearn.linear_model import LogisticRegression

from clip_core import DEVICE, encode_pictures
from zero_shot import TEMPLATES, classifier, digits, enlarge

warnings.filterwarnings("ignore")
STRENGTHS = [0.0001, 0.001, 0.01, 0.1, 1, 10, 100]  # C in scikit-learn: larger means less regularisation
DRAWS = 10

if __name__ == "__main__":
    print("device:", DEVICE)
    images, y, choose, test = digits()
    clip = encode_pictures([enlarge(d) for d in images])
    features = {"CLIP vectors": clip, "raw pixels": images.reshape(len(y), 64) / 16}
    for name, X in features.items():  # one centre and one scale for all, so that C means the same for both
        features[name] = (X - X[choose].mean(0)) / X[choose].std(0).mean()
    zero_shot = ((clip @ classifier(list("0123456789"), TEMPLATES).T).argmax(1) == y)[test].mean()
    print(f"zero-shot, no labels: {zero_shot:.3f}\n")
    print("labels per class   CLIP vectors      C   raw pixels        C   CLIP minus pixels, paired by draw")
    for shots in (1, 2, 4, 8, 16, 32, 64):
        scores, best = {}, {}
        for name, X in features.items():
            rng = np.random.default_rng(shots)
            tuning, final = np.zeros((DRAWS, len(STRENGTHS))), np.zeros((DRAWS, len(STRENGTHS)))
            for d in range(DRAWS):
                train = np.concatenate([rng.choice(choose[y[choose] == c], shots, replace=False) for c in range(10)])
                rest = np.setdiff1d(choose, train)
                for j, C in enumerate(STRENGTHS):
                    fitted = LogisticRegression(C=C, max_iter=1000).fit(X[train], y[train])
                    tuning[d, j], final[d, j] = fitted.score(X[rest], y[rest]), fitted.score(X[test], y[test])
            j = tuning.mean(0).argmax()  # C is chosen on rows that are neither trained on nor tested
            scores[name], best[name] = final[:, j], STRENGTHS[j]
        a, b = scores["CLIP vectors"], scores["raw pixels"]
        print(f"{shots:10}         {a.mean():.3f} ± {a.std(ddof=1):.3f} {best['CLIP vectors']:6}   {b.mean():.3f} ± {b.std(ddof=1):.3f} {best['raw pixels']:6}"
              f"   {(a - b).mean():+.3f} ± {(a - b).std(ddof=1):.3f}, higher in {(a > b).sum()} of {DRAWS}", flush=True)
    print("\n± is the standard deviation over ten draws of the labelled digits. The test rows stay the same.")
