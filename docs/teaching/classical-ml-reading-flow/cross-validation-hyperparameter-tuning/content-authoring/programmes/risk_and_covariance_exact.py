"""Exact risk formulas and finite shared-shock and LOO distributions."""

from fractions import Fraction
from itertools import product
import numpy as np


def mean_predictor_risk(variance, size):
    if variance < 0 or type(size) is not int or size < 1:
        raise ValueError("Need variance >= 0 and integer size >= 1.")
    return variance * (1 - Fraction(1, size)), variance * (
        1 + Fraction(1, size)
    )


def sign_covariance(folds):
    if type(folds) is not int or not 1 <= folds <= 10:
        raise ValueError("This enumeration supports 1 to 10 folds.")
    signs = list(product([-1, 1], repeat=folds + 1))
    # Z = (S + E_k)/sqrt(2). Keep the numerator for exact products.
    numerator = [
        [row[0] + row[j + 1] for j in range(folds)] for row in signs
    ]
    covariance = [
        [
            sum(Fraction(row[j] * row[k], 2) for row in numerator)
            / len(signs)
            for k in range(folds)
        ]
        for j in range(folds)
    ]
    average_variance = sum(sum(row) for row in covariance) / folds**2
    ordinary = np.cov(np.asarray(numerator).T / np.sqrt(2), bias=True)
    return covariance, average_variance, ordinary


def fixed_zero_loo(n):
    if type(n) is not int or not 1 <= n <= 12:
        raise ValueError("This enumeration supports 1 to 12 rows.")
    accuracies = [
        Fraction(sum(value == 0 for value in labels), n)
        for labels in product([0, 1], repeat=n)
    ]
    mean = sum(accuracies) / len(accuracies)
    variance = sum((v - mean) ** 2 for v in accuracies) / len(
        accuracies
    )
    return mean, variance


def main():
    for size in [8, 12]:
        train, fresh = mean_predictor_risk(Fraction(4), size)
        print(
            f"mean predictor m={size}: training {train}, fresh {fresh},"
            f" gap {fresh - train}"
        )
    covariance, variance, ordinary = sign_covariance(4)
    print("exact covariance, a^2 = b^2 = 1/2, K = 4:")
    for row in covariance:
        print("  " + "  ".join(f"{str(v):>3}" for v in row))
    print(
        "mean variance", variance, "independence value", Fraction(1, 4)
    )
    print("numpy population covariance:")
    for row in ordinary.round(10):
        print("  " + "  ".join(f"{v:.1f}" for v in row))
    changed = Fraction(1, 5) + Fraction(4, 5) / 5
    print("a^2 = 1/5, b^2 = 4/5, K = 5: mean variance", changed)
    for size in [2, 4, 8]:
        mean, variance = fixed_zero_loo(size)
        print(
            f"always-0 LOO n={size}: mean {mean}, variance {variance}"
        )


if __name__ == "__main__":
    main()
