from scipy.stats import binomtest

votes = binomtest(15, 22).proportion_ci(method="wilson")
print(f"{votes.low:.1%} to {votes.high:.1%}")
print(f"{binomtest(1, 6).pvalue:.3f}")
