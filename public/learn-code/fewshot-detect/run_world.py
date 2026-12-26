"""One world of the finals: both pasts, the draws of the five examples, every arm, every score.
python run_world.py SEED [--draws 0 1] [--clean-draws 2 3 ...] [--extras] [--weak]  ->  results/world_SEED.json
Settings come from settings.json (chosen in step 0 on the tuning worlds 901 to 903)."""
import sys, time, json, argparse, numpy as np
import moths as M, detector as Dt, arms as A, score as S, masks
from pipeline import World
ap = argparse.ArgumentParser(); ap.add_argument("seed", type=int); ap.add_argument("--draws", type=int, nargs="*", default=[0, 1])
ap.add_argument("--clean-draws", type=int, nargs="*", default=[]); ap.add_argument("--extras", action="store_true"); ap.add_argument("--weak", action="store_true")
ap.add_argument("--masks", action="store_true"); ap.add_argument("--ceiling", action="store_true"); ap.add_argument("--exam", type=int, default=200); ap.add_argument("--tag", default="")
a = ap.parse_args(); seed = a.seed; ST = json.load(open("settings.json")); t0 = time.process_time()
if a.weak:        # the weaker detector of an earlier form of this world (see data-provenance.md)
    Dt.BG_LEVEL = 0.3; Dt.BG_NEAR = False; M.INSIDE = None
