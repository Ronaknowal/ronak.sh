"""Two readers that learned nothing, on five charts of growing difficulty. Run: python -B two_readers.py

raw pixels against centred pixels; 5 ways, 1 shot; the mean over every possible episode of 80 signs.
Needs NumPy. Nothing is trained here, so the numbers are not those of the figures in the lesson.
"""
import numpy as np

from charts import same_signs
from exact import exact_one_shot
from rivals import centre

FACTORS = (0.25, 0.5, 1, 1.5, 2.5)
SIGNS, WRITERS = np.arange(80), 20


def scores(world):
    pictures = world.flat()
    return [exact_one_shot(read(pictures), SIGNS, WRITERS, [5])[0][0] for read in (lambda p: p, centre)]


if __name__ == "__main__":
    print("difficulty   raw     centred   gap (points)   mistakes of raw per mistake of centred")
    for factor, world in zip(FACTORS, same_signs(1, FACTORS, scripts=4)):
        raw, centred = scores(world)
        print(f"{factor:8.2f}    {raw:.4f}   {centred:.4f}   {100 * (centred - raw):6.2f}         {(1 - raw) / (1 - centred):.1f}")
