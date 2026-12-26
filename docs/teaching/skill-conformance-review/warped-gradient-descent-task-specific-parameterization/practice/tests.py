import numpy as np
from adapt import adapt

def example():
    rng = np.random.default_rng(0)
    net = {"W": rng.normal(size=(3, 2)), "T": rng.normal(size=(2, 2))}
    return net, rng.normal(size=(8, 3)), rng.normal(size=(8, 2))

def test_shared_layer_stays():
    net, x, y = example()
    T = net["T"].copy()
    assert (adapt(net, x, y)["T"] == T).all()

def test_next_task_begins_at_the_same_start():
    net, x, y = example()
    first = adapt(net, x, y)["W"].copy()
    adapt(net, x, -y)                          # another task in between
    assert (adapt(net, x, y)["W"] == first).all()
