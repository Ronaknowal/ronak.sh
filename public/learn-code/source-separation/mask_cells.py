"""One cell of the table at a time: what a mask can and cannot repair."""
cells = {"one sound alone": (3, 0), "same direction": (3, 1), "right angle": (4, 3j), "opposite": (3, -2)}


def text(z):
    z = complex(round(z.real, 3) + 0.0, round(z.imag, 3) + 0.0)
    return f"{z.real:g}" if z.imag == 0 else f"{z.real:g}{z.imag:+g}i"


for name, (z1, z2) in cells.items():
    z = complex(z1 + z2)                                     # the mixture's cell
    a, b = abs(z1), abs(z2)
    masks = {"yes/no": float(a > b), "magnitude ratio": a / (a + b), "power ratio": a**2 / (a**2 + b**2),
             "best real": (z1 * z.conjugate()).real / abs(z)**2, "complex": z1 / z}
    print(f"{name}: wanted {text(complex(z1))}, other {text(complex(z2))}, mixture {text(z)}")
    for kind, M in masks.items():
        print(f"  {kind:16s} mask {text(complex(M)):>11}  result {text(M * z):>12}  distance {abs(M * z - z1):.3f}")
