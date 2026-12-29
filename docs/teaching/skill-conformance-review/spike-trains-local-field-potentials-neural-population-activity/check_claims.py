"""Ties the numbers the page prints in its prose to the programs' saved results.

    python -B docs/teaching/skill-conformance-review/spike-trains-local-field-potentials-neural-population-activity/check_claims.py [page-text.txt]

The page text is the rendered text of the built page (check_page.mjs writes it in "text" mode;
the default is rendered-page.txt in this folder). Each claim names a few words of its sentence and
the value that must follow within a short distance; the value is recomputed here from
public/learn-code/spike-trains/*.json and the practice program's output, not read from the page's
own code. It also checks that src/learn/data/spike-trains-results.js equals what make_results.py
would write, and that every line the page calls failed failed. Exits 1 on any mismatch. Writes nothing."""
import json, math, os, sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
P = os.path.join(ROOT, "public", "learn-code", "spike-trains")
text_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "rendered-page.txt")
page = " ".join(open(text_path, encoding="utf-8").read().split())
load = lambda n: json.load(open(os.path.join(P, n), encoding="utf-8"))
F, FD, ST, POP = load("finals.json"), load("field.json"), load("stats.json"), load("population.json")
K, B, S = F["kernel"], F["bins"], F["settings"]
PRACTICE = open(os.path.join(HERE, "check_practice.stdout.txt"), encoding="utf-8").read()
KINDS, NS = ["poisson", "dead", "regular", "bursty", "gain"], [5, 20, 80]

fails, count = [], 0


def fx(v, d):
    return f"{v:.{d}f}".replace("-", "−")


def sg(v, d=3):
    return f"{0:.{d}f}" if abs(v) < 0.5 * 10 ** -d else ("−" if v < 0 else "+") + f"{abs(v):.{d}f}"


def iv(x, d=3):
    return f"{sg(x['mean'], d)} [{sg(x['low'], d)}, {sg(x['high'], d)}]"


def pct(v):
    r = round(100 * v)
    return ("+" if r > 0 else "−" if r < 0 else "") + f"{abs(r)} %"


def claim(context, value, reach=300):
    global count
    count += 1
    i = page.find(context)
    if i < 0:
        fails.append(f"context not found: {context!r}")
        return
    if value not in page[i:i + len(context) + reach]:
        fails.append(f"{context!r}: expected {value!r} near it, found {page[i:i + len(context) + reach]!r}")


k = lambda kind, n: K[f"{kind}|{n}"]
b = lambda kind, n: B[f"{kind}|{n}"]
med = lambda c, a: fx(c[a]["median"], 2)

# opening
claim("with 5 trials its error was", med(k("regular", 5), "poisson_cost"))
claim("against", med(k("regular", 5), "cross_trial"), 400)
claim("smoothed too much (with 5 trials its error was", med(k("bursty", 5), "poisson_cost"), 400)
claim("they did not (", med(k("regular", 80), "poisson_cost"))
claim("they did not (", med(k("regular", 80), "cross_trial"))
flats = [b(kd, n)["flat"]["median"] for kd in KINDS for n in NS]
claim("one number for the whole trial, had", fx(min(flats), 2))
claim("one number for the whole trial, had", fx(max(flats), 2))
claim("fitted on two earlier simulated worlds,", f"{S['k']['scaled_c_ms']:.1f} ms × (trials ÷ 20)−{S['k']['scaled_e']:g}")
scaled_best = all(k(kd, n)["hand_scaled"]["median"] <= min(k(kd, n)["cross_trial"]["median"], k(kd, n)["poisson_cost"]["median"]) + 0.005 for kd in KINDS for n in NS)
claim("(trials ÷ 20)", "came within 0.005 of the better data-driven choice in every case we ran" if scaled_best else "close to the better")
claim("in every case we ran.", "We saw that only after the finals, it was not one of the eight results we had fixed beforehand, and it is untested on a rate that changes on another timescale", 200)
ex = max(((k(kd, n)["hand_scaled"]["median"] - min(k(kd, n)["cross_trial"]["median"], k(kd, n)["poisson_cost"]["median"]), kd, n) for kd in KINDS for n in NS))
KN = {"poisson": "Poisson", "dead": "dead time 2 ms", "regular": "regular (shape 4)", "bursty": "bursty (shape 0.5)", "gain": "gain per trial (CV 0.3)"}
claim("(at worst", f"{ex[0]:.3f} above it, {KN[ex[1]]} with {ex[2]} trials, before rounding). We noticed this only after the finals; it was not one of the eight lines", 200)
claim("A one-line rule fitted on earlier recordings of the same kind came within 0.005", "we saw that only after the finals, it was not one of our eight lines, and it is untested on a rate that changes on another timescale", 220)

