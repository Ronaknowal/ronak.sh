"""Step 0, widening: where the best setting of tune.py lay at the end of its list, the list goes on.
Each arm's earlier best is run again on the same sheets, so that old and new values can be compared.
python tune2.py SEED -> results/tune2_SEED.json   (60 exam sheets; tuning worlds only). World 903 also pilots the mask table."""
import sys, time, json, numpy as np
import moths as M, detector as Dt, arms as A, masks
from pipeline import World
seed = int(sys.argv[1]); assert seed in (901, 902, 903), "tuning worlds only"
t0 = time.process_time(); W = World(seed, n_exam=60); rows = []; nets = {}
def rec(family, setting, past, draw, r): rows.append(dict(world=seed, family=family, setting=setting, past=past, draw=draw, ap=r["ap"], ap_every=r["ap_every"], named_found=r["named_found"], named_true=r["named_true"], found_m=r["found_m"], found10=r["found10"]))
enc = Dt.episodic_encoder(W.w, seed + 9); embed_epi = lambda G: Dt.forward(enc, A.px(G))[-1]
for past in ("clean", "overlap"):
    W.set_past(past); nets[past] = W.net; un = (("untouched", past), lambda: W.objectness(A.find_untouched(W.net, len(W.cols))))
    for draw in (0, 1, 2):
        ex, Xs, ys = W.examples(draw); XsG = np.hstack([Xs, Dt.hidden(W.net, Xs)]); pos = ys >= 0
        for decay in (0.01, 0.03, 0.1):
            for st, last in Dt.finetune_last(W.net, W.cols, W.new, Xs, ys, 1 + draw, (300, 1000, 3000), decay=decay).items():
                rec("last layer", "plain decay %g, %d steps" % (decay, st), past, draw, W.score(("L", past, draw, decay, st), lambda: W.objectness(A.find_last(last)), A.name_last(last), quick=True))
        for lr in (3e-3, 1e-2):
            for st, net in Dt.finetune_all(W.net, W.cols, W.new, Xs, ys, 1 + draw, (300, 1000), lr=lr).items():
                rec("all layers", "rate %g, %d steps" % (lr, st), past, draw, W.score(("A", past, draw, lr, st), lambda: W.objectness(A.find_all(net)), A.name_all(net), quick=True))
        for d0 in (0.125, 0.06, 0.03, 0.015): rec("nearest example", "tau 3, nothing at %g" % d0, past, draw, W.score(*un, A.name_by_comparing(A.hh, XsG[pos], ys[pos], 3, "nearest", d0), quick=True))
        for tau in (3, 10, 30): rec("episodic class mean", "tau %g, nothing at 1" % tau, past, draw, W.score(*un, A.name_by_comparing(embed_epi, XsG[pos], ys[pos], tau, "mean", 1), quick=True))
        if past == "clean":
            for turns, label in ((True, "square + turned copies"), (9, "square + 8 turned copies, wider")):
                bank = A.template_bank(ex, "square", turns); key = ("T", draw, turns); ob = lambda: W.objectness(A.find_templates(bank))
                for beta, th in (("winner", None), ("winner", 0.7), ("winner", 0.8), ("winner", 0.9), (640, None), (640, 0.7), (640, 0.8), (640, 0.9)):
                    rec("templates", "%s, beta %s, %s" % (label, beta, "no dial" if th is None else "nothing at %g" % th), "any", draw, W.score(key, ob, A.name_templates(bank, beta, th), "square", quick=True))
        W.cache = {k: v for k, v in W.cache.items() if k[0] not in ("L", "A", "T")}
    print(past, "process time", round(time.process_time() - t0, 1)); sys.stdout.flush()
out = dict(rows=rows)
if seed == 903: out["masks_pilot"] = masks.run(seed, 40, (0,), world=W.w, nets=nets)
out["process_seconds"] = time.process_time() - t0
json.dump(out, open("results/tune2_%d.json" % seed, "w"))
print("world", seed, "total process time", round(time.process_time() - t0, 1))
