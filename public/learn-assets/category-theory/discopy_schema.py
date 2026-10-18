"""The schema and the interchange law with DisCoPy 1.2.2 (pip install discopy==1.2.2; Python >= 3.10)."""
from discopy.symmetric import Ty, Box, Functor, Id
from discopy.python import Category

# Objects are types; arrows are boxes.  ">>" is diagrammatic order: first, then.
Sensor, Device, Site = Ty("Sensor"), Ty("Device"), Ty("Site")
device_of = Box("deviceOf", Sensor, Device)
site_of = Box("siteOf", Device, Site)
route = device_of >> site_of
print("route:", route, "| dom:", route.dom, "| cod:", route.cod)

# A functor into Python functions is a database instance of the schema.
devices = {"s0": "d0", "s1": "d0", "s2": "d1"}
sites = {"d0": "North", "d1": "South"}
instance = Functor(ob={Sensor: str, Device: str, Site: str},
                   ar={device_of: devices.__getitem__, site_of: sites.__getitem__},
                   cod=Category())
print("instance(route)('s2'):", instance(route)("s2"))
print("instance(identity)('s1'):", instance(Id(Sensor))("s1"))

# The interchange law: two layouts of the same parallel work.
A, B, C, X, Y, Z = map(Ty, "ABCXYZ")
f, h, g, k = Box("f", A, B), Box("h", B, C), Box("g", X, Y), Box("k", Y, Z)
layers = (f @ g) >> (h @ k)
lanes = (f >> h) @ (g >> k)
print("same diagram object:", layers == lanes)
print("equal after normal_form():", layers.normal_form() == lanes.normal_form())
