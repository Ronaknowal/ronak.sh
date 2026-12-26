"""Step 0: scores along every setting list, on tuning worlds only (901, 902, 903). Never run on a final world.
python tune.py SEED  ->  results/tune_SEED.json  (AP over the new kinds, one name per box, and with every kind listed)"""
import sys, time, json, numpy as np
import moths as M, detector as Dt, arms as A
from pipeline import World
seed = int(sys.argv[1]); assert seed in (901, 902, 903), "tuning worlds only"
t0 = time.process_time(); W = World(seed, n_exam=120); rows = []
def rec(family, setting, past, draw, r): rows.append(dict(world=seed, family=family, setting=setting, past=past, draw=draw, ap=r["ap"], ap_every=r["ap_every"], named_found=r["named_found"], named_true=r["named_true"], found_m=r["found_m"], found10=r["found10"]))
enc = Dt.episodic_encoder(W.w, seed + 9); embed_epi = lambda G: Dt.forward(enc, A.px(G))[-1]
DRAWS = (0, 1, 2)
for past in ("clean", "overlap"):
    W.set_past(past); un = (("untouched", past), lambda: W.objectness(A.find_untouched(W.net, len(W.cols))))
    for draw in DRAWS:
        ex, Xs, ys = W.examples(draw); XsG = np.hstack([Xs, Dt.hidden(W.net, Xs)]); pos = ys >= 0
        # fine-tuning the last layer: plain with decay 0 and 0.01, cosine; steps 300, 1000, 3000
        for name, kw in (("plain decay 0", {}), ("plain decay 0.01", dict(decay=0.01)), ("cosine decay 0", dict(cosine=True))):
            snaps = Dt.finetune_last(W.net, W.cols, W.new, Xs, ys, 1 + draw, (300, 1000, 3000), **kw); cos = "cosine" in name
            for st, last in snaps.items():
                rec("last layer", "%s, %d steps" % (name, st), past, draw, W.score(("L", past, draw, name, st), lambda: W.objectness(A.find_last(last, cos)), A.name_last(last, cos), quick=True))
        # fine-tuning all layers: rate 0.001 and 0.003; steps 1000, 3000
        for lr in (1e-3, 3e-3):
            for st, net in Dt.finetune_all(W.net, W.cols, W.new, Xs, ys, 1 + draw, (1000, 3000), lr=lr).items():
                rec("all layers", "rate %g, %d steps" % (lr, st), past, draw, W.score(("A", past, draw, lr, st), lambda: W.objectness(A.find_all(net)), A.name_all(net), quick=True))
        # naming by comparing, on the untouched finder's boxes
        XtG = np.vstack([M.feats(M.crops(sh.img, sh.boxes[sh.named])) for sh in ex]); XtG = np.hstack([XtG, Dt.hidden(W.net, XtG)])
        yt = np.concatenate([sh.kinds[sh.named] for sh in ex])
        for fam, emb, rule in (("nearest example", A.hh, "nearest"), ("class mean", A.hh, "mean"), ("episodic class mean", embed_epi, "mean")):
            for tau in (1, 3, 10): rec(fam, "tau %g, no dial" % tau, past, draw, W.score(*un, A.name_by_comparing(emb, XsG[pos], ys[pos], tau, rule), quick=True))
            for d0 in (0.125, 0.25, 0.5, 1, 2): rec(fam, "tau 3, nothing at %g" % d0, past, draw, W.score(*un, A.name_by_comparing(emb, XsG[pos], ys[pos], 3, rule, d0), quick=True))
            rec(fam, "tau 3, no dial, examples cut as true boxes", past, draw, W.score(*un, A.name_by_comparing(emb, XtG, yt, 3, rule), quick=True))
        # templates: they never use the past sheets, so they are scored once per draw
        if past == "clean":
            for cut, turns in (("tight", False), ("tight", True), ("square", False), ("square", True), ("grid", False)):
                bank = A.template_bank(ex, cut, turns); key = ("T", draw, cut, turns); ob = lambda: W.objectness(A.find_templates(bank)); tc = "tight" if cut == "tight" else "square"
                form = "%s%s" % (cut, " + turned copies" if turns else "")
                for beta in (40, 160, 640, "winner"): rec("templates", "%s, beta %s, no dial" % (form, beta), "any", draw, W.score(key, ob, A.name_templates(bank, beta), tc, quick=True))
                for th in (0.3, 0.5, 0.7): rec("templates", "%s, beta 160, nothing at %g" % (form, th), "any", draw, W.score(key, ob, A.name_templates(bank, 160, th), tc, quick=True))
            W.cache = {k: v for k, v in W.cache.items() if k[0] != "T"}
        W.cache = {k: v for k, v in W.cache.items() if k[0] not in ("L", "A")}
        print(past, draw, "process time", round(time.process_time() - t0, 1)); sys.stdout.flush()
json.dump(dict(rows=rows, process_seconds=time.process_time() - t0), open("results/tune_%d.json" % seed, "w"))
print("world", seed, "total process time", round(time.process_time() - t0, 1))
