"""Choose the window for the builds, on drawn people only, before any question about the 30 texts exists."""
from which_value import WINDOWS, draw, near, share_right

people, days = draw(77001, 2000, 1, 0.1, True)
for window in WINDOWS:
    print(window, round(share_right(people, days, lambda r, d: near(r, d, window)), 3))
