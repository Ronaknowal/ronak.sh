"""python -B check_claims.py : ties the page's numbers and claims to the raw results. Exits 1 on any failure.

1. The data module equals what make_results.py writes from the raw finals (written to a temporary folder).
2. finals.txt equals a fresh `final_run.py judge`; library_route.stdout.txt equals a fresh run; the page's
   two output blocks equal those files.
3. Every listed sentence fragment, built from the raw finals with the page's rounding, stands in the
   rendered page (rendered-page.txt, saved by check_page.mjs in text mode).
4. Every comparison word on the page ("about as often", "hardly moves", "a long way towards", ...) holds
   on the unrounded values, with the bound written here.
5. Sourced arithmetic (Sena's share, the fixed-effect formula) and practice-answer leaks.
6. Sources read on 29 December 2026: their claims on the page, every [source: ...] tied to a listed
   reference, and no stale "not read" note.
Nothing in the repository is rewritten."""
import json, math, os, re, subprocess, sys, tempfile
from statistics import NormalDist
from decimal import Decimal, ROUND_HALF_UP

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "../../../.."))
PROG = os.path.join(ROOT, "public/learn-code/responsible")
PAGE = open(os.path.join(ROOT, "src/learn/data/topics/responsible-research.jsx"), encoding="utf-8").read()
TEXT = open(os.path.join(HERE, "rendered-page.txt"), encoding="utf-8").read()
TEXT1 = re.sub(r"\s+", " ", TEXT)
fails = []


def ok(cond, what):
    print(("ok    " if cond else "FAIL  ") + what)
    if not cond:
        fails.append(what)


env = dict(os.environ, OMP_NUM_THREADS="1")

# 1. data module
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, "r.js")
    subprocess.run([sys.executable, "-B", os.path.join(HERE, "make_results.py"), out], check=True, env=env, capture_output=True)
    ok(open(out, encoding="utf-8").read() == open(os.path.join(ROOT, "src/learn/data/responsible-results.js"), encoding="utf-8").read(),
       "data module equals a fresh make_results.py")

# 2. outputs
judge = subprocess.run([sys.executable, "-B", "final_run.py", "judge"], cwd=PROG, check=True, env=env, capture_output=True, text=True, encoding="utf-8").stdout
finals = open(os.path.join(PROG, "finals.txt"), encoding="utf-8").read()
ok(judge == finals, "finals.txt equals a fresh judge run")
lib = subprocess.run([sys.executable, "-B", "library_route.py"], cwd=PROG, check=True, env=env, capture_output=True, text=True, encoding="utf-8").stdout
libsaved = open(os.path.join(PROG, "library_route.stdout.txt"), encoding="utf-8").read()
ok(lib == libsaved, "library_route.stdout.txt equals a fresh run")
ok("{`" + finals.rstrip("\n") + "`}" in PAGE, "the page's finals block is finals.txt")
ok("{`" + libsaved.rstrip("\n") + "`}" in PAGE, "the page's library block is library_route.stdout.txt")
ok("10 of 10 success lines passed" in finals, "all ten success lines passed")

# raw finals
cells = {}
for tag in ("q025", "q010"):
    for c in json.load(open(os.path.join(PROG, f"finals-{tag}.json")))["cells"]:
        cells[(c["share"], c["bias"], c["chance"], c["empty"])] = c["result"]
C = lambda share, bias, chance, empty=0.0: cells[(share, bias, chance, empty)]
U = lambda c, r: c["0.0"]["go"][r]
R = lambda c, r: c["0.3"]["go"][r]
BAR = lambda c, e: c[e]["bar"]["0.2"]


def fix(v, d):
    """JavaScript's toFixed: the exact binary value, halves rounded up."""
    return str(Decimal(v).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP))


def p3(v):
    s = fix(v, 3)
    return s if v >= 0.9995 else s.replace("0.", ".", 1) if s.startswith("0.") else s


A, S, A10, S10 = C(.25, .16, .1), C(.25, .16, .8), C(.1, .16, .1), C(.1, .16, .8)
B30, S30, B30e, Z0, B07, Nd = C(.25, .3, .1), C(.25, .3, .8), C(.25, .3, .1, .5), C(.25, 0.0, .1), C(.25, .07, .1), C(.25, .16, 1.0)
pair = lambda c, r: f"{p3(U(c, r))} and {p3(R(c, r))}"
sena = 214 / (1359 + 214)

