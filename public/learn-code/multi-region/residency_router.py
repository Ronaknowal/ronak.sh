"""Choose a serving region for one request: residency first, then health, capacity, distance.

Each tenant's contract names the jurisdictions its requests may be processed
in ("any" means no restriction). The router never relaxes that rule: when no
allowed region is healthy and has room, it refuses the request with a 503 and
a reason, instead of sending it somewhere it is not allowed to go.
"""
from mr_common import JURISDICTION, REGIONS, rtt_ms

UTILISATION_LIMIT = 0.90    # a region this busy takes no new work from other regions' users

ALLOWED = {
    "EU only": {"EU"},
    "US only": {"US"},
    "Japan only": {"JP"},
    "Canada only": {"CA"},
    "any": {"EU", "US", "JP", "CA"},
}


def route(policy, site, healthy, utilisation):
    """Return (region, reason). Region is None when the request must be refused."""
    eligible = [r for r in REGIONS if JURISDICTION[r] in ALLOWED[policy]]
    if not eligible:
        return None, "503: no region in an allowed jurisdiction"
    alive = [r for r in eligible if healthy[r]]
    if not alive:
        return None, "503: every allowed region is down"
    room = [r for r in alive if utilisation[r] < UTILISATION_LIMIT or r == site]
    if not room:
        return None, "503: every allowed region is full"
    best = min(room, key=lambda r: rtt_ms(site, r))   # ties keep the REGIONS order
    return best, f"{rtt_ms(site, best)} ms backbone round trip"


REQUESTS = [
    ("EU only", "Frankfurt"), ("EU only", "Sydney"), ("US only", "Frankfurt"),
    ("Japan only", "Sydney"), ("Canada only", "Virginia"), ("any", "Sydney"), ("any", "Frankfurt"),
]
STATES = {
    "all healthy": ({r: True for r in REGIONS}, {r: 0.6 for r in REGIONS}),
    "Frankfurt down": ({**{r: True for r in REGIONS}, "Frankfurt": False}, {r: 0.6 for r in REGIONS}),
    "Frankfurt down, Amsterdam 95% busy": ({**{r: True for r in REGIONS}, "Frankfurt": False},
                                           {**{r: 0.6 for r in REGIONS}, "Amsterdam": 0.95}),
}

for name, (healthy, utilisation) in STATES.items():
    print(f"-- {name}")
    for policy, site in REQUESTS:
        region, reason = route(policy, site, healthy, utilisation)
        print(f"{policy:<12} user near {site:<10} -> {region or 'refused':<10} ({reason})")
