"""Check that a finite instance of the sensor schema is a functor."""
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


# Objects are labelled finite sets; functions are stored as tuples of indices.
SENSORS = ("s0", "s1", "s2")
DEVICES = ("d0", "d1")
SITES = ("North", "South")


def compose(after, before):
    """Tuple composite: index i goes to after[before[i]]."""
    return tuple(after[i] for i in before)


def identity(size):
    return tuple(range(size))


def audit(device_of, site_of, direct_site):
    """Return the sensors whose two routes to Site disagree."""
    if any(not 0 <= d < len(DEVICES) for d in device_of):
        raise ValueError("every sensor must reference an existing device")
    via_device = compose(site_of, device_of)
    return [SENSORS[s] for s in range(len(SENSORS)) if direct_site[s] != via_device[s]]


device_of = (0, 0, 1)      # s0 -> d0, s1 -> d0, s2 -> d1
site_of = (0, 1)           # d0 -> North, d1 -> South
direct_site = (0, 1, 1)    # s1 is stored at South, but its device is at North

print("violating sensors:", audit(device_of, site_of, direct_site))
repaired = compose(site_of, device_of)
print("repaired direct map:", tuple(SITES[i] for i in repaired))
print("violations after repair:", audit(device_of, site_of, repaired))

# The instance must also send identity arrows to identity functions.
print("deviceOf ∘ id = deviceOf:", compose(device_of, identity(3)) == device_of)
print("id ∘ deviceOf = deviceOf:", compose(identity(2), device_of) == device_of)
