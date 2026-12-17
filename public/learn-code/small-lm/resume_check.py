"""Resume from update 1000 in fresh processes, with and without each piece of saved state.

Needs a finished `python train.py --out run` (it saves run/step-1000.pt and
run/step-1100.pt). For each of the 8 ways to restore or leave out the optimizer
state, the step counter and the random-number state, this starts
`train.py --resume run/step-1000.pt --stop-at 1100` as a new process and compares the
100 continued updates with the uninterrupted run.

Run: python resume_check.py --run run --out resume
"""
import argparse
import itertools
import json
import subprocess
import sys
from pathlib import Path

import torch

PARTS = ["optimizer", "step", "rng"]


def max_difference(a, b):
    return max((x.double() - y.double()).abs().max().item() for x, y in zip(a.values(), b.values()))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--run", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    run, out = Path(args.run), Path(args.out)
    out.mkdir(parents=True, exist_ok=False)
    reference = json.loads((run / "summary.json").read_text(encoding="utf-8"))
    ref_loss, ref_lr = reference["train_loss"][1000:1100], reference["lr"][1000:1100]
    ref_weights = torch.load(run / "step-1100.pt", weights_only=True)["model"]
    ref_tune = reference["tune_bpb"]["1100"]

    results = {"reference": {"train_loss": ref_loss, "lr": ref_lr, "tune_bpb": ref_tune}, "branches": []}
    print(f"{'restored':28} {'first differing update':>22} {'max |weight difference|':>24} {'tune bits/byte':>15}")
    for keep in itertools.product([True, False], repeat=3):
        restored = [p for p, k in zip(PARTS, keep) if k]
        dropped = [p for p, k in zip(PARTS, keep) if not k]
        name = "-".join(restored) or "weights-only"
        subprocess.run([sys.executable, "-B", "train.py", "--resume", str(run / "step-1000.pt"),
                        "--stop-at", "1100", "--drop", ",".join(dropped), "--save-at", "",
                        "--out", str(out / name)], check=True, capture_output=True, cwd=Path(__file__).parent)
        summary = json.loads((out / name / "summary.json").read_text(encoding="utf-8"))
        weights = torch.load(out / name / "last.pt", weights_only=True)["model"]
        loss, lr = summary["train_loss"][-100:], summary["lr"][-100:]
        first = next((1001 + i for i, (a, b) in enumerate(zip(loss, ref_loss)) if a != b), None)
        diff = max_difference(weights, ref_weights)
        results["branches"].append({"restored": restored, "train_loss": loss, "lr": lr, "first_differing_update": first,
                                    "max_weight_difference": diff, "tune_bpb": summary["final_tune_bpb"],
                                    "identical_weights": diff == 0.0})
        label = "weights + " + (", ".join(restored) if restored else "nothing else")
        print(f"{label:28} {first if first else 'none':>22} {diff:>24.3g} {summary['final_tune_bpb']:>15.4f}")
    print(f"{'uninterrupted run':28} {'':>22} {'':>24} {ref_tune:>15.4f}")
    (out / "resume-results.json").write_text(json.dumps(results, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
