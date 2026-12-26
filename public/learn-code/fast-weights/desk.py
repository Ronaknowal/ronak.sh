"""One desk by hand: write, read, crosstalk, correcting, and the same sum as attention."""
import numpy as np

np.set_printoptions(suppress=True, precision=3)
ines, wish_ines = np.array([1.0, 0.0]), np.array([2.0, 0.0, 1.0])
wish_raj = np.array([0.0, 3.0, 1.0])

print("Each singer at a microphone of their own")
raj = np.array([0.0, 1.0])
W = np.outer(wish_ines, ines) + np.outer(wish_raj, raj)
print(W)
print("Ines", W @ ines, " Raj", W @ raj, " both", W @ (ines + raj))

print("\nRaj also reaches the first microphone")
raj = np.array([0.6, 0.8])
W = np.outer(wish_ines, ines) + np.outer(wish_raj, raj)
print(W)
print("Ines", W @ ines, " Raj", W @ raj, " likeness", ines @ raj)

print("\nCorrecting")
W = np.outer(wish_ines, ines)
error = wish_raj - W @ raj
W = W + np.outer(error, raj)
print("error for Raj", error)
print(W)
print("Ines", W @ ines, " Raj", W @ raj)
for lap in range(2, 6):
    print(f"lap {lap}: squared error for Ines before her turn {((wish_ines - W @ ines) ** 2).sum():.4f}")
    for key, wish in ((ines, wish_ines), (raj, wish_raj)):
        W = W + np.outer(wish - W @ key, key)

print("\nIs a weight matrix the same thing as attention without softmax?")
rng = np.random.default_rng(0)
keys, values, query = rng.normal(size=(50, 16)), rng.normal(size=(50, 8)), rng.normal(size=16)
as_matrix = sum(np.outer(v, k) for k, v in zip(keys, values)) @ query
as_list = sum(v * (k @ query) for k, v in zip(keys, values))
print("largest difference, matrix and list:", f"{np.abs(as_matrix - as_list).max():.1e}")
shares = np.exp(keys @ query)
print("largest difference, matrix and softmax:", f"{np.abs(as_matrix - shares @ values / shares.sum()).max():.1f}")