W = World(seed, n_past=240 if a.weak else 500, n_exam=a.exam); rows = []; lab = {}; extra = {}; nets = {}
def put(past, draw, arm, finder, namer, r, **more): rows.append(dict(world=seed, past=past, draw=draw, arm=arm, finder=finder, namer=namer, **r, **more))
enc = Dt.episodic_encoder(W.w, seed + 9, ST["episodic"]["episodes"]); embed_epi = lambda G: Dt.forward(enc, A.px(G))[-1]
blank = Dt.init_net(np.random.default_rng(seed + 5), 102, (128, 64), 13); embed_blank = lambda G: Dt.hidden(blank, A.px(G))      # a network that was never trained
rng_f = np.random.default_rng(seed + 3); random_ob = rng_f.random(W.blob.shape)
kinds_all = np.concatenate([sh.kinds for sh in W.w["exam"]]); is_new = np.isin(kinds_all, W.new)
for past in ("clean", "overlap"):
    W.set_past(past, 2500 if a.weak else 3000); nets[past] = W.net; un_ob = W.objectness(A.find_untouched(W.net, len(W.cols)))
    ob_true = 1 - Dt.softmax(W.HT @ W.net[-1][0] + W.net[-1][1])[:, len(W.cols)]             # the untouched finder on true boxes
    extra["objectness on true boxes, " + past] = dict(new=float(ob_true[is_new].mean()), old=float(ob_true[~is_new].mean()), new_median=float(np.median(ob_true[is_new])),
                                                     new_values=[round(float(v), 4) for v in ob_true[is_new]], old_values=[round(float(v), 4) for v in ob_true[~is_new][:300]])
    for draw in (a.draws + (a.clean_draws if past == "clean" else [])):
        full = draw in a.draws; first = draw == a.draws[0]
        ex, Xs, ys = W.examples(draw); XsG = np.hstack([Xs, Dt.hidden(W.net, Xs)]); pos = ys >= 0; sl = ST["last"]; sa = ST["all"]; st = ST["templates"]
        lasts = Dt.finetune_last(W.net, W.cols, W.new, Xs, ys, 1 + draw, tuple(sorted({sl["steps"], sa["steps"]})), decay=sl["decay"], cosine=sl["cosine"])
        alls = Dt.finetune_all(W.net, W.cols, W.new, Xs, ys, 1 + draw, tuple(sorted({sl["steps"], sa["steps"]})), lr=sa["lr"])
        last, alln = lasts[sl["steps"]], alls[sa["steps"]]
        bank = A.template_bank(ex, st["cut"], st["turns"]); tcut = "tight" if st["cut"] == "tight" else "square"
        F = {"untouched": (("untouched", past), un_ob), "last": (("last", past, draw), lambda: W.objectness(A.find_last(last, sl["cosine"]))),
             "all": (("all", past, draw), lambda: W.objectness(A.find_all(alln))), "templates": (("tpl", draw), lambda: W.objectness(A.find_templates(bank))),
             "dark blob": (("blob",), W.blob), "random": (("random",), random_ob)}
        cmp_ = lambda emb, key, rule="nearest", X=XsG[pos], y=ys[pos], dial=True: A.name_by_comparing(emb, X, y, ST[key]["tau"], rule, ST[key]["nothing"] if dial else None)
        N = {"last": (A.name_last(last, sl["cosine"]), "tight"), "all": (A.name_all(alln), "tight"), "templates": (A.name_templates(bank, st["beta"], st["nothing"]), tcut),
             "nearest": (cmp_(A.hh, "nearest"), "tight"), "episodic mean": (cmp_(embed_epi, "episodic", "mean"), "tight")}
        def run(arm, f, n, **more): put(past, draw, arm, f, n, W.score(F[f][0], F[f][1], N[n][0], N[n][1]), **more)
        run("last layer", "last", "last", steps=sl["steps"]); run("all layers", "all", "all", steps=sa["steps"]); run("templates", "templates", "templates")
        run("find, then nearest example", "untouched", "nearest"); run("find, then episodic mean", "untouched", "episodic mean"); run("dark blob, then nearest example", "dark blob", "nearest")
        if full and first and not a.weak:
            # last layer against all layers at equal steps
            if sl["steps"] != sa["steps"]:
                l2, a2 = lasts[sa["steps"]], alls[sl["steps"]]
                put(past, draw, "last layer, at the steps of all layers", "last", "last", W.score(("last2", past, draw), lambda: W.objectness(A.find_last(l2, sl["cosine"])), A.name_last(l2, sl["cosine"])), steps=sa["steps"])
                put(past, draw, "all layers, at the steps of the last layer", "all", "all", W.score(("all2", past, draw), lambda: W.objectness(A.find_all(a2)), A.name_all(a2)), steps=sl["steps"])
            # the grid: every finder with every namer
            for f in ("untouched", "last", "templates", "dark blob"):
                for n in ("last", "nearest", "episodic mean", "templates"): run("grid", f, n)
            # controls and first forms
            N["class mean"] = (cmp_(A.hh, "mean", "mean"), "tight"); run("find, then class mean", "untouched", "class mean")
            N["nearest, no dial"] = (cmp_(A.hh, "nearest", dial=False), "tight"); run("find, then nearest example, no dial", "untouched", "nearest, no dial")
            N["untrained"] = (cmp_(embed_blank, "nearest"), "tight"); run("find, then nearest example in an untrained network", "untouched", "untrained")
            N["random"] = (A.name_random(seed), "tight"); run("find, then random names", "untouched", "random"); run("random boxes, then nearest example", "random", "nearest")
            Xt = np.vstack([M.feats(M.crops(sh.img, sh.boxes[sh.named])) for sh in ex]); XtG = np.hstack([Xt, Dt.hidden(W.net, Xt)]); yt = np.concatenate([sh.kinds[sh.named] for sh in ex])
            N["nearest, true cut"] = (cmp_(A.hh, "nearest", X=XtG, y=yt), "tight"); run("find, then nearest example, examples cut as true boxes", "untouched", "nearest, true cut")
            if past == "clean":       # templates do not use the past
                for name, cut, turns, beta, dial in (("templates, first form (tight, beta 40, no dial)", "tight", False, 40, None), ("templates cut as grid windows", "grid", False, st["beta"], st["nothing"])):
                    b2 = A.template_bank(ex, cut, turns); F[name] = ((name, draw), lambda b2=b2: W.objectness(A.find_templates(b2))); N[name] = (A.name_templates(b2, beta, dial), "tight" if cut == "tight" else "square"); run(name, name, name)
            if a.extras:
                # three times the length
                a3 = Dt.finetune_all(W.net, W.cols, W.new, Xs, ys, 1 + draw, (3 * sa["steps"],), lr=sa["lr"])[3 * sa["steps"]]
                put(past, draw, "all layers, three times the steps", "all", "all", W.score(("all3", past, draw), lambda: W.objectness(A.find_all(a3)), A.name_all(a3)), steps=3 * sa["steps"])
                if "enc3" not in extra: extra["enc3"] = Dt.episodic_encoder(W.w, seed + 9, 3 * ST["episodic"]["episodes"])
                N["episodic mean, 3x"] = (cmp_(lambda G: Dt.forward(extra["enc3"], A.px(G))[-1], "episodic", "mean"), "tight"); run("find, then episodic mean, three times the episodes", "untouched", "episodic mean, 3x")
                l3 = Dt.finetune_last(W.net, W.cols, W.new, Xs, ys, 1 + draw, (3 * sl["steps"],), decay=sl["decay"], cosine=sl["cosine"])[3 * sl["steps"]]
                put(past, draw, "last layer, three times the steps", "last", "last", W.score(("last3", past, draw), lambda: W.objectness(A.find_last(l3, sl["cosine"])), A.name_last(l3, sl["cosine"])), steps=3 * sl["steps"])
            if a.tag == "lab" and past == "clean":      # pictures for the page: the five examples of each new kind, and one past sheet with its twin
                r3 = lambda A_: [[round(float(v), 3) for v in row] for row in A_]
                extra["examples"] = {str(c): [r3(M.crops(sh.img, M.square(sh.boxes[j]))[0].reshape(M.OUT, M.OUT)) for sh in ex for j in np.nonzero(sh.named & (sh.kinds == c))[0]] for c in W.new}
                i = next(i for i, sh in enumerate(W.w["past"]["overlap"]) if (~sh.named).any() and sh.named.sum() >= 2)
                po, pc = W.w["past"]["overlap"][i], W.w["past"]["clean"][i]
                extra["past_pair"] = dict(overlap=r3(po.img), clean=r3(pc.img), boxes=po.boxes.astype(int).tolist(), kinds=po.kinds.tolist(), named=[bool(v) for v in po.named])
            if a.tag == "lab":      # what Lab 1 shows: the boxes on 12 exam sheets
                for f in ("untouched", "last", "templates", "dark blob"):
                    bx, G, _ = W.boxes(*F[f])
                    for n in ("last", "nearest", "episodic mean", "templates"):
                        P = N[n][0](G); top = P.argmax(1); sc = P[np.arange(len(top)), top] * bx.ob
                        lab["%s|%s|%s" % (past, f, n)] = [[dict(box=[int(v) for v in M.WIN[bx.win[k]]], name=int(top[k]), score=round(float(sc[k]), 4), best=round(float(bx.best[k]), 3), on=int(bx.on[k])) for k in range(bx.start[s], bx.start[s + 1])] for s in range(12)]
        W.cache = {k: v for k, v in W.cache.items() if k[0] in ("blob", "random", "untouched", "tpl")}
        print(past, "draw", draw, "| process time", round(time.process_time() - t0, 1)); sys.stdout.flush()
    if a.ceiling and past == "overlap":     # ceiling: the same network, trained with every moth of every kind named on the past sheets
        cnet, _ = Dt.base_detector(W.w, "overlap", seed + 7, 2500 if a.weak else 3000, all_kinds=True); Wc, bc = cnet[-1]
        W.HE = Dt.hidden(cnet, W.FE.reshape(-1, 102)).reshape(W.FE.shape[0], W.FE.shape[1], -1); W.GT = np.hstack([W.FT, Dt.hidden(cnet, W.FT)])
        def name_c(G):
            P = Dt.softmax(A.hh(G) @ Wc + bc); return P[:, :M.NC] / (1 - P[:, M.NC:] + 1e-9)
        put("overlap", -1, "ceiling: many named examples of every kind", "ceiling", "ceiling", W.score(("ceiling",), lambda: W.objectness(lambda F, H: 1 - Dt.softmax(H @ Wc + bc)[:, M.NC]), name_c))
extra.pop("enc3", None)
out = dict(world=seed, new=W.new, old=W.old, rows=rows, extra=extra, settings=ST, weak=a.weak, process_seconds=time.process_time() - t0)
if a.masks: out["masks"] = masks.run(seed, 40, (0, 1), world=W.w, nets=nets)
out["process_seconds"] = time.process_time() - t0
if lab:
    out["lab"] = lab; out["lab_sheets"] = [dict(img=[[round(float(v), 3) for v in r] for r in sh.img], boxes=sh.boxes.astype(int).tolist(), kinds=sh.kinds.tolist()) for sh in W.w["exam"][:12]]
json.dump(out, open("results/world_%d%s.json" % (seed, ("_weak" if a.weak else "") + ("_" + a.tag if a.tag and a.tag != "lab" else "")), "w"))
print("world", seed, "rows", len(rows), "total process time", round(time.process_time() - t0, 1))
