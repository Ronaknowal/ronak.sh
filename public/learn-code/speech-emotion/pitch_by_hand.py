"""Find the pitch of a short list by comparing it with its own shifted copy."""
RATE = 800                                     # numbers per second, tiny on purpose
x = [4, 1, -3, -2, 2, 1, -2, -1] * 2

print("lag   sum   pairs   mean")
means = {}
for lag in range(3, 11):
    products = [a * b for a, b in zip(x, x[lag:])]
    means[lag] = sum(products) / len(products)
    print(f"{lag:3d} {sum(products):5d} {len(products):7d} {means[lag]:6.2f}")

print("largest sum: lag", max(means, key=lambda k: means[k] * (len(x) - k)))

best = max(means.values())
lag = min(k for k, m in means.items() if m >= 0.9 * best)     # near ties: the shortest lag
print(f"lag {lag}: the sound repeats every {lag}/{RATE} s, pitch {RATE / lag:.0f} Hz")