# 3. fragments in the rendered page
frags = [
    f"about {round(A['0.0']['median_published'])} of the 60 reach print, and pooling them sends a treatment that does nothing on to a human study in {p3(U(A, 'pool_published'))} of 2,000 records",
    f"which leaves about one study in {1 / S['0.0']['drawer_studies']:.1f} unpublished (Sena and colleagues estimate about one in {1 / sena:.1f}",
    f"about {round(S['0.0']['median_published'])} reach print and the same useless treatment still goes on in {p3(U(S, 'pool_published'))}",
    f"brings that to {p3(U(A, 'checklist_only'))} and {p3(U(S, 'checklist_only'))}, but it also says go for a real effect of 0.3 SMD only {p3(R(A, 'checklist_only'))} and {p3(R(S, 'checklist_only'))} of the time",
    f"it says go for the real effect {p3(R(A10, 'checklist_only'))} and {p3(R(S10, 'checklist_only'))} of the time",
    f"(adjust by the published bias) says go {pair(S, 'adjust_by_published_bias')} of the time near Sena’s drawer",
    f"At a bias of 0.30 it says go for the useless treatment {p3(U(S30, 'adjust_by_published_bias'))} of the time, while the checklist stays at {p3(U(S30, 'checklist_only'))}",
    f"when half the ticks are empty its false go rises to {p3(U(B30e, 'checklist_only'))}",
    f"pool everything published {pair(A, 'pool_published')} the published studies",
    f"bar tuned where the truth was known (0.20 SMD) {p3(BAR(A, '0.0'))} and {p3(BAR(A, '0.3'))}",
    f"checklist only {pair(A, 'checklist_only')}", f"random pile, checklist size {pair(A, 'random_same_size_as_checklist')}",
    f"registered only {pair(A, 'registered_only')}", f"checklist and registered {pair(A, 'checklist_and_registered')}",
    f"trim and fill (outside its condition here, see Deeper in section 8) {pair(A, 'trim_fill_published')}", f"largest study alone {pair(A, 'largest_study')}",
    f"drawer opened (a policy, not a reader) {pair(A, 'drawer_opened')}", f"limit (not a reader: it reads the simulation) {pair(A, 'limit')}",
    f"adjust by the published bias {pair(S, 'adjust_by_published_bias')} the published studies and Hirst",
    f"checklist only {pair(S, 'checklist_only')}", f"drawer opened (a policy, not a reader) {pair(S, 'drawer_opened')}",
    f"(median {round(S['0.0']['median_published'])} of 60 published)",
    f"the checklist reader at this drawer says {pair(S10, 'checklist_only')}, and the pool {pair(S10, 'pool_published')}",
    f"with no design bias, at one dull result in ten, the pool says go only {p3(U(Z0, 'pool_published'))} of the time",
    f"At that setting it scores {p3(BAR(A, '0.0'))} and {p3(BAR(A, '0.3'))} against the checklist’s {pair(A, 'checklist_only')}; at a bias of 0.30 it says go for the useless treatment {p3(BAR(B30, '0.0'))} of the time, while the checklist stays at {p3(U(B30, 'checklist_only'))}",
    f"Near Sena’s drawer it scores {pair(S, 'adjust_by_published_bias')} at a bias of 0.16 and {pair(S30, 'adjust_by_published_bias')} at 0.30",
    f"it says go for the useless treatment {p3(U(A, 'adjust_by_published_bias'))} of the time even at 0.16. With no drawer at all, every result published, it says {pair(Nd, 'adjust_by_published_bias')}",
    f"its false go rises to {p3(U(B30e, 'checklist_only'))} (from {p3(U(B30, 'checklist_only'))} with honest ticks)",
    f"At a bias of 0.16 it says go for the useless treatment {p3(U(A, 'drawer_opened'))} of the time, against {p3(U(A, 'pool_published'))} for the published pile; at 0.30, {p3(U(B30, 'drawer_opened'))} against {p3(U(B30, 'pool_published'))}. With no design bias it says go only {p3(U(Z0, 'drawer_opened'))} of the time, where the published pile says {p3(U(Z0, 'pool_published'))}",
    f"gives {p3(U(B07, 'drawer_opened'))}, {p3(U(A, 'drawer_opened'))} and {p3(U(B30, 'drawer_opened'))}",
    f"overstates the real effect by {100 * (A['0.3']['mean_pooled_published'] - A['0.3']['mean_drawer_opened']) / A['0.3']['mean_pooled_published']:.1f}% of its own size compared with all studies ({100 * (S['0.3']['mean_pooled_published'] - S['0.3']['mean_drawer_opened']) / S['0.3']['mean_pooled_published']:.1f}% at eight in ten)",
    f"{100 * A['0.0']['drawer_animals']:.1f}% of the animals in our records sit in studies nobody can read, about {round(A['0.0']['drawer_animals'] / sena)} times the share of experiments Sena and colleagues estimate missing ({100 * sena:.1f}%, one in {1 / sena:.1f}); near Sena’s drawer it is {100 * S['0.0']['drawer_animals']:.1f}%",
    f"it said go {pair(A, 'precision_effect_published')} of the time",
    f"With one dull result in ten, most of the studies are there ({100 * A['0.0']['drawer_studies']:.1f}% of them over all records of this setting, against Sena and colleagues’ estimate of about one experiment in {1 / sena:.1f} missing)",
    f"in the drawer (Sena and colleagues estimate about one in {1 / sena:.1f}), the pool",
    f"S2 needed the checklist’s false go at or below .06 and it was {p3(U(A, 'checklist_only'))}, with a 95% Wilson interval that reaches about .070",
]
for f in frags:
    ok(f in TEXT1, "on the page: " + f[:110])

