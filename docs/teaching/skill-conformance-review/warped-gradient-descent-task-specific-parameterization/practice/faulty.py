import numpy as np

def adapt(net, x, y, step=0.1, turns=5):
    """net: W moves on a task, T is shared by all tasks. Returns the weights for this task."""
    for _ in range(turns):
        miss = x @ net["W"] @ net["T"] - y
        slope_W = x.T @ miss @ net["T"].T / len(x)
        slope_T = (x @ net["W"]).T @ miss / len(x)
        for name, slope in (("W", slope_W), ("T", slope_T)):
            net[name] -= step * slope
    return net
