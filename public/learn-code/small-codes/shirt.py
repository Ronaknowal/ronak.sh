"""A shirt with four measurements and two sizes. All numbers are centimetres away from the standard pattern."""
import numpy as np

PARTS = ["sleeve", "back", "chest", "waist"]
SIZES = np.array([[2.0, 3.0, 0.0, 0.0],      # one step "tall" moves sleeve and back
                  [0.0, 0.0, 4.0, 5.0]])     # one step "wide" moves chest and waist


def fit(wiring, wanted, reported, alpha, steps):
    """Gradient steps on the code z. The loss is half the squared error of the reported parts."""
    z = np.zeros(len(wiring))                # the standard pattern
    for _ in range(steps):
        error = (z @ wiring - wanted) * reported
        z = z - alpha * wiring @ error       # a dial hears the errors of the parts it moves
    return z, z @ wiring


if __name__ == "__main__":
    tall, one_long_arm = np.array([4.0, 6, 0, 0]), np.array([4.0, 0, 0, 0])
    sleeve_only, everything = np.array([1, 0, 0, 0]), np.ones(4)
    print("a tall customer reports only the sleeve: 4 cm too short")
    print("steps   each part alone    two sizes")
    for steps in (1, 2, 5, 60):
        alone = fit(np.eye(4), tall, sleeve_only, 0.5, steps)[1]
        sized = fit(SIZES, tall, sleeve_only, 0.1, steps)[1]
        print(f"{steps:>5}   sleeve {alone[0]:.2f} back {alone[1]:.0f}   sleeve {sized[0]:.2f} back {sized[1]:.2f}")
    z, shirt = fit(SIZES, one_long_arm, everything, 0.05, 500)
    print(f"one long arm, all four parts reported: tall {z[0]:.2f}, sleeve {shirt[0]:.2f}, back {shirt[1]:.2f}")
