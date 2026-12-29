"""python -B check_claims.py [page.txt] [--e2]

Reads the lesson's numbers back from the programs. Writes nothing into the repository: programs
are rerun in a temporary folder and their outputs compared with the files in place.

  1. systems-results.js and finals.txt are what make_results.py builds from the JSON files
  2. worked.py, e1_band.py and e3_synapse.py print and write exactly what is stored (e2 with --e2: about 4 minutes)
  3. the success lines, recomputed from the JSON files by other code
  4. the convolution lab's arithmetic equals numpy.convolve on the worked example
  5. sentences with a bound, checked on unrounded values
  6. with page.txt (the text of the built page): printed numbers, practice answers that must not
     appear outside the practice section, words that must not appear, and link targets
"""
import json, math, os, re, shutil, statistics, subprocess, sys, tempfile
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "systems")
ENV = dict(os.environ, OMP_NUM_THREADS="1", PYTHONDONTWRITEBYTECODE="1", PYTHONWARNINGS="ignore")
faults = []
read = lambda *p: open(os.path.join(*p), encoding="utf-8").read().replace("\r\n", "\n")


def check(ok, text):
    print(("  ok    " if ok else "  FAULT ") + text)
    if not ok:
        faults.append(text)


print("1. results rebuilt from the JSON files")
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), tmp], check=True, env=ENV)
    check(read(tmp, "systems-results.js") == read(ROOT, "src", "learn", "data", "systems-results.js"), "systems-results.js is what make_results.py builds")
    check(read(tmp, "finals.txt") == read(CODE, "finals.txt"), "finals.txt is what make_results.py builds")

print("2. the programs reproduce their stored outputs")
progs = [("worked.py", "worked"), ("e1_band.py", "e1"), ("e3_synapse.py", "e3")] + ([("e2_membrane.py", "e2")] if "--e2" in sys.argv else [])
with tempfile.TemporaryDirectory() as tmp:
    for f in ("systems.py", "worked.py", "e1_band.py", "e2_membrane.py", "e3_synapse.py"):
        shutil.copy(os.path.join(CODE, f), tmp)
    for prog, stem in progs:
        out = subprocess.run([sys.executable, "-B", prog], cwd=tmp, env=ENV, capture_output=True, text=True, encoding="utf-8").stdout
        cpu = lambda s: re.sub(r"processor time( so far)? [0-9.]+ s", "processor time", s)
        check(cpu(out) == cpu(read(CODE, f"{stem}.stdout.txt")), f"{stem}.stdout.txt is what {prog} prints (processor times aside)")
        a, b = json.loads(read(tmp, f"{stem}.json")), json.loads(read(CODE, f"{stem}.json"))
        a.pop("cpu_s", None); b.pop("cpu_s", None)
        check(a == b, f"{stem}.json is what {prog} writes")
    if "--e2" not in sys.argv:
        print("  (e2_membrane.py not rerun; pass --e2)")

E1, E2, E3, W = (json.loads(read(CODE, f"{s}.json")) for s in ("e1", "e2", "e3", "worked"))
R = E2["rates"]

print("3. success lines recomputed")
cases = E1["cases"]
check(sum(abs(c["one_delay_rule_us"] - c["causal"]["trough_shift_us"]) > 50 for c in cases) == E1["lines"]["E1a"] >= 14, "E1a holds as printed")
check(max(abs(c["same magnitude, no phase"]["trough_shift_us"]) for c in cases) == E1["lines"]["E1b"] > 20, "E1b fails as printed")
check(all(c["causal"]["depth_kept"] < c["same magnitude, no phase"]["depth_kept"] for c in cases), "E1c: causal below same magnitude in all 27")
check(sum(c["causal"]["deepest_is_filter_made"] for c in cases) == E1["lines"]["causal_jumps"], "filter-made deepest points counted as printed")
claimed = [k for k in R if R[k]["dV"]["median"] < 15]
check(claimed == E2["lines"]["claimed_rates"] == ["200", "500", "1000", "1500"], "claimed rates are those below 15 mV")
check(all(abs(R[k]["arms"]["rest response"]["mean_err"]["median"] - R[k]["formula_overshoot"]["median"]) < 0.01 for k in R), "S1")
for k in R:  # the formula from the seeds themselves
    dv = R[k]["dV"]["all"]
    check(abs(statistics.median([d / (65 - d) for d in dv]) - R[k]["formula_overshoot"]["median"]) < 1e-12, f"formula over-prediction at {k} Hz from the seeds")
