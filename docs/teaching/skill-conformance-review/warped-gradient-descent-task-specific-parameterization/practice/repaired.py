import numpy as np

def adapt(net, x, y, step=0.1, turns=5):
    """net: W moves on a task, T is shared by all tasks. Returns the weights for this task."""
    W, T = net["W"].copy(), net["T"]
    for _ in range(turns):
        miss = x @ W @ T - y
        W -= step * x.T @ miss @ T.T / len(x)
    return {"W": W, "T": T}
