"""The numbers of the lesson that need no training."""
import numpy as np

f = lambda v: "(" + ", ".join(f"{x:g}" for x in np.round(v, 4) + 0.0) + ")"

print("1. Adding misses a product")
s, x = np.array([0, 0, 1, 1.]), np.array([0, 1, 0, 1.])
columns = np.stack([s, x, np.ones(4)], 1)
fit = np.linalg.lstsq(columns, s * x, rcond=None)[0]
print("   best rule a s + b x + c:", f(fit), " answers", f(columns @ fit), " wanted", f(s * x))
print(f"   mean square miss {((columns @ fit - s * x) ** 2).mean():.4f}   without the paper {((s * x - x / 2) ** 2).mean():.4f}")

print("2. Bends come close: product from two squares, each square made of k straight pieces")
grid = np.linspace(-1, 1, 1921)
S, X = np.meshgrid(grid, grid)
for k in (2, 4, 8, 10, 16):
    corners = np.linspace(-2, 2, k + 1)
    square = lambda v: np.interp(v, corners, corners ** 2)
    print(f"   k = {k:2d}: largest miss {abs((square(S + X) - square(S - X)) / 4 - S * X).max():.4f}   1/k^2 = {1/k**2:.4f}")

print("3. Far outside, a bent net with the paper joined gives every paper the same slope")
g = np.random.default_rng(0)
W, b, v = g.normal(size=(2, 20)), g.normal(size=20), g.normal(size=20)
net = lambda s, x: np.maximum(0, s * W[0] + x * W[1] + b) @ v
for x in (1, 100, 10000):
    print(f"   between {x} and {x + 1}: " + "  ".join(f"paper {s:2d}: {net(s, x + 1) - net(s, x):.3f}" for s in (-1, 0, 1)))

print("4. A scale on a hidden unit can mix the inks")
inward, outward = np.array([[1, 0], [0, 1], [0, 1.]]), np.array([[1, 0, 1], [0, 1, 0.]])
for scale in (0, -0.5):
    print(f"   scale {scale:g} on the third unit: table", (outward @ np.diag([1, 1, scale]) @ inward + 0.0).tolist())

print("5. Two steps through a written weight, step size .1")
a, b = 0.0, 1.0
for s, x, wish in ((1, 2, 3), (-1, 2, 1)):
    w = a * s + b
    slope = (w * x - wish) * x
    a, b = a - 0.1 * slope * s, b - 0.1 * slope
    print(f"   paper {s:2d}: written w = {w:g}, ink {w*x:g}, wish {wish}, slope for w {slope:g}, for a {slope*s:g}, for b {slope:g} -> a = {a:g}, b = {b:g}")

print("6. Counting for a net 1-40-40-1, writer 16-32-32-outputs")
main, hidden = 40 + 1600 + 40 + 81, 16 * 32 + 32 + 32 * 32 + 32
rank1 = (1 + 40) + (40 + 40) + (40 + 1) + 81
chunk_hidden = (16 + 8) * 32 + 32 + 32 * 32 + 32
print("   the net itself", main, " hidden part of the writer", hidden)
for name, out, extra, inner in (("everything", main, 0, hidden), ("two thin tables", rank1, main, hidden), ("scales and shifts", 160, main, hidden), ("chunks of 60", 60, 30 * 8, chunk_hidden)):
    print(f"   {name:18s} outputs {out:5d}   last layer {out * 33:6d}   all trained weights {inner + out * 33 + extra:6d}")

print("7. Weights written from slopes (MetaNet's idea with one number)")
slow, z0, z1, x, wish = 1.0, 0.0, -0.2, 2.0, 3.0
slope = (max(0, slow * x) - wish) * x
fast = z0 + z1 * slope
print(f"   slope {slope:g}, written fast weight {fast:g}; next colour x = 1: slow path {slow*1:g} + fast path {fast*1:g} = {slow + fast:g}")
