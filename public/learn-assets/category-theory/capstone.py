"""Audit a data migration: check its squares, then the map it induces on compatible pairs."""


def failing_square(old_lookup, new_lookup, rename, site_change):
    """Records x where 'migrate the old site' and 'look up the new record' disagree."""
    return {x: (site_change[old_lookup[x]], new_lookup[rename[x]])
            for x in old_lookup if site_change[old_lookup[x]] != new_lookup[rename[x]]}


old_sensor = {"s0": "North", "s1": "South"}
old_tech = {"t0": "North", "t1": "South"}
sensor_rename = {"s0": "S0", "s1": "S1"}
tech_rename = {"t0": "T0", "t1": "T1"}
site_change = {"North": "Region", "South": "Region"}
new_sensor = {"S0": "Region", "S1": "Wrong"}
new_tech = {"T0": "Region", "T1": "Region"}

print("failing sensor square:", failing_square(old_sensor, new_sensor, sensor_rename, site_change))
new_sensor["S1"] = "Region"
assert not failing_square(old_sensor, new_sensor, sensor_rename, site_change)
assert not failing_square(old_tech, new_tech, tech_rename, site_change)
print("after repair both squares commute")

old_pairs = {(s, t) for s in old_sensor for t in old_tech if old_sensor[s] == old_tech[t]}
new_pairs = {(s, t) for s in new_sensor for t in new_tech if new_sensor[s] == new_tech[t]}
induced = {(sensor_rename[s], tech_rename[t]) for s, t in old_pairs}
assert induced <= new_pairs
print("old compatible pairs:", sorted(old_pairs))
print("their images:", sorted(induced))
print("new pairs no old pair reaches:", sorted(new_pairs - induced))
