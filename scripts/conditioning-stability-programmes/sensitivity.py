from fractions import Fraction as F


def measurement_solution(epsilon, change):
    epsilon, change = F(epsilon), F(change)
    if epsilon <= 0:
        raise ValueError("This inverse formula requires positive separation")
    second = (epsilon + change) / epsilon
    first = 2 - second
    condition = (2 + epsilon) ** 2 / epsilon
    input_relative = abs(change) / (2 + epsilon)
    error = max(abs(first - 1), abs(second - 1))
    return (first, second), error, condition * input_relative


for epsilon, change in [(F(1, 16), F(1, 256)), (F(1, 16), -F(3, 256)), (F(1, 16), 0)]:
    answer, error, bound = measurement_solution(epsilon, change)
    print(f"epsilon={epsilon}, change={change}: x={answer[0]}, {answer[1]}")
    print(f"  relative infinity error={error}; bound={bound}")
try:
    measurement_solution(0, 0)
except ValueError as error:
    print("rejected:", error)
