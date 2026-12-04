import numpy as np

# The same four constructed records and SVD reconstruction as svd.py.
X = np.array([[1., 1.], [2., 0.], [4., 4.], [5., 3.]])
mean = X.mean(axis=0)
centered = X - mean
_, singular_values, directions = np.linalg.svd(centered, full_matrices=False)
reconstructed = (centered @ directions[:1].T) @ directions[:1] + mean

# Covariance route: eigenvectors of the feature covariance give the same axis.
covariance = centered.T @ centered / (len(X) - 1)
eigenvalues, eigenvectors = np.linalg.eigh(covariance)
leading = eigenvectors[:, -1:]
eigen_reconstruction = (centered @ leading) @ leading.T + mean

print(np.round(eigenvalues[::-1], 4))
print(np.allclose(eigen_reconstruction, reconstructed))
print(round(float(np.sum(singular_values[1:]**2)), 4))
