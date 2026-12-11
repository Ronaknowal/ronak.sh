"""Run the lesson's programmes and save (or check) their stdout beside them.

  python -B run-programmes.py          write <name>.py.stdout.txt with LF line endings
  python -B run-programmes.py --check  rerun and compare with the saved files
"""
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "llm-observability")
PROGRAMMES = ["trace_request", "latency_histogram", "serving_metrics", "sampling", "safe_logging",
              "drift", "eval_uncertainty", "burn_rate"]

check = "--check" in sys.argv
bad = 0
env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONDONTWRITEBYTECODE="1")
for name in PROGRAMMES:
    out = subprocess.run([sys.executable, "-B", name + ".py"], cwd=CODE, capture_output=True, env=env, check=True).stdout
    out = out.replace(b"\r\n", b"\n")
    path = os.path.join(CODE, name + ".py.stdout.txt")
    if check:
        same = open(path, "rb").read() == out
        bad += not same
        print(f"{name}: {'identical' if same else 'DIFFERENT'}")
    else:
        open(path, "wb").write(out)
        print(f"{name}: {len(out)} bytes")
sys.exit(1 if bad else 0)