# sections 3 to 5
claim("reaches half way, after", "20.8 ms")
claim("with the mean interval written as", fx(1 - 0.002 * 20, 3), 120)
claim("Gamma shape 0.5 gives CV", fx(1 / math.sqrt(0.5), 3))
claim(", which is 2", fx(1 + 20 * 0.09, 2), 20)
claim("for gamma intervals of shape", f"({fx(3 / 9, 3)} and {fx(1.5, 3)})", 120)

# section 6
bf = F["brute"]
gap = max(abs(bf["printed_poisson"] - bf["program_poisson"]) / abs(bf["printed_poisson"]), abs(bf["printed_cross"] - bf["program_cross"]) / abs(bf["printed_cross"]))
claim("agreed with the program within", f"{100 * gap:.1f} %")
for kd in ["regular", "bursty", "poisson"]:
    for s in [10, 20, 40]:
        u = F["unbiased"][f"{kd}|{s}"]
        claim(f"{fx(u['error'][0], 1)} ± {fx(u['error'][1], 1)}", f"{fx(u['poisson_cost'][0], 1)} ± {fx(u['poisson_cost'][1], 1)}", 120)
claim("fitted on worlds 1 and 2:", f"{S['k']['tuned_ms']:g} ms for kernels, {S['b']['tuned_ms']:g} ms for bars")
claim("chose twice the best width with 5 trials (", f"{k('regular', 5)['pick_P']:g} against {k('regular', 5)['pick_O']:g} ms) and lost {iv(k('regular', 5)['diff_P_minus_X'])}")
claim("on bursty trains it chose a third (", f"{k('bursty', 5)['pick_P']:g} against {k('bursty', 5)['pick_O']:g} ms) and lost {iv(k('bursty', 5)['diff_P_minus_X'])}")
claim("still lost", f"{iv(k('regular', 80)['diff_P_minus_X'])} on regular and {iv(k('bursty', 80)['diff_P_minus_X'])} on bursty")
h5 = [k(kd, 5)["hand_fixed"]["median"] for kd in KINDS]
h80 = [k(kd, 80)["hand_fixed"]["median"] for kd in KINDS]
claim("The fixed 20 ms kernel was", f"{fx(min(h5), 2)} to {fx(max(h5), 2)} times the best at 5 trials and {fx(min(h80), 2)} to {fx(max(h80), 2)} at 80")
claim("The flat line was at least", fx(min(flats), 2))
cw = max(k(kd, n)["cross_trial"]["median"] for kd in KINDS for n in NS)
claim("its median within", fx(cw - 1, 2))
claim("with 20 trials it lost", iv(b("bursty", 20)["diff_P_minus_X"]))
claim("bursty five-trial data sets", "", 0)
claim("cross-trial cost picked the longest kernel in", f"{round(400 * k('bursty', 5)['longest_pick_share']['X'])} of the 400 bursty")
claim("Our best widths on Poisson trains fell from", f"{k('poisson', 5)['pick_O']:g} to {k('poisson', 80)['pick_O']:g} ms")
claim("a factor of", f"{k('poisson', 80)['pick_O'] / k('poisson', 5)['pick_O']:.2f} where 16")
claim("That is a steeper fall than the rule predicts", "We did not test which.", 260)

# the CV-against-LV drawing: recompute from its hand-placed times
tt = [0, 40, 190, 250, 300, 318, 330, 348, 352, 375, 384, 410, 416, 440, 447, 470, 480, 500, 640, 700, 890, 960]
II = [b_ - a_ for a_, b_ in zip(tt, tt[1:])]
mI = sum(II) / len(II)
cv_ = math.sqrt(sum((v - mI) ** 2 for v in II) / len(II)) / mI
lv_ = 3 / (len(II) - 1) * sum(((a_ - b_) / (a_ + b_)) ** 2 for a_, b_ in zip(II, II[1:]))
claim("so CV comes out at", fx(cv_, 2), 20)
claim("here the bright pair,", f"{II[5]} and {II[6]} ms", 20)
claim("relative to their sum,", fx(((II[5] - II[6]) / (II[5] + II[6])) ** 2, 2), 20)
claim("over all pairs of this short train LV is", fx(lv_, 2), 20)
claim("Twenty-one intervals", "", 0)
count += 1
if len(II) != 21:
    fails.append("the drawing's train does not have 21 intervals")
claim("0.30 to 0.85 ms from trough to peak", "gets 0.33 ms", 160)

# section 7
A, Bs, C = FD["scenarios"]["A"], FD["scenarios"]["B"], FD["scenarios"]["C"]
claim("raised both: the field by", pct(A["field"]))
claim("together raised the field by", pct(Bs["field"]))
claim("inhibition’s factor, ×", f"{FD['f_inh']:g}")
claim("On the final runs the rate fell by", pct(Bs["rate"]).replace("−", ""))
claim("unchanged raised the rate by", pct(C["rate"]).replace("+", ""))
claim("left the field where it was (", pct(C["field"]))

