"""An integrated persistence-image pixel versus GUDHI's grid-sampled image.
Install: python -m pip install numpy==2.3.5 gudhi==3.13.0
Run: python persistence_image_contrast.py
Both use the bar [0, 3), bandwidth h = 0.5 and weight min(lifetime, 1).
"""
import math

import numpy as np
from gudhi.representations import PersistenceImage

BAR, H = (0.0, 3.0), 0.5
Phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))


def integrated_pixel(bar, h, birth_range, life_range):
    """Weighted Gaussian mass over a pixel, in (birth, lifetime) coordinates."""
    b, life = bar[0], bar[1] - bar[0]
    weight = min(life, 1.0)
    px = Phi((birth_range[1] - b) / h) - Phi((birth_range[0] - b) / h)
    py = Phi((life_range[1] - life) / h) - Phi((life_range[0] - life) / h)
    return weight * px * py


print(f"Integrated pixel [0,1] x [2,3]: {integrated_pixel(BAR, H, (0, 1), (2, 3)):.6f}")

# GUDHI evaluates the weighted Gaussian density at grid points. A 1 x 1 grid on the
# single point (birth 0.5, lifetime 2.5) puts that point at the pixel's centre.
image = PersistenceImage(bandwidth=H, weight=lambda point: min(point[1], 1.0),
                         resolution=[1, 1], im_range=[0.5, 0.5, 2.5, 2.5])
sampled = image.fit_transform([np.array([BAR])])[0][0]
density = math.exp(-((0.5 - BAR[0]) ** 2 + (2.5 - 3.0) ** 2) / (2 * H * H)) / (2 * math.pi * H * H)
print(f"GUDHI value at the pixel centre (0.5, 2.5): {sampled:.6f}")
print(f"Gaussian density times weight at that point: {density:.6f}")