check(R["500"]["arms"]["rest response"]["mean_err"]["median"] < 0.1 < R["1000"]["arms"]["rest response"]["mean_err"]["median"], "S2")
check(max(abs(R[k]["arms"]["driving-force rule"]["mean_err"]["median"]) for k in claimed) < 0.02, "S3 mean")
check(max(R[k]["arms"]["driving-force rule"]["sd_ratio"]["median"] for k in claimed if int(k) >= 1000) < 0.95, "S3 spread")
v = E2["validation"]; m = lambda n: sum(v[n]) / len(v[n])
check(1 / 1.5 <= m("75") * math.sqrt(75) / (m("4800") * math.sqrt(4800)) <= 1.5, "S4")
rule = lambda k: R[k]["arms"]["driving-force rule"]["rmse_sd"]["median"]
fit = lambda k: R[k]["arms"]["fitted kernel"]["rmse_sd"]["median"]
avg = lambda k, n: min(R[k]["averaged"][n]["raw_rmse_sd"]["median"], R[k]["averaged"][n]["shape_rmse_sd"]["median"])
check(rule("200") < fit("200") and rule("500") < fit("500"), "the rule ahead of the fitted kernel at 200 and 500 Hz")
check(fit("1000") < rule("1000") and fit("1500") < rule("1500"), "the fitted kernel ahead at 1000 and 1500 Hz")
for k in R:  # settled = interval excludes 0, from the per-seed differences
    d = np.array(R[k]["rule_minus_fitted"]["all"]); from scipy import stats
    h = stats.t.ppf(0.975, d.size - 1) * d.std(ddof=1) / math.sqrt(d.size)
    check(abs(d.mean() - h - R[k]["rule_minus_fitted"]["lo"]) < 1e-12, f"interval at {k} Hz recomputed")
check(R["200"]["rule_minus_fitted"]["hi"] < 0 and R["500"]["rule_minus_fitted"]["hi"] < 0, "settled at 200 and 500 Hz (interval below 0)")
check(0 < R["1000"]["rule_minus_fitted"]["lo"] < 0.005, "settled, but only just, at 1000 Hz (each arm scored on what it could know)")
check(R["1000"]["rule_minus_fitted_own_mean"]["lo"] < 0 < R["1000"]["rule_minus_fitted_own_mean"]["hi"], "not settled at 1000 Hz under the first scoring")
check(R["1500"]["rule_minus_fitted"]["lo"] > 0, "settled at 1500 Hz (interval above 0)")
check(all(rule(k) < avg(k, n) for k in claimed for n in ("75", "300", "1200")), "S5c: the rule ahead of the averaged response within 1,200 test inputs")
check(all(rule(k) < avg(k, "4800") for k in ("200", "500", "1000")) and avg("1500", "4800") < rule("1500"), "at 4,800: behind at 200, 500, 1000 Hz, ahead at 1500 Hz")
check(all(R[k]["arms"]["limit: twin runs"]["rmse_sd"]["median"] < rule(k) for k in claimed), "S6")
check(E3["lines"]["E3a_delay"] and E3["lines"]["E3a_add"], "E3a")
check(max(abs(x["rel_gap"]) for p in E3["trains"].values() for x in p.values()) == E3["lines"]["E3b_worst_rel_gap"] > 0.01, "E3b fails as printed")
for phi in ("0.2", "0.5", "0.8"):
    for d, s in E3["paired"][phi].items():
        check(abs(s - (1 - float(phi) * math.exp(-int(d) / 500))) < 1e-12, f"paired share phi {phi}, {d} ms")