# section 8
claim("The top panel is the raster of", str(len(POP["spikes_ms"])))
claim("At 10 ms,", f"{len(POP['volley_cells'])} cells")
claim("strays up to", f"{POP['ramp']['max_abs_mean_minus_exact']:.1f} Hz")

# lines: the page says L4, L5, L7, L8 failed; check that exactly those failed
failed = [l["line"] for l in F["lines"] if not l["passed"]] + ([] if FD["lines"]["L8"] else ["L8"])
words = [f"line {l[1:]}" for l in failed]
claim("Our eight lines:", f"{8 - len(failed)} passed; {', '.join(words[:-1])} and {words[-1]} failed")
# the eight lines and their thresholds, as finals.py and field.py judge them
for ctx, v in [("regular trains, kernels, 5 and 20 trials:", "interval lies above 0, and the Poisson-based pick is wider"),
               ("bursty trains, kernels, 5 and 20 trials:", "Poisson-based pick is narrower"),
               ("Poisson and dead-time trains, kernels, 5, 20 and 80 trials:", "within ±0.05 and its interval inside ±0.08"),
               ("every kind, kernels, 80 trials:", "within ±0.05"),
               ("the fixed 20 ms kernel at 80 trials:", "at least 1.25 times"),
               ("the flat line: at least", "1.5 times"),
               ("bursty trains, bars, 20 trials:", "interval lies above 0"),
               ("the field model: in scenario B", "at least 50 % while the output rate stays within ±10 %; in scenario C the rate rises by at least 30 % while the field stays within ±5 %")]:
    claim(ctx, v, 260)
src = {n: open(os.path.join(P, n), encoding="utf-8").read() for n in ["finals.py", "field.py"]}
for frag in ["abs(d['mean']) < 0.05 and d['low'] > -0.08 and d['high'] < 0.08", "min(vals) >= 1.25", "min(vals) >= 1.5", "d['low'] > 0"]:
    count += 1
    if frag not in src["finals.py"]:
        fails.append(f"threshold {frag!r} not in finals.py")
for frag in ["['field'] >= 0.5", "['rate']) <= 0.10", "['rate'] >= 0.30", "['field']) <= 0.05"]:
    count += 1
    if frag not in src["field.py"]:
        fails.append(f"threshold {frag!r} not in field.py")
claim("the same held with a trial gain,", "which no line covered", 30)
for name in ["Line 4 failed", "line 5 failed", "line 7 failed", "line 8 failed"]:
    claim(name, "", 0)
if sorted(failed) != ["L4", "L5", "L7", "L8"]:
    fails.append(f"failed lines in the results {failed} differ from those the page names")

# practice solutions against the practice program
for v in ["0.667", "0.889", "0.9325", "0.916", "0.924", "27.7", "0.713", "2.247", "2.048", "1.033", "0.5613", "0.9978", "40 of 40", "220, 480", "26, 26, 25", "0.80 / 3.10"]:
    count += 1
    if v not in PRACTICE:
        fails.append(f"practice value {v} not in check_practice.stdout.txt")
for ctx, v in [("CV = 1 − 40/120 =", "0.667"), ("CV = 1 − 0.0015 × 45 =", "0.9325"), ("40 ln 2 =", "27.7"), ("1 − e^(−50/40) =", "0.713"), ("A simulation that keeps the straddling intervals gave", "2.05"), ("the pairs carry", "0.5613")]:
    claim(ctx, v, 60)

# the generated data file equals the programs' output
gen = open(os.path.join(ROOT, "src", "learn", "data", "spike-trains-results.js"), encoding="utf-8").read()
want = json.dumps({"finals": F, "field": FD, "stats": ST, "population": POP}, separators=(",", ":"))
count += 1
if want not in gen:
    fails.append("spike-trains-results.js differs from the programs' JSON files (run make_results.py)")

# full pass (29 Dec 2026): Henze et al. 2000 and Shimazaki & Shinomoto 2010, read
claim("spikes larger than 60 µV came from cells within about", "50 µm of the tip, and beyond about 140 µm no spike could be told from noise, a cylinder that holds about 1,100 neurons, of which about 120 to 140 lie within 50 µm [source: Henze et al. 2000]")
claim("is the kernel cost that Shimazaki and Shinomoto themselves published, their equation 10,", "[source: Shimazaki and Shinomoto 2010, equation 10]")
count += 1
if "which we wrote from the same logic as the published bin method [ours]" in page:
    fails.append("the Poisson-based kernel cost is still marked [ours]")
count += 1
if page.count("[source]") != 1:
    fails.append(f"bare [source] tags outside the legend: {page.count('[source]') - 1}")
print(f"{count} claims checked, {len(fails)} failed")
for f in fails:
    print("FAIL", f)
sys.exit(1 if fails else 0)
