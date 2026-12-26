"""The second half of the gate: can this encoder and this pooling answer the
timetable exam at all?

This is a capability check, not a rival: it is allowed many labels, because it asks
only whether the architecture can express the answer. The films come from the
PRETRAINING world, whose labels the story never uses; the exam films come from the
other world, so no display is shared. The supervised arm that stands in the final
tables as a rival is a different run: the same 800 labelled films as the probe,
with its own searched rate.

    python gate_sup.py cuda 750
"""
import os, sys, time
import numpy as np
import torch
import torch.nn.functional as Fn

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import films as W
import holes as H
import filler as P
import ssl_eval

DEV = sys.argv[1] if len(sys.argv) > 1 else "cpu"
STEPS = int(sys.argv[2]) if len(sys.argv) > 2 else 750
RATE = 0.004
SEED = 212
PRE_WORLD, EXAM_WORLD = 301, 302


def train(x, y, steps, labelled_name):
    torch.manual_seed(SEED)
    net = P.Net().to(DEV)
    opt = torch.optim.AdamW(net.parameters(), lr=RATE, weight_decay=0.01)
    rng = np.random.default_rng(SEED + 7000)
    for step in range(1, steps + 1):
        warm = min(1.0, step / 100)
        late = 1.0 if step < steps * 0.6 else (steps - step + 1) / (steps * 0.4)
        for g in opt.param_groups:
            g["lr"] = RATE * warm * late
        idx = rng.integers(0, len(x), 64)
        loss = Fn.cross_entropy(net.head(net.features(x[idx]).reshape(64, -1)), y[idx])
        opt.zero_grad(); loss.backward(); opt.step()
    return net, float(loss.item()), labelled_name


def score(net, test, truth):
    with torch.no_grad():
        said = torch.cat([net.head(net.features(test[i:i + 500]).reshape(-1, H.F * 48))
                          for i in range(0, len(test), 500)]).argmax(1).cpu().numpy()
    return (float((said == truth).mean()),
            float(np.bincount(said, minlength=4).max() / len(said)))


def main():
    t0 = time.process_time()
    pre_raw, pre_engine, pre_run, _ = P.films(PRE_WORLD, 1000, 4)
    mu, sd = P.scaler(pre_raw)
    pre = P.as_tensor(pre_raw, mu, sd, DEV)
    exam_raw, engine, run, display = P.films(EXAM_WORLD, 160, 20)
    exam = P.as_tensor(exam_raw, mu, sd, DEV)
    probe_rows = np.flatnonzero(display < 40)
    test_rows = np.flatnonzero(display >= 60)
    test, truth = exam[test_rows], run[test_rows]
    print(f"capability films {len(pre_raw)} (pretraining world, labels used only "
          f"here); exam test {len(test_rows)} films of displays 60 to 159")

    runs = [(f"capability check, 4,000 films, {n} steps", pre,
             torch.from_numpy(pre_run.astype(np.int64)).to(DEV), n)
            for n in (int(STEPS), int(STEPS * 2), int(STEPS * 10 / 3))]
    runs.append(("rival on the probe's 800 films", exam[probe_rows],
                 torch.from_numpy(run[probe_rows].astype(np.int64)).to(DEV), int(STEPS * 2)))
    got = {}
    for name, x, y, n in runs:
        t = time.process_time()
        net, loss, _ = train(x, y, n, name)
        a, most = score(net, test, truth)
        got[name] = a
        print(f"{name:34s} timetable {a:.3f} (most used answer {most:.2f}, "
              f"loss {loss:.3f}, {round(time.process_time() - t)}s)", flush=True)
    best = max(v for k, v in got.items() if k.startswith("capability"))
    print(f"\nGATE, second half: best capability {best:.3f} against 0.70 -> "
          f"{'pass' if best >= 0.70 else 'FAIL'}")
    print(f"processor {time.process_time() - t0:.0f}s")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