print("3b. the one-delay rule recomputed from the filter's phase (not from the program's group delay)")
sys.path.insert(0, CODE)
import systems as S
from scipy import signal
for c in cases:
    t, y = S.template(c["width"])
    pad = int(0.05 * S.FS_FINE); xx = np.concatenate([np.zeros(pad), y, np.zeros(pad)])
    f = np.fft.rfftfreq(xx.size, 1 / S.FS_FINE); fpk = f[1 + np.argmax(np.abs(np.fft.rfft(xx))[1:])]
    df = 0.01
    _, Hh = signal.sosfreqz(S.band_sections(c["lo"], c["order"]), worN=[fpk - df, fpk + df], fs=S.FS_FINE)
    gd = -(np.unwrap(np.angle(Hh))[1] - np.unwrap(np.angle(Hh))[0]) / (2 * np.pi * 2 * df) * 1e6
    if abs(gd - c["one_delay_rule_us"]) > 0.5:
        check(False, f"one-delay rule at order {c['order']}, {c['lo']} Hz, width {c['width']}: {gd:.1f} against {c['one_delay_rule_us']:.1f}")
check(True, "one-delay rule: all 27 within 0.5 µs of the phase slope")
check(E1["lines"]["E1a"] == 26, "E1a counts 26 of 27")

print("4. the convolution lab")
labs = read(ROOT, "src", "learn", "components", "lesson-labs", "systems-reading-flow", "SysLabs.jsx")
inputs = re.search(r"INPUTS = \{ worked: \[([^\]]*)\]", labs).group(1)
resp = re.search(r"RESPONSES = \{ worked: \[([^\]]*)\]", labs).group(1)
x = [float(a) for a in inputs.split(",")]; h = [float(a) for a in resp.split(",")]
check(x == W["convolution"]["x"] and h == W["convolution"]["h"], "the lab's worked example is the page's")
check(np.allclose(np.convolve(x, h), W["convolution"]["y"]), "numpy.convolve gives the page's output")
check(not re.search(r"\[\s*1\s*,\s*0\s*,\s*2\s*\]", labs) and not re.search(r"\[\s*3\s*,\s*2\s*,\s*1\s*\]", labs), "practice 1's inputs and response are not a lab choice")

print("5. bounds on unrounded values")
check(max(abs(R[k]["arms"]["driving-force rule"]["mean_err"]["median"]) for k in R) < 0.01, "'error under 1 %' for the rule's mean")
check(round(E1["lines"]["E1b"]) == 25, "'up to 25 µs' for the same-magnitude arm")
fb = max(abs(c["forward-backward"]["trough_shift_us"]) for c in cases)
check(round(fb) == 30 and fb <= 30 + 1e-9, "'at most 30 µs' for forward-backward (unrounded within)")
late = max(abs(x["late_rel_gap"]) for x in E3["added_100"].values())
check(late * 100 < 0.25, f"late gaps within 0.25 % (largest {100 * late:.3f} %)")

