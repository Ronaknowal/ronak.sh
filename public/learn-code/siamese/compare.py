"""Every training of the lesson.  python compare.py <what> [runs]

what: albums  make and store the development photos (processor only); final-albums: the same for the six runs
      search  settings for every way of training, one run, development newts
      search-small  step sizes for the small albums, development newts
      longer  run 0 again with 4,500 steps, for the comparisons of sections 4 and 5
      final   the six runs, scored on the test newts; `runs` such as 0,1,2
Run k has its own album (seed 8800 + k) and its own starting weights (880 + k). All ways of training in run k
share both. Results go to runs/<k>.json, the vectors of the nearest-stranger networks to runs/vectors-<k>.npz.
"""
import json, os, sys, time
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F
from newts import album, make_newts, photos, H, W
from twin import Encoder, as_input, distances, draw_batch, embed, error_rates, pair_loss, split_pairs, table, train
from verify import questions, right_card

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get("SIAMESE_CACHE", os.path.join(HERE, "cache"))
DEVICE = "cuda" if torch.cuda.is_available() and not os.environ.get("CPUONLY") else "cpu"
if DEVICE == "cuda": torch.cuda.set_per_process_memory_fraction(0.6)
BENDS, BEGIN = (0.0, 1.6, 3.2), time.time()


def stored(n, per_newt, seed, wriggle=0.0):
    os.makedirs(CACHE, exist_ok=True)
    file = os.path.join(CACHE, f"{n}x{per_newt}-{seed}-{wriggle}.npy")
    if not os.path.exists(file): np.save(file, album(n, per_newt, seed, wriggle)[0].astype(np.float16))
    return np.load(file).astype(np.float32)


