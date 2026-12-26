"""The same three steps with scikit-learn, on garden 4 (a garden used for trying things out, not a final one):
groups by KMeans, whitening by PCA(whiten=True), and "scale down the spread inside named classes" by
LinearDiscriminantAnalysis. Printed beside the lesson's own functions. Runs only if scikit-learn is installed."""
import sys, time
sys.stdout.reconfigure(encoding="utf-8")
try:
    import sklearn
    from sklearn.cluster import KMeans
    from sklearn.decomposition import PCA
    from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
except ImportError:
    sys.exit("scikit-learn is not installed: not run here")
from crockery import *
from formula import *

t0 = time.process_time()
gd = Garden(4); ex = Exams(gd, 4, n1=600, n5=1); x = gd.x0
score3 = lambda f: " ".join(f"{score(f(X), S, Q):.3f}" for X, S, Q in ex.one)
print("scikit-learn", sklearn.__version__, "| exams: pots in the pile's patches, pots in new patches, which patch")
print("whitening, 10 directions   own:", score3(lambda X: X @ whiten(x)), "  PCA(n_components=10, whiten=True):", score3(PCA(10, whiten=True).fit(x).transform))
own = kmeans(np.random.default_rng(0), x, 6, starts=3); lib = KMeans(6, n_init=3, random_state=0).fit_predict(x)
same_patch = lambda y: np.mean([np.bincount(gd.patch[y == g]).max() / (y == g).sum() for g in np.unique(y)])
print(f"6 groups: share of a group's pieces that lie in its commonest patch   own: {same_patch(own):.3f}   KMeans: {same_patch(lib):.3f}")
lda = LinearDiscriminantAnalysis(n_components=5).fit(x, gd.pot)
print("300 named pots, 5 directions   own formula (dial 0, keep 5):", score3(lambda X: X @ scale_down(whiten(x), within(x, gd.pot), 0, 5)),
      "  LinearDiscriminantAnalysis(n_components=5):", score3(lda.transform))
print("processor seconds", round(time.process_time() - t0, 1))
