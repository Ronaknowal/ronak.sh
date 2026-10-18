from fractions import Fraction as F


def diagnostics(matrix, rhs, approximate):
    if (
        not matrix
        or any(len(row) != len(approximate) for row in matrix)
        or len(rhs) != len(matrix)
    ):
        raise ValueError("Use a nonempty compatible matrix, RHS and vector")
    a = [[F(value) for value in row] for row in matrix]
    b, x = list(map(F, rhs)), list(map(F, approximate))
    residual = [bi - sum(aij * xj for aij, xj in zip(row, x)) for row, bi in zip(a, b)]
    a_norm = max(sum(abs(value) for value in row) for row in a)
    b_norm, x_norm = max(map(abs, b)), max(map(abs, x))
    denominator = a_norm * x_norm + b_norm
    normwise = max(map(abs, residual)) / denominator if denominator else F(0)
    components = []
    for row, bi, ri in zip(a, b, residual):
        di = sum(abs(aij) * abs(xj) for aij, xj in zip(row, x)) + abs(bi)
        if not di and ri:
            raise ValueError(
                "No finite componentwise perturbation explains this residual"
            )
        components.append(abs(ri) / di if di else F(0))
    return residual, normwise, max(components)


small = F(1, 10**6)
for row_scale in [small, F(1)]:
    a = [[1, 0], [0, row_scale]]
    b, x = [1, row_scale], [1, 0]
    residual, eta, component = diagnostics(a, b, x)
    changed_a21 = eta
    changed_b2 = row_scale - eta
    assert changed_a21 * x[0] + row_scale * x[1] == changed_b2
    print(f"second row scale={row_scale}: r={residual[0]}, {residual[1]}")
    print(f"  normwise eta={eta}; componentwise eta={component}; forward error=1")
    print(f"  witness A21={changed_a21}, b2={changed_b2}")
print(
    "Both exact problems have solution (1,1). Scaling the equations also scales uncertainty."
)
