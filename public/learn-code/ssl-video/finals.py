"""The search and the measured trainings, several networks side by side.

    python finals.py search cuda      choose the rate, tuning worlds 301 / 302
    python finals.py finals cuda      the six final seeds, worlds 310 / 311
    python finals.py supervised cuda  the supervised rival, world 311's own films

The rate is chosen by each arm's own filling error on VALIDATION films with its own
way of hiding — a score that needs no labels, so the exam is never tuned on. The
exam scores along the list are printed beside it all the same.
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "1")
import sys, time, json
import numpy as np
import torch
import torch.nn.functional as Fn
from torch.func import functional_call, vmap, grad

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "sm-shared"))
import films as W
import holes as H
import filler as P
import lanes as L
import ssl_eval

def _cast(t):
    try:
        return float(t)
    except ValueError:
        return t


MODE = sys.argv[1]
DEV = sys.argv[2] if len(sys.argv) > 2 else "cpu"
SHARE = 0.75
RATES = (0.001, 0.002, 0.004, 0.008)
WIDER = (0.016,)   # added because the best rate of one arm came out at an end of the list
CORE = ("place by place", "tube")
ARMS = ("place by place", "tube", "blocks through time")
TUNING_SEEDS = (211, 212)
FINAL_SEEDS = (3001, 3002, 3003, 3004, 3005, 3006)
if DEV == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)


def world(mode):
    return (301, 302) if mode == "search" else (310, 311)


def load(mode):
    pre_world, exam_world = world(mode)
    pre_raw, _, _, _ = P.films(pre_world, 1000, 4)
    mu, sd = P.scaler(pre_raw)
    pre = P.as_tensor(pre_raw, mu, sd, DEV)
    exam_raw, engine, run, display = P.films(exam_world, 160, 20)
    exam = P.as_tensor(exam_raw, mu, sd, DEV)
    part = {"probe": np.flatnonzero(display < 40),
            "val": np.flatnonzero((display >= 40) & (display < 60)),
            "test": np.flatnonzero(display >= 60)}
    ssl_eval.check_groups(probe=np.unique(display[part["probe"]]),
                          val=np.unique(display[part["val"]]),
                          test=np.unique(display[part["test"]]))
    return pre, exam, engine, run, display, part, (mu, sd)


def fixed_holes(n, rng_seed):
    return {w: H.draw(w, n, SHARE, np.random.default_rng(rng_seed)) for w in ARMS}


def measure(net, films_t, holes, grey, swaps, mid_t, exam, engine, run, part,
            want_probe=True):
    row = {}
    for w, m in holes.items():
        flat = torch.from_numpy(m.reshape(len(films_t), -1)).to(DEV)
        row["fill " + w] = round(P.relative(P.run_fill(net, films_t, m), films_t,
                                            grey, flat), 4)
    for name, z in swaps.items():
        row["mid " + name] = round(P.relative(
            P.run_fill(net, z, holes["place by place"]), films_t, grey, mid_t), 4)
    if want_probe:
        row.update(P.probe(net, exam, engine, run, part))
    return row


def build_swaps(films_t, holes, display_test):
    grid = films_t.reshape(len(films_t), H.F, H.PLACES, P.DIM)
    mid = np.zeros((len(films_t), H.F, H.PLACES), bool)
    mid[:, H.F // 2] = holes["place by place"][:, H.F // 2]
    mid_t = torch.from_numpy(mid.reshape(len(films_t), -1)).to(DEV)
    swaps, shares = {}, {}
    for name, roll in (("own film", 0), ("same display", 1), ("another display", 20)):
        z = grid.roll(roll, 0).clone()
        z[:, H.F // 2] = grid[:, H.F // 2]
        swaps[name] = z.reshape(len(films_t), H.TOK, P.DIM)
        shares[name] = round(float((display_test == np.roll(display_test, roll)).mean()), 3)
    return swaps, mid_t, shares


def main():
    t0 = time.process_time()
    pre, exam, engine, run, display, part, (mu, sd) = load(MODE)
    test = exam[part["test"]]
    val = exam[part["val"]]
    grey = test.reshape(len(test), -1).mean(1)[:, None, None]
    grey_val = val.reshape(len(val), -1).mean(1)[:, None, None]
    holes = fixed_holes(len(test), 912)
    holes_val = fixed_holes(len(val), 913)
    swaps, mid_t, shares = build_swaps(test, holes, display[part["test"]])
    print(f"mode {MODE}; worlds {world(MODE)}; input centred by mean {mu:.4f} "
          f"spread {sd:.4f}; probe {len(part['probe'])} films, validation "
          f"{len(part['val'])}, test {len(part['test'])}")
    print(f"swap partners sharing the display: {shares}")

    if MODE == "search":
        rates = RATES if "widen" not in sys.argv else WIDER
        spec = [dict(seed=s, way=w, rate=r, share=SHARE)
                for w in CORE for r in rates for s in TUNING_SEEDS]
        steps = 2000
        print(f"{len(spec)} lanes x {steps} steps")
        bundle, _ = L.train(spec, pre, steps, DEV)
        best = {}
        if "widen" in sys.argv:
            best = {tuple(map(_cast, k.split("|"))): v
                    for k, v in json.load(open(os.path.join(HERE, "search.json"))).items()}
        for lane, d in enumerate(spec):
            net = bundle.net(lane)
            flat = torch.from_numpy(holes_val[d["way"]].reshape(len(val), -1)).to(DEV)
            own = P.relative(P.run_fill(net, val, holes_val[d["way"]]), val,
                             grey_val, flat)
            ex = P.probe(net, exam, engine, run,
                         {"probe": part["probe"], "val": part["val"], "test": part["val"]})
            print(f"  {d['way']:20s} rate {d['rate']:.3f} seed {d['seed']}: "
                  f"filling its own holes on validation films {own:.4f}; "
                  f"engine {ex['engine minus film average']} timetable "
                  f"{ex['timetable minus film average']}", flush=True)
            best.setdefault((d["way"], d["rate"]), []).append(own)
        json.dump({f"{k[0]}|{k[1]}": v for k, v in best.items()},
                  open(os.path.join(HERE, "search.json"), "w"), indent=1)
        chosen = {}
        for w in CORE:
            have = sorted(r for (a, r) in best if a == w)
            means = {r: float(np.mean(best[(w, r)])) for r in have}
            pick = min(means, key=means.get)
            edge = pick in (have[0], have[-1])
            chosen[w] = pick
            print(f"{w}: " + ", ".join(f"{r:.3f}->{means[r]:.4f}" for r in have)
                  + f"  chosen {pick:.3f}" + ("  **AT AN END OF THE LIST**" if edge else ""))
        chosen["blocks through time"] = chosen["tube"]
        print("blocks through time takes the tube's rate; it was not searched "
              "separately (said on the page)")
        json.dump(chosen, open(os.path.join(HERE, "chosen.json"), "w"), indent=1)
        print(json.dumps(chosen))

    elif MODE == "finals":
        chosen = json.load(open(os.path.join(HERE, "chosen.json")))
        steps = 2500
        spec = [dict(seed=s, way=w, rate=chosen[w], share=SHARE)
                for w in ARMS for s in FINAL_SEEDS]
        print(f"{len(spec)} lanes x {steps} steps; rates {chosen}")
        out = {}

        def at(bundle, step):
            for lane, d in enumerate(spec):
                row = measure(bundle.net(lane), test, holes, grey, swaps, mid_t,
                              exam, engine, run, part)
                out[f"{d['way']}|{d['seed']}|{step}"] = row
                print(f"  {step:5d} {d['way']:20s} seed {d['seed']}: "
                      f"{json.dumps(row, default=str)}", flush=True)
            return None

        for seed in FINAL_SEEDS:                       # the untrained control
            torch.manual_seed(seed)
            row = measure(P.Net().to(DEV), test, holes, grey, swaps, mid_t,
                          exam, engine, run, part)
            out[f"untrained|{seed}|0"] = row
            print(f"      0 untrained           seed {seed}: "
                  f"{json.dumps(row, default=str)}", flush=True)
        bundle, _ = L.train(spec, pre, steps, DEV, report_at=(steps,), measure=at)
        json.dump(out, open(os.path.join(HERE, "finals.json"), "w"), indent=1)

    elif MODE == "supervised":
        steps = 1500
        labels = torch.from_numpy(run.astype(np.int64)).to(DEV)
        out = {}
        for rate in (0.008, 0.016):   # widened to match the fillers' list
            for seed in FINAL_SEEDS[:3]:
                torch.manual_seed(seed)
                net = P.Net().to(DEV)
                opt = torch.optim.AdamW(net.parameters(), lr=rate, weight_decay=L.DECAY)
                rng = np.random.default_rng(10 ** 6 + seed)
                x, y = exam[part["probe"]], labels[part["probe"]]
                for step in range(1, steps + 1):
                    for g in opt.param_groups:
                        g["lr"] = L.schedule(step, steps, rate)
                    idx = rng.integers(0, len(x), L.BATCH)
                    loss = Fn.cross_entropy(
                        net.head(net.features(x[idx]).reshape(L.BATCH, -1)), y[idx])
                    opt.zero_grad(); loss.backward(); opt.step()
                with torch.no_grad():
                    said = torch.cat([net.head(net.features(test[i:i + 500])
                                               .reshape(-1, H.F * 48))
                                      for i in range(0, len(test), 500)]).argmax(1)
                said = said.cpu().numpy()
                truth = run[part["test"]]
                got = float((said == truth).mean())
                most = float(np.bincount(said, minlength=4).max() / len(said))
                out[f"{rate}|{seed}"] = (round(got, 4), round(most, 2))
                print(f"  supervised rival, rate {rate:.3f} seed {seed}: "
                      f"timetable {got:.4f} (most used answer {most:.2f})", flush=True)
        json.dump(out, open(os.path.join(HERE, "supervised.json"), "w"), indent=1)

    print(f"processor {time.process_time() - t0:.0f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
