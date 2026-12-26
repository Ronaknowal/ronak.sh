"""The gate, written down before any final seed was opened.

PASSES only if BOTH hold on the tuning world:
  * the filler trained place by place fills MORE of a place-by-place hole than the
    plain rule that copies the same place from the nearest visible picture earlier;
  * the same encoder, trained straight on the timetable labels, reaches 0.70 on
    the timetable exam.
If either fails, nothing is run on the final worlds.

    python gate.py cuda 1500 750
"""
import os, sys, time, json
import numpy as np
import torch
import torch.nn.functional as Fn

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import films as W
import holes as H
import filler as P
import ssl_eval

DEV = sys.argv[1] if len(sys.argv) > 1 else "cpu"
STEPS = int(sys.argv[2]) if len(sys.argv) > 2 else 1500
SUP_STEPS = int(sys.argv[3]) if len(sys.argv) > 3 else 750
RATE = 0.004          # from the searched list .001 / .002 / .004 / .008
SHARE = 0.75
SEED = 211            # tuning seed
PRE_WORLD, EXAM_WORLD = 301, 302


def schedule(step):
    """Warm up for 100 steps, hold, then fall to 0 over the last two fifths.
    The schedule depends on the length, so only ends of training are compared."""
    warm = min(1.0, step / 100)
    late = 1.0 if step < STEPS * 0.6 else (STEPS - step + 1) / (STEPS * 0.4)
    return RATE * warm * late


def train(way, pre, steps, rng_seed, supervised=False, labels=None):
    torch.manual_seed(rng_seed)
    net = P.Net().to(DEV)
    opt = torch.optim.AdamW(net.parameters(), lr=RATE, weight_decay=0.01)
    rng = np.random.default_rng(rng_seed + 7000)
    for step in range(1, steps + 1):
        for g in opt.param_groups:
            g["lr"] = schedule(step) if not supervised else RATE * min(1.0, step / 100)
        idx = rng.integers(0, len(pre), 64)
        x = pre[idx]
        if supervised:
            loss = Fn.cross_entropy(net.head(net.features(x).reshape(64, -1)),
                                    labels[idx])
        else:
            m = H.draw(way, 64, SHARE, rng)
            keep = torch.from_numpy(H.keep_indices(m)).to(DEV)
            hid = torch.from_numpy(m.reshape(64, -1)).to(DEV)
            loss = ((net.fill(x, keep) - x) ** 2).mean(-1)[hid].mean()
        opt.zero_grad(); loss.backward(); opt.step()
    return net, float(loss.item())


def main():
    t0 = time.process_time()
    pre_raw, _, _, _ = P.films(PRE_WORLD, 1000, 4)          # 4,000 films, 1,000 backdrops
    mu, sd = P.scaler(pre_raw)
    pre = P.as_tensor(pre_raw, mu, sd, DEV)
    exam_raw, engine, run, display = P.films(EXAM_WORLD, 160, 20)
    exam = P.as_tensor(exam_raw, mu, sd, DEV)
    part = {"probe": np.flatnonzero(display < 40),
            "val": np.flatnonzero((display >= 40) & (display < 60)),
            "test": np.flatnonzero(display >= 60)}
    ssl_eval.check_groups(probe=np.unique(display[part["probe"]]),
                          val=np.unique(display[part["val"]]),
                          test=np.unique(display[part["test"]]))
    print(f"pretraining {len(pre_raw)} films of 1,000 displays; exam "
          f"{len(exam_raw)} films of 160 displays "
          f"(probe {len(part['probe'])}, validation {len(part['val'])}, "
          f"test {len(part['test'])}); input centred by mean {mu:.4f} spread {sd:.4f}")

    test = exam[part["test"]]
    grey = test.reshape(len(test), -1).mean(1)[:, None, None]
    fixed = {w: H.draw(w, len(test), SHARE, np.random.default_rng(912))
             for w in ("place by place", "tube")}

    # ---- the plain rival, under exactly the same holes
    bar = {}
    for w, m in fixed.items():
        guess, have = P.copy_rule(test, m)
        flat = torch.from_numpy(m.reshape(len(test), -1)).to(DEV)
        bar[w] = round(P.relative(guess, test, grey, flat), 3)
        bar[w + ", share with a copy"] = round(float(have[flat].float().mean()), 3)
    print("plain copying rule:", bar)

    # ---- the mended swap, for the copying rule first (the positive control)
    mid = np.zeros((len(test), H.F, H.PLACES), bool)
    mid[:, H.F // 2] = fixed["place by place"][:, H.F // 2]
    mid_t = torch.from_numpy(mid.reshape(len(test), -1)).to(DEV)
    grid = test.reshape(len(test), H.F, H.PLACES, P.DIM)
    swaps = {}
    for name, roll in (("own film", 0), ("same display", 1), ("another display", 20)):
        z = grid.roll(roll, 0).clone()
        z[:, H.F // 2] = grid[:, H.F // 2]
        swaps[name] = z.reshape(len(test), H.TOK, P.DIM)
        shared = float((display[part["test"]] ==
                        np.roll(display[part["test"]], roll)).mean())
        guess, _ = P.copy_rule(swaps[name], fixed["place by place"])
        print(f"  swap {name:16s}: partners sharing the display {shared:.3f}; "
              f"the copying rule fills "
              f"{1 - P.relative(guess, test, grey, mid_t):.3f}")

    rows = {}
    for way in ("place by place", "tube"):
        t = time.process_time()
        net, loss = train(way, pre, STEPS, SEED)
        row = {"loss": round(loss, 5)}
        for w, m in fixed.items():
            flat = torch.from_numpy(m.reshape(len(test), -1)).to(DEV)
            row["fill " + w] = round(P.relative(P.run_fill(net, test, m), test,
                                                grey, flat), 3)
        for name, z in swaps.items():
            row["mid " + name] = round(P.relative(
                P.run_fill(net, z, fixed["place by place"]), test, grey, mid_t), 3)
        row.update(P.probe(net, exam, engine, run, part))
        row["seconds"] = round(time.process_time() - t)
        rows[way] = row
        print(way, json.dumps(row, default=str), flush=True)

    t = time.process_time()
    labels = torch.from_numpy(run.astype(np.int64)).to(DEV)
    sup, _ = train(None, exam[part["probe"]], SUP_STEPS, SEED, supervised=True,
                   labels=labels[part["probe"]])
    with torch.no_grad():
        said = torch.cat([sup.head(sup.features(test[i:i + 500]).reshape(-1, H.F * 48))
                          for i in range(0, len(test), 500)]).argmax(1).cpu().numpy()
    got = float((said == run[part["test"]]).mean())
    most = float(np.bincount(said, minlength=4).max() / len(said))
    print(f"supervised on the timetable: {got:.3f} (most used answer {most:.2f}, "
          f"{round(time.process_time() - t)}s)")

    ok_fill = rows["place by place"]["fill place by place"] < bar["place by place"]
    ok_sup = got >= 0.70
    print(f"\nGATE: filler {rows['place by place']['fill place by place']} against the "
          f"copying rule {bar['place by place']} -> {'pass' if ok_fill else 'FAIL'}; "
          f"supervised {got:.3f} against 0.70 -> {'pass' if ok_sup else 'FAIL'}")
    print("GATE " + ("PASSED" if ok_fill and ok_sup else "FAILED"))
    print(f"processor {time.process_time() - t0:.0f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
