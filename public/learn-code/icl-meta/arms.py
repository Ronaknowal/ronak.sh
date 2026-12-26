import json, sys
KIND = {"A": dict(C=1024), "B": {}, "C": dict(C=16384), "D": dict(p=0.), "E": dict(p=.2), "F": dict(c=.2), "G": dict(c=.875), "H": dict(a=1.)}
BASE = dict(p=.5, C=4096, c=0., a=0.)
def arm(k, seed, lr): return BASE | KIND[k] | dict(arm=k, seed=seed, lr=lr)
if __name__ == "__main__":
    lrs = [float(v) for v in sys.argv[2:]] or [.0003, .001, .003, .01]
    json.dump([arm(k, 21, lr) for k in KIND for lr in lrs], open(sys.argv[1], "w"))
