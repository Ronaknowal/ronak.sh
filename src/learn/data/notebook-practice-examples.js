// Independently runnable notebookPractice examples; verified code/output pairs.
export const notebookPracticeExamples = {
notebookTransfer:{filename:'replay_temperatures.py',code:`from hashlib import sha256
from pathlib import Path
import json
import platform
import tempfile

def analyse(raw, *, calibration_c):
    readings = json.loads(raw)
    # This exercise uses the stated, trusted finite numeric fixture.
    if not readings:
        raise ValueError("at least one reading is required")
    calibrated = [value - calibration_c for value in readings]
    return {"count": len(calibrated), "mean_c": sum(calibrated) / len(calibrated)}

def fingerprint(raw, calibration_c, source):
    ingredients = {
        "data_sha256": sha256(raw).hexdigest(),
        "calibration_c": calibration_c,
        "source_sha256": sha256(source).hexdigest(),
        "python": platform.python_version(),
    }
    encoded = json.dumps(ingredients, sort_keys=True).encode("utf-8")
    return sha256(encoded).hexdigest(), ingredients

if __name__ == "__main__":
    raw = b"[12,18,27]"
    calibration = 3
    source = Path(__file__).read_bytes()
    identity, inputs = fingerprint(raw, calibration, source)
    result = analyse(raw, calibration_c=calibration)
    # Hand check: (12 + 18 + 27) / 3 - 3
    assert result == {"count": 3, "mean_c": 16.0}
    manifest = {"identity": identity, "inputs": inputs, "status": "complete", "result": result}
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        (root / "raw.json").write_bytes(raw)
        (root / "source.py").write_bytes(source)
        (root / "manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
        saved = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
        saved_raw = (root / "raw.json").read_bytes()
        replay_id, _ = fingerprint(saved_raw, saved["inputs"]["calibration_c"],
                                   (root / "source.py").read_bytes())
        print("identity matches:", replay_id == saved["identity"])
        print("replay:", analyse(saved_raw, calibration_c=saved["inputs"]["calibration_c"]))
        # Keep the total at 57: lower one reading by 1 and raise another by 1.
        alternate = b"[11,19,27]"
        new_id, _ = fingerprint(alternate, calibration, source)
        print("same result:", analyse(alternate, calibration_c=calibration) == result)
        print("different identity:", new_id != identity)`,output:"identity matches: True\nreplay: {'count': 3, 'mean_c': 16.0}\nsame result: True\ndifferent identity: True"}
};
