# Sections 6 to 8: every number is built from results.json and must stand on the page. Run by check_claims.py.
f2 = lambda v: f"{v + 1e-9:.2f}"
def span(d, sign=""):
    m, lo, hi = interval(d); return f"{f2(lo)} to {f2(hi)}"
holes, fam, twin = "holes few", "family few", "twin"
r = lambda n, k: c(f"reach {n}", k)
for d in (r(60, holes) - r(0, holes), r(60, fam) - r(180, fam), r(0, twin) - r(60, twin)):
    need("+" + f2(d.mean()), span(d))
assert (r(0, holes) <= .55).sum() == 8 and (r(60, holes) <= .55).sum() == 1 and (c("longer 60", holes) <= .55).sum() == 0
assert min(r(90, fam).min(), r(30, fam).min(), r(60, fam).min(), r(0, fam).min()) > .99
assert all((r(n, holes) <= .55).sum() == 0 for n in (30, 90, 120, 180)) and all((r(n, "dropped") == 0).all() for n in R["reaches"])
print("180:", r(180, fam).mean(), r(180, "family linear").mean(), " twin at 0, 60:", r(0, twin).mean(), r(60, twin).mean())
d = c("longer 60", holes) - c("longer 0", holes); need(f"{f2(d.mean())} ({span(d)})", f"with {f2(c('longer 0', holes).mean())} at 0 and {f2(c('longer 60', holes).mean())} at 60")
for title, n in (("untrained encoder", "untrained"), ("views, dial at 0", "reach 0"), ("views, dial at 60", "reach 60"), ("raw pixels", "pixels"), ("hand-made: ring", "ring waves"), ("hand-made: six measurements", "description")):
    need(" ".join([title] + [f2(c(n, k).mean()) for k in (holes, fam, twin)]))
few = {k: np.array(v) for k, v in R["few"].items()}
a = (few["probe"] - few["scratch first try"]).mean(1); need("%.3f (%.3f to %.3f)" % interval(a))
b = (few["probe"] - few["scratch searched"]).mean(1); print("probe minus searched", interval(b)); need("-0.02 (-0.08 to 0.05)")
for k in ("scratch first try", "probe", "scratch searched", "tuned searched"): need(f2(few[k].mean())); print(k, few[k].mean())
C = R["collapse"]; g = lambda n, k: np.array([x[k] for x in C[n]])
zero = [x["zero from"] for x in C["plain"]]; assert sum(z is not None for z in zero) == 8 and max(z for z in zero if z is not None) < 25
assert g("plain", "z spread").max() < .00085 and (g("plain", "z spread") == 0).sum() == 8 and g("plain", "z rank").max() < 2.05
need(f"spread of h {f2(g('untrained', 'spread').mean())} {f2(g('plain', 'spread').mean())} {f2(g('leaky', 'spread').mean())}")
need("effective rank of h %.0f %.0f %.0f" % tuple(g(n, "rank").mean() for n in ("untrained", "plain", "leaky")))
for t, k in (("holes, few labels, from h", holes), ("colour, few labels, from h", fam)): need(t + " " + " ".join(f2(g(n, k).mean()) for n in ("untrained", "plain", "leaky")))
print("z untrained", g("untrained", "z spread").mean(), g("untrained", "z rank").mean(), "leaky", g("leaky", "z spread").mean(), g("leaky", "z rank").mean(), "double", max(g("plain", "double").max(), g("leaky", "double").max()))
print("coins", R["coins"] if len(str(R["coins"])) < 300 else list(R["coins"]) if isinstance(R["coins"], dict) else type(R["coins"]))
assert all((g(n, "h moving") == 32).all() for n in C)
need("of 32 32 32 32"); u, o, l = (g(n, "h open") for n in ("untrained", "plain", "leaky"))
assert sorted(o)[:8] == [0] * 8 and sorted(o)[8:] == [1, 2]; need(f"{u.min()} to {u.max()}", f"{l.min()} to {l.max()}")
d = g("untrained", fam) - g("leaky", fam); need(f"{f2(d.mean())} ({span(d)})")
assert interval(g("plain", fam) - g("untrained", fam))[1] < 0 < interval(g("plain", fam) - g("untrained", fam))[2]

# Added in the corrections of closing round 1
k0 = lambda k: np.array([x[k] for x in R["coins"]["reach 0"]])
need("%.3f of cases" % k0("by photograph 1").mean(), "said %.3f" % k0("by photograph forecast").mean(), "%.3f (interval of the difference from a half: %.3f to %.3f)" % (k0("by button 1").mean(), *interval(k0("by button 1") - .5)[1:]))
for d, least in ((r(60, holes) - r(0, holes), .10), (r(60, fam) - r(180, fam), .10), (r(0, twin) - r(60, twin), .05)): assert interval(d)[1] > least
need("over 0.10 for the operator and the dyer, over 0.05 for the coat owner")
gap = {}
for line in open("tune.stdout.txt", encoding="utf8"):
    m = re.match(r"tin (\d+)  reach +(\d+)  2400 steps .* holes ([\d.]+)", line)
    if m: gap.setdefault(m[1], {})[m[2]] = float(m[3])
gap = [v["60"] - v["0"] for v in gap.values()]; print("tuning gaps at 2,400 steps", gap)
need("(%.3f and %.3f)" % tuple(gap[:2]), "(%.3f)" % gap[2])
need("spread of z" + f2(g("untrained", "z spread").mean()), "from %s to %s and %s" % tuple(f2(g(n, "holes linear").mean()) for n in ("untrained", "plain", "leaky")))
for n in ("plain", "leaky"): assert interval(g(n, "holes linear") - g("untrained", "holes linear"))[2] < 0
need("0.18 with the usual ReLU and 0.14 with the leaky one, after 0.43")
if len(sys.argv) > 2:                               # folder with the saved features: too large to ship
    sd = lambda f: np.load(os.path.join(sys.argv[2], f + ".npz"))["test"].std(1)
    weak = (sd("agree-leaky") / sd("untrained")).min(1); print("weakest feature, leaky head", weak.min(), weak.max()); need("only %.0f%% to %.0f%%" % (100 * weak.min(), 100 * weak.max()))
gain = r(0, twin).mean() - c("untrained", twin).mean(); assert all((r(n, twin).mean() - c("untrained", twin).mean()) < .5 * gain for n in (30, 60, 90))
for n, name in (("pixels", "raw pixels"), ("untrained", "untrained"), ("views: moved", "views: moved"), ("views: moved, half turn", "views: moved and half turned")):
    cells = [name]
    for k in ("all", "near", "few", "6 or 9"):
        v = col(n, k); cells.append("%.3f" % v.mean() + ("" if np.ptp(v) == 0 else " (%.3f to %.3f)" % (v.min(), v.max())))
    need(" ".join(cells))
def points(a, b, k):
    m, lo, hi = interval(col(a, k) - col(b, k)); return 100 * m, 100 * lo, 100 * hi
print("digits, points:", points("views: moved", "untrained", "few"), points("views: moved", "views: moved, half turn", "6 or 9"))
need("%.1f to %.1f points" % points("views: moved", "untrained", "few")[1:], "(%.1f to %.1f)" % points("views: moved", "views: moved, half turn", "6 or 9")[1:])
need("(difference %.1f to %.1f points)" % points("views: moved", "pixels", "few")[1:])
