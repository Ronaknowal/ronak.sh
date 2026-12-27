"""Check that ratemodel.py here is the same file as the one published with
Firing-Rate Models and Recurrent Network Dynamics (public/learn-code/ratenet/ratemodel.py).
Run from this folder:  python -B test_ratemodel_copy.py"""
import hashlib
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
EXPECTED = "f61194576708b0efa7b1f5cfe4ad0d902c56c4b53e5f2cd119247c098a1df5e9"

ours = (HERE / "ratemodel.py").read_bytes()
digest = hashlib.sha256(ours).hexdigest()
print("sha256 of ratemodel.py here:", digest)
ok = digest == EXPECTED
published = HERE.parent / "ratenet" / "ratemodel.py"
if published.exists():
    same = published.read_bytes() == ours
    print("byte for byte equal to ../ratenet/ratemodel.py:", same)
    ok = ok and same
else:
    print("../ratenet/ratemodel.py not found next to this folder; checked the hash only")
print("PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
