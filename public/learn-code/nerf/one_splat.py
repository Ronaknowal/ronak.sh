"""One splat and its shadow in a row of pixels; two splats and their order."""
import numpy as np
import torch

F, C = 64.0, 31.5


def shadow(centre, widths, turn=0.0):
    """Centre (X, Z) in the camera's frame. Returns the middle and the width of the bell, in pixels."""
    X, Z = centre
    c, s = np.cos(turn), np.sin(turn)
    axes = np.array([[c, -s], [s, c]])
    S = axes @ np.diag(np.square(widths)) @ axes.T        # covariance on the plan
    J = np.array([F / Z, -F * X / Z ** 2])                # slopes of u = F X/Z + C
    return F * X / Z + C, float(np.sqrt(J @ S @ J)), J, S


def projected_points(centre, S, n=400_000):
    p = np.random.default_rng(0).multivariate_normal(centre, S, n)
    p = p[p[:, 1] > 0.01]                                 # points behind the camera have no picture
    return F * p[:, 0] / p[:, 1] + C


for name, centre, widths, turn in [("long side across the view", (.5, 4.), (.5, .1), 0.),
                                   ("long side along the view", (.5, 4.), (.5, .1), np.pi / 2),
                                   ("large and close", (.4, 1.), (.3, .3), 0.)]:
    u, width, J, S = shadow(centre, widths, turn)
    place = torch.tensor(centre, dtype=torch.float64, requires_grad=True)
    (F * place[0] / place[1] + C).backward()              # the slopes again, from automatic differentiation
    assert np.allclose(J, place.grad.numpy())
    low, high = np.percentile(projected_points(centre, S), [16, 84])
    print(f"{name}: middle {u:.1f}, width {width:.2f}; formula {u - width:.1f} to {u + width:.1f}, "
          f"middle 68% of the points {low:.1f} to {high:.1f}")


def bell(u, middle, width, peak):
    return peak * np.exp(-.5 * ((u - middle) / width) ** 2)


print("\nA (near): middle 31.5, width 4, peak 0.6, grey 0.9.  B (far): middle 37.5, width 8, peak 0.8, grey 0.2")
for u in (35.5, 45.5):
    a, b = bell(u, 31.5, 4, .6), bell(u, 37.5, 8, .8)
    right = a * .9 + (1 - a) * b * .2 + (1 - a) * (1 - b) * .92
    wrong = b * .2 + (1 - b) * a * .9 + (1 - a) * (1 - b) * .92
    print(f"pixel {u}: A stops {a:.3f}, B stops {b:.3f}; near first {right:.3f}, far first {wrong:.3f}")

print("\nfog blob, peak density 2, crossed through its middle: stops",
      *[f"{1 - np.exp(-2 * w * np.sqrt(2 * np.pi)):.2f} along a width of {w};" for w in (.5, .1)])

print("\ntwo centres while the camera turns in place")
P = np.array([[.9, 2.0], [-.2, 2.1]])
for degrees in (0, 10):
    a = np.deg2rad(degrees)
    print(f"{degrees:3d} degrees: depth", (P @ np.array([np.sin(a), np.cos(a)])).round(3), " distance", np.linalg.norm(P, axis=1).round(3))
