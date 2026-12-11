"""Shared data and helpers for the multi-region programmes.

The lesson page runs the same models in JavaScript with the same numbers and
the same seeded generator, so a programme run and the page agree.
"""
from math import asin, cos, radians, sin, sqrt

EARTH_RADIUS_KM = 6_371.0
FIBRE_KM_PER_S = 200_000.0      # light in glass travels at about two thirds of c

# Four serving regions and one extra user site. Coordinates are the cities'
# (rounded to 0.1 degree); moving a point by 10 km moves the floor by 0.1 ms.
SITES = {
    "Frankfurt": (50.1, 8.7),
    "Amsterdam": (52.4, 4.9),
    "Virginia": (36.7, -78.4),
    "Tokyo": (35.7, 139.7),
    "Sydney": (-33.9, 151.2),
}
REGIONS = ("Frankfurt", "Amsterdam", "Virginia", "Tokyo")
JURISDICTION = {"Frankfurt": "EU", "Amsterdam": "EU", "Virginia": "US", "Tokyo": "JP"}

# Median (P50) round-trip times in ms, source -> destination, from Microsoft's
# "Azure network round-trip latency statistics" (30 days ending 30 July 2026):
# Germany West Central = Frankfurt, West Europe = Amsterdam, East US = Virginia,
# Japan East = Tokyo, Australia East = Sydney.
MEASURED_RTT_MS = {
    ("Frankfurt", "Amsterdam"): 11, ("Amsterdam", "Frankfurt"): 11,
    ("Frankfurt", "Virginia"): 94, ("Virginia", "Frankfurt"): 94,
    ("Amsterdam", "Virginia"): 85, ("Virginia", "Amsterdam"): 83,
    ("Frankfurt", "Tokyo"): 235, ("Tokyo", "Frankfurt"): 236,
    ("Amsterdam", "Tokyo"): 233, ("Tokyo", "Amsterdam"): 234,
    ("Virginia", "Tokyo"): 162, ("Tokyo", "Virginia"): 162,
    ("Sydney", "Frankfurt"): 267, ("Sydney", "Amsterdam"): 264,
    ("Sydney", "Virginia"): 202, ("Sydney", "Tokyo"): 104,
}


def great_circle_km(a, b):
    """Haversine distance between two named sites, in km."""
    (lat1, lon1), (lat2, lon2) = SITES[a], SITES[b]
    p1, p2 = radians(lat1), radians(lat2)
    dp, dl = p2 - p1, radians(lon2 - lon1)
    h = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return 2 * EARTH_RADIUS_KM * asin(sqrt(h))


def fibre_floor_ms(a, b):
    """Shortest possible round trip: there and back along the great circle in glass."""
    return 2 * great_circle_km(a, b) / FIBRE_KM_PER_S * 1000


def rtt_ms(site, region):
    """Measured backbone round trip from a user site's nearest region to a serving region."""
    return 0 if site == region else MEASURED_RTT_MS[(site, region)]


MASK = 0xFFFFFFFF


def imul(a, b):
    return (a * b) & MASK


class Mulberry32:
    """A tiny seeded generator of floats in [0, 1); identical on the page."""

    def __init__(self, seed):
        self.state = seed & MASK

    def random(self):
        self.state = (self.state + 0x6D2B79F5) & MASK
        t = self.state
        t = imul(t ^ (t >> 15), t | 1)
        t = ((t + imul(t ^ (t >> 7), t | 61)) & MASK) ^ t
        return ((t ^ (t >> 14)) & MASK) / 4294967296
