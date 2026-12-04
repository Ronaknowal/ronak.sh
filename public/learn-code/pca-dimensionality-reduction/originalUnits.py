import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

# The same training/validation split and training-only fit as budget.py.
wine = load_wine()
train, validation = train_test_split(
    np.arange(len(wine.data)), test_size=0.25,
    random_state=42, stratify=wine.target
)
scaler = StandardScaler().fit(wine.data[train])
A = scaler.transform(wine.data[train])
B = scaler.transform(wine.data[validation])
pca = PCA(svd_solver="full").fit(A)

# Decode the validation rows with eight kept directions, then undo the scaling.
k = 8
directions = pca.components_[:k]
scores = (B - pca.mean_) @ directions.T
reconstruction = scores @ directions + pca.mean_
original_units = scaler.inverse_transform(reconstruction)

print(original_units.shape)
