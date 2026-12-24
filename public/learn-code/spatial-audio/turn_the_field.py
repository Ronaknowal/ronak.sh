"""First-order ambisonics: store a sound field, turn it, play it from four loudspeakers.

Channel order W, Y, Z, X (called ACN) with SN3D scaling, the pair used by the ambiX file format.
Angles: 0 ahead, positive to the left; elevation positive upwards.
"""
import numpy as np


def encode(azimuth, elevation=0.0):
    a, e = np.radians(azimuth), np.radians(elevation)
    return np.array([1.0, np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])


def turn_head(field, left):
    """What the channels become when the head turns `left` degrees to the left."""
    h = np.radians(left)
    c, s = np.cos(h), np.sin(h)
    return np.array([[1, 0, 0, 0], [0, c, 0, -s], [0, 0, 1, 0], [0, s, 0, c]]) @ field


def ring_gains(azimuth, speakers, order=1):
    """Loudness factor of each loudspeaker on an even horizontal ring, basic decoding."""
    away = np.radians(azimuth - np.asarray(speakers, float))
    return (1 + 2 * sum(np.cos(n * away) for n in range(1, order + 1))) / len(speakers)


show = lambda v: "[" + "  ".join(f"{x + 0.0:.3f}" for x in np.round(v, 3) + 0.0) + "]"
field = encode(30)
print("source at 30 degrees    W Y Z X =", show(field))
print("head turned 30 left              ", show(turn_head(field, 30)))

rng = np.random.default_rng(0)
errors = []
for azimuth, elevation, turn in zip(rng.uniform(-180, 180, 1000), rng.uniform(-90, 90, 1000), rng.uniform(-180, 180, 1000)):
    errors.append(np.abs(turn_head(encode(azimuth, elevation), turn) - encode(azimuth - turn, elevation)).max())
print(f"\n1000 random directions: turning equals encoding at the new angle, largest error {max(errors):.1e}")
print(f"there and back again, largest error {np.abs(turn_head(turn_head(field, 70), -70) - field).max():.1e}")

square = [45, 135, -135, -45]
print("\nfour loudspeakers at 45, 135, -135, -45, source at 30:", show(ring_gains(30, square)))

fine = np.linspace(0, 180, 180001)
print("\norder  channels in 3D  width of the main lobe at -3 dB, horizontal")
for order in (1, 2, 3):
    lobe = (1 + 2 * sum(np.cos(n * np.radians(fine)) for n in range(1, order + 1))) / (2 * order + 1)
    print(f"{order:5d} {(order + 1) ** 2:15d} {2 * fine[np.argmax(lobe < np.sqrt(0.5))]:12.0f} degrees")