# lab paragraph counts, from the saved records
labs = json.load(open(os.path.join(PROG, "lab_records.json")))
words = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'all eight']
def lab_go(bias, chance):
    g = next(g for g in labs if g["bias"] == bias and g["chance"] == chance)
    return sum(r["readers"]["pool_published"][1] > 0 for r in g["records"] if r["effect"] == 0.0)
ok(f"says go in {words[lab_go(0.3, 0.1)]} of them. Set the bias to 0 and it says go in {words[lab_go(0.0, 0.1)]}" in TEXT1, "lab paragraph counts at chance .1")
ok(f"the pool says go in {words[lab_go(0.16, 0.8)]} of the eight at a bias of 0.16 and in {words[lab_go(0.3, 0.8)]} at 0.30" in TEXT1, "lab paragraph counts at chance .8")
demo = next(r for g in labs if g["bias"] == 0.16 and g["chance"] == 0.1 for r in g["records"] if r["effect"] == 0.0 and r["run"] == 0)
ok(f"{sum(demo['pub'])} of 60 studies published" in TEXT1 and f"pool of the {sum(demo['pub'])} published" in TEXT1, "drawing and lab show the first record's published count")

# 4. comparison words, unrounded
ok(abs(U(S, "pool_published") - U(A, "pool_published")) <= 0.02, "'about as often as at one in ten': difference <= .02")
ck = [U(C(.25, b, .1), "checklist_only") for b in (0.0, .07, .16, .3)]
ok(max(ck) - min(ck) <= 0.03, f"'the checklist's square hardly moves': spread {max(ck) - min(ck):.4f} <= .03")
ok(max(R(A10, "checklist_only"), R(S10, "checklist_only")) <= 0.25, "'a long way towards saying no': share .10 true go <= .25")
ok(R(S, "adjust_by_published_bias") - R(S, "checklist_only") >= 0.3 and U(S, "adjust_by_published_bias") <= 0.06, "'far better than the checklist' near Sena's drawer")
ok(U(A, "largest_study") > U(A, "checklist_only") and R(A, "largest_study") < R(A, "pool_published") - 0.3, "'largest study alone is a poor reader'")
ok(U(A, "pool_published") - U(A, "trim_fill_published") <= 0.06, "'trim and fill moves little': within .06 of the pool")
ok(U(A, "drawer_opened") >= U(A, "pool_published") and U(B30, "drawer_opened") >= U(B30, "pool_published"), "'with design bias it makes the wrong answer surer' at .16 and .30")
ok(U(Z0, "drawer_opened") < U(Z0, "pool_published"), "'cures the drawer' with no design bias")
ok(R(A, "checklist_and_registered") <= 0.15, "'leave almost nothing to read': true go <= .15")
ok(U(S, "pool_published") > 0.3, "'More studies did not help' near Sena's drawer the pool still says go > .3")
ok(S["0.0"]["drawer_studies"] < A["0.0"]["drawer_studies"] / 3, "'far fewer hollow marks' at eight in ten")
ok(4.5 <= A["0.0"]["drawer_animals"] / sena <= 5.5, "'about five times' Sena's share")
ok(R(A, "checklist_only") < R(A, "pool_published") / 2, "'the price of most real effects'")