def other_ways(pictures, way, seed, steps=1500, step_size=0.003, margin=1.0, newts=32, r=4):
    """The rivals. `separate` and `two networks`: 32 same and 32 different pairs from the same 128 photos.
    `couples`: only photos 1-2, 3-4, 5-6, 7-8 of a newt ever count as a same pair.
    `triplet`: nearest stranger that is farther than the partner. `names`, `names cosine`: a classifier."""
    n, per_newt = pictures.shape[:2]
    x, rng = as_input(pictures, DEVICE), np.random.default_rng(10_000 + seed)
    torch.manual_seed(seed)
    net = Encoder().to(DEVICE)
    weights, second, head = list(net.parameters()), None, None
    if way == "two networks": second = Encoder().to(DEVICE); weights += list(second.parameters())
    if way == "names": head = nn.Linear(64, n).to(DEVICE); weights += list(head.parameters())
    if way == "names cosine": head = nn.Linear(32, n, bias=False).to(DEVICE); weights += list(head.parameters())
    adam = torch.optim.Adam(weights, lr=step_size)
    slower = torch.optim.lr_scheduler.CosineAnnealingLR(adam, steps)
    newt = torch.arange(newts, device=DEVICE).repeat_interleave(r)
    same = newt[:, None] == newt[None]
    partner = same & ~torch.eye(len(newt), dtype=torch.bool, device=DEVICE)
    for _ in range(steps):
        who, picked = draw_batch(n, per_newt, newts, r, rng)
        if way == "couples":
            first = 2 * rng.integers(per_newt // 2, size=newts)
            picked = (who[:, None] * per_newt + np.stack([first, first + 1], 1)).ravel()
        if way in ("separate", "two networks"):
            p = picked.reshape(newts, 4)             # photos 0-1: a same pair; 2 and the next newt's 3: strangers
            left, right = np.r_[p[:, 0], p[:, 2]], np.r_[p[:, 1], np.roll(p[:, 3], -1)]
            a, b = (net(x[left]), second(x[right])) if second else net(x[np.r_[left, right]]).chunk(2)
            d = (a - b).square().sum(1).clamp_min(1e-8).sqrt()
            loss = d[:newts].square().mean() + (margin - d[newts:]).clamp_min(0).square().mean()
        elif way == "names":
            loss = F.cross_entropy(head(net.see(x[picked])), torch.from_numpy(np.repeat(who, r)).to(DEVICE))
        elif way == "names cosine":
            loss = F.cross_entropy(16 * net(x[picked]) @ F.normalize(head.weight, dim=1).T, torch.from_numpy(np.repeat(who, r)).to(DEVICE))
        else:
            out = net(x[picked]); d = distances(out, out)
            if way == "couples": loss = pair_loss(d, newt, "nearest", margin)
            if way in ("triplet", "triplet nearest"):
                own = d[partner].view(len(newt), r - 1)
                if way == "triplet nearest": far = d.masked_fill(same, 9.0).min(1).values[:, None]
                else:
                    all_far = d.masked_fill(same, 9.0)[:, None, :].expand(-1, r - 1, -1)
                    far = all_far.masked_fill(all_far <= own[:, :, None], 9.0).min(2).values
                loss = (own - far + margin).clamp_min(0).mean()
        adam.zero_grad(); loss.backward(); adam.step(); slower.step()
    return (net.eval(), second.eval()) if second else net.eval()


@torch.no_grad()
def vectors(net, pictures, way=""):
    if way != "names": return embed(net, pictures)
    x = as_input(pictures, DEVICE)                   # a classifier's 64 numbers before its names
    return F.normalize(torch.cat([net.see(x[i:i + 1000]) for i in range(0, len(x), 1000)]), dim=1).cpu().numpy().astype(np.float64)


def score(net, pictures, way=""):
    """Equal error rate and area under the curve over all pairs of photos."""
    newt = np.repeat(np.arange(len(pictures)), pictures.shape[1])
    if isinstance(net, tuple):                       # left network against right network, never a photo with itself
        d = table(embed(net[0], pictures), embed(net[1], pictures)); other = newt[:, None] != newt[None]
        same = ~other & ~np.eye(len(newt), dtype=bool); auc, eer, cut = error_rates(d[same], d[other]); itself = np.diag(d).mean()
    else:
        z = vectors(net, pictures, way); auc, eer, cut = error_rates(*split_pairs(table(z, z), newt)); itself = 0.0
    return dict(eer=float(eer), auc=float(auc), cut=float(cut), itself=float(itself))


def make(way, x, seed, **more):
    if way in ("nearest", "all", "pushing"): return train(x, way, seed, device=DEVICE, **more)
    return other_ways(x, way, seed, **more)


def search():
    x, unseen, out = stored(1600, 8, 1), stored(200, 6, 2), []
    grid = [(w, dict(step_size=s)) for w in ("separate", "all", "pushing", "nearest") for s in (.001, .003, .01)]
    grid += [(w, dict(step_size=.003, margin=m)) for w in ("separate", "all", "pushing", "nearest") for m in (.5, .7, 1.3)]
    grid += [("two networks", dict(step_size=s)) for s in (.0001, .0003, .001, .003)]
    grid += [("names", dict(step_size=s)) for s in (.0003, .0005, .001, .002)]
    grid += [("names cosine", dict(step_size=s)) for s in (.001, .003, .01)]
    grid += [("triplet", dict(step_size=s, margin=.2)) for s in (.001, .003, .01)] + [("triplet", dict(step_size=.003, margin=m)) for m in (.1, .4)]
    grid += [("triplet nearest", dict(step_size=.003, margin=.2))]
    file = os.path.join(HERE, "runs", "search.json"); os.makedirs(os.path.dirname(file), exist_ok=True)
    if os.path.exists(file): out = json.load(open(file))
    start = time.time()
    for way, more in grid:
        if any(o["way"] == way and o["set"] == more for o in out): continue
        if time.time() - start > 480: print("time is up; call again"); return
        s = score(make(way, x, 0, **more), unseen, way); out.append(dict(way=way, set=more, **s))
        print("%-16s %-36s EER %.1f%%  AUC %.4f  cut %.3f  itself %.2f" % (way, more, 100 * s["eer"], s["auc"], s["cut"], s["itself"]), flush=True)
        json.dump(out, open(file, "w"), indent=0)
    print("search finished")


# The settings with the lowest equal error rate in runs/search.json (development newts), fixed before any test newt was made
CHOSEN = {"separate": ("separate", dict(step_size=.003, margin=1.0)), "all": ("all", dict(step_size=.003, margin=.7)),
          "pushing": ("pushing", dict(step_size=.003, margin=.7)), "names": ("names", dict(step_size=.001)),
          "two networks": ("two networks", dict(step_size=.001))}


def best_triplet():
    """Chosen by the same rule; its search finished after the others were fixed."""
    found = [o for o in json.load(open(os.path.join(HERE, "runs", "search.json"))) if o["way"] == "triplet"]
    assert len(found) == 5
    return "triplet", min(found, key=lambda o: o["eer"])["set"]


TWO = dict(newts=64, r=2)
SMALL = {"100 newts": ("nearest", lambda x: x[:100], {}), "400 newts": ("nearest", lambda x: x[:400], {}), "400 x 8": ("nearest", lambda x: x[:400], TWO),
         "400 x 8, couples": ("couples", lambda x: x[:400], TWO), "1600 x 2": ("nearest", lambda x: x[:, :2], TWO)}
SMALL_FILE = os.path.join(HERE, "runs", "search-small.json")


def search_small():
    """Step sizes for the small albums: .001, .003, .01, and one step further if the best lies at an edge."""
    x, unseen = stored(1600, 8, 1), stored(200, 6, 2)
    out = json.load(open(SMALL_FILE)) if os.path.exists(SMALL_FILE) else {}
    for name in ("400 x 8", "400 x 8, couples", "1600 x 2", "100 newts", "400 newts"):
        way, part, more = SMALL[name]; tried = out.setdefault(name, {})

        def attempt(step):
            if str(step) in tried: return
            if time.time() - BEGIN > 500: sys.exit("time is up; call again")
            tried[str(step)] = score(make(way, part(x), 0, step_size=step, **more), unseen)["eer"]; json.dump(out, open(SMALL_FILE, "w"), indent=0)
            print("%-18s step %-6s EER %.1f%%" % (name, step, 100 * tried[str(step)]), "%.0f s" % (time.time() - BEGIN), flush=True)

        for step in (.001, .003, .01): attempt(step)
        best = best_step(name, tried)
        if best in (.001, .01): attempt(.0003 if best == .001 else .03)
    print("search of the small albums finished")


def best_step(name, tried=None):
    tried = tried or json.load(open(SMALL_FILE))[name]
    return float(min(tried, key=tried.get))


def small(name, x, seed, **more):
    way, part, batch = SMALL[name]
    return make(way, part(x), seed, step_size=best_step(name), **batch, **more)


def more_photos(k, n=100, r=6):
    """New photos of the first n newts of run k's album."""
    newts, rng = make_newts(1600, np.random.default_rng(8800 + k)), np.random.default_rng([8800 + k, 2])
    return photos(newts, np.repeat(np.arange(n), r), rng).reshape(n, r, H, W)


def final(k):
    file = os.path.join(HERE, "runs", f"{k}.json"); out = json.load(open(file)) if os.path.exists(file) else {}
    x, tests = stored(1600, 8, 8800 + k), {b: stored(200, 6, 8899, b) for b in BENDS}
    seed, kept, start = 880 + k, os.path.join(HERE, "runs", f"vectors-{k}.npz"), time.time()
    save = dict(np.load(kept)) if os.path.exists(kept) else {}
    snaps = {}

    def keep():                                      # after every training, so that a stopped call can go on later
        np.savez_compressed(kept, **save); json.dump(out, open(file, "w"), indent=0)

    def note(name, net, way="", bend=0.0, pictures=None):
        pictures = tests[bend] if pictures is None else pictures
        s = score(net, pictures, way)
        if not isinstance(net, tuple):
            z = vectors(net, pictures, way).reshape(*pictures.shape[:2], -1)
            d, _, who = questions(z); own = who[:, None] == np.arange(len(z))[None]
            s.update(asked=float(error_rates(d[own], d[~own])[1]), cards20=float(right_card(d, who, 20)), nearest=float((d.argmin(1) == who).mean()))
        out[name] = s; print(k, "%-24s EER %.1f%%" % (name, 100 * s["eer"]), "%.0f s" % (time.time() - start), flush=True)

    def arm(name, build, way="", bend=0.0):
        if name in out: return None
        keep()
        if time.time() - BEGIN > 510: sys.exit("time is up; call again")
        net = build(); note(name, net, way, bend); return net

    if "untrained" not in out:
        torch.manual_seed(seed); net = Encoder().to(DEVICE).eval(); note("untrained", net)
        save["untrained"] = embed(net, tests[0.0]).reshape(200, 6, 32).astype(np.float32)
    if "nearest" not in out:
        def watch(step, net):
            if step in (0, 100, 500, 1500): z = embed(net, x[:4, :3]); snaps[step] = table(z, z)
        net = train(x, "nearest", seed, device=DEVICE, watch=watch if k == 0 else None); note("nearest", net)
        note("nearest, own photos", net, pictures=x[:100]); note("nearest, own newts", net, pictures=more_photos(k))
        for b in BENDS[1:]: note(f"nearest, never shown bend {b}", net, bend=b)
        save["test"] = embed(net, tests[0.0]).reshape(200, 6, 32).astype(np.float32)
        save["dev"] = embed(net, stored(200, 6, 2)).reshape(200, 6, 32).astype(np.float32)
        if snaps: save["snapshots"] = np.stack([snaps[s] for s in sorted(snaps)]).astype(np.float32)
    for n in (100, 400):
        net = arm(f"{n} newts", lambda: small(f"{n} newts", x, seed))
        if net: note(f"{n} newts, own photos", net, pictures=x[:100]); note(f"{n} newts, own newts", net, pictures=more_photos(k))
    for way in ("separate", "all", "pushing", "triplet", "names", "two networks"):
        w, more = CHOSEN[way] if way in CHOSEN else best_triplet(); arm(way, lambda: make(w, x, seed, **more), w)
    for name in ("400 x 8", "400 x 8, couples", "1600 x 2"): arm(name, lambda: small(name, x, seed))
    for b in BENDS[1:]:
        net = arm(f"nearest, bend {b}", lambda: train(stored(1600, 8, 8800 + k, b), "nearest", seed, device=DEVICE), bend=b)
        if net: save[f"test {b}"] = embed(net, tests[b]).reshape(200, 6, 32).astype(np.float32)
    keep(); print("run", k, "finished", flush=True)


def longer(k=0, steps=4500):
    """Do the orders of sections 4 and 5 survive three times the training? One run."""
    file = os.path.join(HERE, "runs", "longer.json"); out = json.load(open(file)) if os.path.exists(file) else {}
    x, test, seed, more = stored(1600, 8, 8800 + k), stored(200, 6, 8899), 880 + k, dict(steps=steps)
    jobs = {w: lambda w=w: make(w, x, seed, **more, **(CHOSEN[w][1] if w in CHOSEN else {})) for w in ("nearest", "all", "pushing", "separate")}
    jobs.update({n: lambda n=n: small(n, x, seed, **more) for n in ("400 x 8", "400 x 8, couples", "1600 x 2", "100 newts")})
    for name, build in jobs.items():
        if name in out: continue
        if time.time() - BEGIN > 470: sys.exit("time is up; call again")
        out[name] = score(build(), test); json.dump(out, open(file, "w"), indent=0)
        print("%d steps, %-18s EER %.1f%%" % (steps, name, 100 * out[name]["eer"]), "%.0f s" % (time.time() - BEGIN), flush=True)


if __name__ == "__main__":
    what = sys.argv[1]
    if DEVICE == "cpu" and what in ("search", "search-small", "final", "longer") and not os.environ.get("CPUONLY"): sys.exit("no graphics card; set CPUONLY=1 to run on the processor")
    if what == "search-small": search_small()
    if what == "longer": longer()
    if what == "final":
        for k in map(int, sys.argv[2].split(",")): final(k)
    if what == "search": search()
    if what == "albums":
        for args in ((1600, 8, 1), (200, 6, 2)): stored(*args)
    if what == "final-albums":
        for b in BENDS:
            for k in range(6): stored(1600, 8, 8800 + k, b)
