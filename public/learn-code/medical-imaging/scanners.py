"""Scanner A, scanner B, and one difference at a time. Every function returns the HU a program would work with."""
import numpy as np
from drawn_chest import on_grid, scan, shares

A = np.array([2.5, 2., 2.])                              # mm between slices, rows, columns: the grid the methods know


def slices_to_a(v):
    """From 5 mm to 2.5 mm slices: straight-line interpolation between slice centres."""
    at = (np.arange(40) + .5) * 2.5 / 5 - .5
    low = np.clip(np.floor(at).astype(int), 0, 19); high = np.clip(low + 1, 0, 19); w = np.clip(at - low, 0, 1)[:, None, None]
    return (1 - w) * v[low] + w * v[high]


def pixels_to_a(v):
    w = shares(v.shape[1], 96)
    return w @ v @ w.T


# name: thickness, pixel, noise, HU error from the wrong intercept, header used for the grid
CONDITIONS = {
    'A': (2.5, 2., 25, 0, True),
    'number scale': (2.5, 2., 25, -1024, True),
    'pixels': (2.5, 1.5, 25, 0, False),
    'thickness': (5., 2., 25, 0, True),
    'noise': (2.5, 2., 40, 0, True),
    'B unread': (5., 1.5, 40, -1024, False),
    'B numbers only': (5., 1.5, 40, 0, False),
    'B read': (5., 1.5, 40, 0, True),
}


def read(patient, name):
    """HU as read (whole numbers), lung cells, nodule cells, and the true spacing of the grid returned."""
    thick, pixel, noise, wrong, header = CONDITIONS[name]
    v = np.rint(scan(patient, thick, pixel, noise)) + wrong
    if header:
        v = slices_to_a(v) if thick == 5 else v
        v = pixels_to_a(v) if pixel == 1.5 else v
        return v.astype('f4'), *on_grid(patient), A
    slices, side = v.shape[:2]
    return v.astype('f4'), *on_grid(patient, slices, side), np.array([100 / slices, 192 / side, 192 / side])