if len(sys.argv) > 1 and os.path.isfile(sys.argv[1]):
    print("6. the built page's text")
    page = open(sys.argv[1], encoding="utf-8").read()
    body, _, practice = page.partition("None of these is answered above")
    fc = W["membrane"]["fc_Hz"]
    must = [f"{fc:.1f} Hz", f"{W['overshoot']['ten_percent_at']:.2f} mV", f"{next(c for c in cases if c['order']==2 and c['lo']==300 and c['width']==0.35)['causal']['depth_kept']:.3f}",
            f"{next(c for c in cases if c['order']==2 and c['lo']==500 and c['width']==0.9)['causal']['deepest_moves_us']/1000:.2f} ms",
            f"{rule('200'):.3f}", f"{fit('1500'):.3f}", f"{R['1000']['rule_minus_fitted']['lo']:.4f}", f"{R['1000']['rule_minus_fitted_own_mean']['lo']:.4f}".replace("-", "−"), "settled, but only just", "0.33, 0.57 and 0.85 ms", "at most 30 µs",
            "every line of E2 held", "that line failed", "It failed"]
    for s in must:
        check(s in body, f"printed: {s}")
    # sources read on 29 December 2026 (findings): Tsodyks & Markram 1997, Figure 1; Yael, Vecht & Bar-Gad 2018
    for s in ("a recovery time constant of 800 ms with a fraction of 0.67 per spike, and 450 ms with 0.55",
              "Tsodyks and Markram 1997, Figure 1", "a 5 Hz wave appears “tens of milliseconds” earlier relative to spikes near 1 kHz",
              "Yael, Vecht and Bar-Gad 2018"):
        check(s in body, f"printed: {s}")
    # the phase drawing's numbers, from the second-order Butterworth high-pass formula, computed again here
    def lead(f, fc):
        r = f / fc
        ph = math.pi - math.atan2(math.sqrt(2) * r, 1 - r * r)
        return 1000 * ph / (2 * math.pi * f), r * r / math.sqrt((1 - r * r) ** 2 + 2 * r * r)
    l5, g5 = lead(5, 2)
    l1k, _ = lead(1000, 2)
    _, H5 = signal.freqs(*signal.butter(2, 2 * 2 * math.pi, "highpass", analog=True), worN=[2 * math.pi * 5])
    check(abs(math.degrees(math.atan2(H5[0].imag, H5[0].real)) - math.degrees(l5 / 1000 * 2 * math.pi * 5)) < 1e-6, "phase formula equals scipy's Butterworth")
    check(f"moved {l5:.1f} ms earlier, keeping {g5:.3f} of its size, while a 1 kHz component is moved {1000 * l1k:.2f} µs" in body, f"printed: phase lead {l5:.1f} ms, gain {g5:.3f}, {1000 * l1k:.2f} µs")
    # the shipped program systems.py, shown on the page, keeps its own marker legend "[source] read in a text"; nothing else may be bare
    check(page.count("[source]") == page.count("[source] read in a text") and "[source]" not in open(os.path.join(os.path.dirname(sys.argv[1]), "labels.json"), encoding="utf-8").read(), "no bare [source] tag")
    check("Not used, because the sites refused" not in page, "the withdrawn not-used note is gone")
    pilot = open(os.path.join(HERE, "pilot_s8d.out"), encoding="utf-8").read()
    check("m1200 RMSE/SD median 0.267" in pilot and "0.267" in body, "the faulty baseline's 0.267 is the pilot's own number")
    for answer in ("6.37", "0.126", "0.564", "3, 2, 7, 4, 2", "1/(1 − 0.8)"):
        check(answer not in body, f"practice answer {answer} absent outside the practice section")
        check(answer in practice, f"practice answer {answer} present in its solution")
    labels = open(os.path.join(os.path.dirname(sys.argv[1]), "labels.json"), encoding="utf-8").read()
    pilot = open(os.path.join(HERE, "pilot_s8d.out"), encoding="utf-8").read()
    check("m1200 RMSE/SD median 0.267" in pilot and "0.267" in body, "the faulty baseline's 0.267 is the pilot's own number")
    for answer in ("6.37", "0.126", "0.564"):
        check(answer not in labels, f"practice answer {answer} absent from labels for screen readers")
    for word in ("Users", "AppData", "reviewer", "coordinator", "manuscript", "first author"):
        check(word not in page, f"word '{word}' absent")
    links = json.loads(open(os.path.join(os.path.dirname(sys.argv[1]), "links.json"), encoding="utf-8").read())
    nav = read(ROOT, "src", "learn", "data", "generated", "navigation.js")
    for l in links:
        if l.startswith("/learn/topic/"):
            check(f'"{l.split("/")[-1]}"' in nav, f"link target exists: {l}")
        elif l.startswith("/learn-code/"):
            check(os.path.isfile(os.path.join(ROOT, "public", l.lstrip("/"))), f"file exists: {l}")

print("\nFAULTS:", len(faults))
for f in faults:
    print("  -", f)
sys.exit(1 if faults else 0)
