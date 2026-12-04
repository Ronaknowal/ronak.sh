"""Practice C numbers: a refit hidden in GaussianProcessRegressor.fit (run with python -B; scikit-learn 1.7.2)."""
import numpy as np
import sklearn
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, ConstantKernel as C

x = np.array([0.0, 1.0, 2.0, 3.0, 4.0])
y = np.array([0.0, 0.5, 1.0, 1.5, 2.0])
x6, y6 = np.append(x, 2.0), np.append(y, -0.8)
kernel = C(1.0, (1e-2, 1e2)) * RBF(1.0, (0.05, 20.0))
target = np.array([[6.0]])
first = GaussianProcessRegressor(kernel=kernel, alpha=0.04).fit(x[:, None], y)
second = GaussianProcessRegressor(kernel=kernel, alpha=0.04).fit(x6[:, None], y6)
fixed = GaussianProcessRegressor(kernel=first.kernel_, alpha=0.04, optimizer=None).fit(x6[:, None], y6)
print("sklearn", sklearn.__version__)
for name, model in (("first", first), ("second", second), ("fixed", fixed)):
    print(name, model.kernel_, round(float(model.predict(target, return_std=True)[1][0] ** 2), 4))
