"""Standard-library reader of the saved recording results; it never refits the recording."""
import csv
import hashlib
import json
import math
from pathlib import Path


def finite_tree(value):
    if isinstance(value, dict):
        return all(finite_tree(v) for v in value.values())
    if isinstance(value, list):
        return all(finite_tree(v) for v in value)
    return not isinstance(value, (int, float)) or math.isfinite(value)


def calibrate(count):
    return (count + 32768) * 6553.6 / 65535 - 3276.8


def main():
    here = Path(__file__).resolve().parent
    saved = json.loads((here / "ica_recording_results.json").read_text(encoding="utf-8"))
    if not finite_tree(saved):
        raise ValueError("Saved numerical results must be finite")
    payload = (here / "r01-first20s.csv").read_bytes()
    if hashlib.sha256(payload).hexdigest() != saved["sha256"]:
        raise ValueError("CSV identity differs from the saved source")
    with (here / "r01-first20s.csv").open(encoding="utf-8", newline="") as stream:
        reader = csv.DictReader(stream)
        headers = reader.fieldnames
        rows = list(reader)
    if len(rows) != saved["samples"]:
        raise ValueError("Unexpected row count")
    for row in rows:
        if not all(math.isfinite(float(v)) for v in row.values()):
            raise ValueError("CSV contains nonfinite values")
    print("headers", headers, "rows", len(rows), "sampling_Hz", saved["samplingHz"], "split", saved["split"])
    for index in [0, 16000]:
        counts = [float(rows[index][name]) for name in saved["channels"]]
        print("sample", index, "five_counts", counts, "microvolts", [round(calibrate(v), 6) for v in counts])
    for result in saved["results"]:
        print("saved", result["method"], "all_development_signed", result["development"],
              "chosen_one_based", result["chosen"], "test_signed", result["testSigned"])
        print("other_later_coordinates", None)
    trace = saved["trace"]
    for name, envelope in trace["series"].items():
        if len(envelope) != trace["columns"] or any(len(pair) != 2 or pair[0] > pair[1] for pair in envelope):
            raise ValueError("Invalid min/max envelope")
        print("trace", name, "columns", len(envelope), "first_min_max", envelope[0])
    if len(saved["window"]) != 20:
        raise ValueError("Expected the separate twenty-row exact window")
    print("exact_window", saved["window"])
    print("envelope_scale", "interval_z_score", "polarity", "development_aligned")
    print("fitted_operator_arrays", None)
    print("saved_limit_count", len(saved["limits"]))


if __name__ == "__main__":
    main()
