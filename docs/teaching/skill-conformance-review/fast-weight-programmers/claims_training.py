# read by check_claims.py: the numbers of the trained writers
even = res["dials picked for each number of pairs"]
mid = lambda w, n: even[w][str(n)]["interval"][0]
for name, w in (("adding", "adding"), ("correcting", "correcting"), ("notebook, by likeness", "notebook")):
    has(row(name, *(f(mid(w, n)) for n in K)))
lo, hi = even["correcting"]["16"]["interval"][1:]
true("both ends", f"{lo:.4f}" == f"{hi:.4f}" == "0.1178"); has(f"the two miss {res['raw voices']['correcting']:.3f} and {res['raw voices']['adding']:.3f}")
d_ = res["dials"]["correcting"]["dial"]; has(f"the strength came out between {min(d_):.3f} and {max(d_):.3f}")
true("round below .03", max(res["largest error of roundness"]) < .03)
mv = res["moved microphones"]; t_ = [sum(v) / 10 for v in mv["trained"]]
has(f"At home they miss {t_[0]:.2f}. With bleed 0.3 it is {t_[1]:.2f}", f"no training at all ({mv['raw'][1]:.2f})", f"With no bleed it is {t_[2]:.2f} against {mv['raw'][2]:.2f}", f"worse than silence: {t_[3]:.2f} and {t_[4]:.2f}", f"The exact inverse for 0.6 does the same, {mv['exact'][2]:.2f} without bleed")
nb = res["trained without bleed"]; has(f"They miss {sum(nb['writer'])/3:.3f}, exactly like raw voices"); true("null case", all(abs(v - nb["raw"]) < .0005 for v in nb["writer"]))
def noisy(b, k, d=8):
    e = 1.0
    for _ in range(k): e = e * (1 - (2 * b - b * b) / d) + b * b / (d - 2)
    return e
has(f"than silence: {noisy(1, 1):.2f} after one pair, {noisy(1, 8):.2f} after eight", f"at 0.3 it misses {noisy(.3, 8):.2f} after eight")
true("0.2 and 0.3 better from the first pair on with noise, slower without", all(noisy(b, k) < noisy(1, k) and 1 - (2*b - b*b)/8 > 1 - 1/8 for b in (.2, .3) for k in range(1, 65)))
true("even treatment keeps the order of section 6", all(mid("notebook", n) < mid("adding", n) and mid("correcting", n) < mid("notebook", n) for n in K))
true("success 1", all(abs(v - .304) < .01 for v in res["adding"]["16"]["writers"])); true("success 2", all(abs(v - .118) < .01 for v in res["correcting"]["16"]["writers"]))
true("success 4", all(v > mv["raw"][2] for v in mv["trained"][2])); true("64,000 evenings", res["chosen"]["steps"] * 64 == 64000)
true("trained worse than raw at every move", all(min(a) > b for a, b in zip(mv["trained"][1:], mv["raw"][1:])))
true("dials as trained: adding and correcting the same", all(abs(res[w][str(n)]["interval"][0] - mid(w, n)) < .001 for w in ("adding", "correcting") for n in K))
has(f"would miss {res['notebook']['4']['interval'][0]:.3f} after 4")