k = A["0.0"]["go_count"]["checklist_only"]
z = 1.959963984540054; ph = k / 2000; d = 1 + z * z / 2000
upper = (ph + z * z / 4000) / d + z * math.sqrt(ph * (1 - ph) / 2000 + z * z / (4 * 2000 ** 2)) / d
ok(abs(upper - 0.070) < 0.001, f"S2's Wilson upper end {upper:.4f} is 'about .070'")
labels = open(os.path.join(HERE, "rendered-labels.txt"), encoding="utf-8").read()
ok("only a person can say" not in labels and not re.search(r"\bnotices?\b|\bsense\b|tingl", labels), "no drawing label answers practice 5(c)")

# 5. sourced arithmetic and the formula
ok(f"{1 / sena:.1f}" == "7.4" and f"{100 * sena:.1f}" == "13.6", "Sena: 214 of 1,573 is one in 7.4, 13.6%")
for b, shown in ((0.07, ".121"), (0.16, ".436"), (0.30, ".921")):
    v = NormalDist().cdf(0.75 * b * math.sqrt(7.5 * 60 / 2) - 1.959964)
    ok(p3(v) == shown and shown in TEXT1, f"formula at bias {b}: {v:.4f} printed {shown}")
ok("about .121, .436 and .921 for biases of 0.07, 0.16 and 0.30" in TEXT1, "formula sentence")

# practice leaks: answers must not stand outside the practice section
body = TEXT1.split("Practice All six")[0]
for leak in ["60 × .25 × .2", "3 studies", "one record in six or seven", "Ruritania", "first half of gestation", "silence is not permission"]:
    ok(leak not in body, f"practice answer not in the body: {leak}")
labstates = ""
for f in os.listdir(HERE):
    if f.startswith("lab-states-"):
        labstates += open(os.path.join(HERE, f), encoding="utf-8").read()
ok("smallest" not in labstates.lower() and "lowest bar" not in labstates.lower(), "no lab state names a smallest bar")

# 6. Sources read on 29 December 2026 (full pass): each claim stands on the page in the wording read,
#    each [source: ...] names a reference that exists, and no reader-facing "not read" note is left
#    for a text that has now been read.
read_now = [
    "“any live, vertebrate animal used or intended for use in research, research training, experimentation, or biological testing”",  # PHS Policy III
    "binds only work that the Public Health Service, which includes the National Institutes of Health, conducts or funds",
    "“through intervention or interaction with the individual”",  # 45 CFR 46.102(e)(1)(i)
    "“identifiable private information or identifiable biospecimens”",  # 46.102(e)(1)(ii)
    "“lawful if done with appropriate consent”",  # HTA 2004 s.1(1)
    "“is not in possession, and not likely to come into possession, of information from which the person … can be identified”",  # s.1(9)
    "“is remote for the foreseeable future”",  # NASEM 2021 Finding II.1
    "“are not considered sufficient to determine whether organoids may be conscious or feel pain”",  # Finding IV.1
    "live non-human vertebrates, including independently feeding larval forms and mammalian foetuses in the last third of development, and live cephalopods",  # Directive Art 1(3)
    "“the final goal of full replacement”",  # Directive recital 10
    "inserted from 1 January 2013",  # ASPA s.2A, S.I. 2012/3039
]
for f in read_now:
    ok(f in TEXT1, "read 29 Dec, on the page: " + f[:90])
ok("[source]" not in TEXT1, "no bare [source] on the page")
refs = set(re.findall(r'<li id="ref-([a-z0-9]+)"', PAGE))
FIGS = open(os.path.join(ROOT, "src/learn/components/lesson-labs/responsible-reading-flow/ResponsibleFigures.jsx"), encoding="utf-8").read()
cited = set(re.findall(r'href="#ref-([a-z0-9]+)"', PAGE + FIGS)) | set(re.findall(r'<Src id="([a-z0-9]+)"', PAGE))
ok(cited <= refs, f"every [source: ...] names a listed reference (missing: {sorted(cited - refs)})")
ok(refs <= cited, f"every listed reference with an id is cited at a claim (uncited: {sorted(refs - cited)})")
for stale in ["which may cover these animals", "other US rules, which we have not read", "we have not read the US federal rule", "Not read (refused", "as quoted by the HRA"]:
    ok(stale not in TEXT1, "stale not-read note gone: " + stale)
ok("Directive 2010/63/EU, Art 1(3)" in labels and "PHS Policy, section III" in labels, "the coverage drawing's rows are rendered")

print(f"\n{len(fails)} failures")
sys.exit(1 if fails else 0)
