"""Before anything else: the label-free rival on tuning world 901, checked with these programs.
Counted table started from all past, the shop's 200 unsorted notes labelled by the table itself, zero sorted bags."""
import sys, time
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import shops, tables

SEED = 901
t0 = time.process_time()
chain = shops.Chain(SEED, styles=3)
past = chain.past_shops()
books = [shops.book(p, SEED, 500) for p in past]
pooled = sum(tables.counts_by_destination(c, d) for c, d in books)
past_freq = [shops.frequencies(c).mean(0) for c, _ in books]
past_tog = [tables.together(c) for c, _ in books]
setB = chain.new_shops(6, first=200)
setN = chain.new_shops(6, first=300, style=None)
zero = np.zeros((shops.C, shops.V))
for name, group in (("B", setB), ("N", setN)):
    for sm, n0 in ((.01, 300.), (.1, 3.), (.1, 30.), (.003, 30.)):
        plain, selfl = [], []
        for s in group:
            exam = shops.book(s, SEED, 800, part=1)
            notes = shops.book(s, SEED, 200, part=2)[0]
            plain.append(tables.table_accuracy(tables.counted_table(zero, sm, pooled, n0), exam))
            selfl.append(tables.table_accuracy(tables.counted_table(zero, sm, pooled, n0, notes), exam))
        print(f"set {name} smoothing {sm} n0 {n0}: from all past {np.mean(plain):.3f}   self-labelled {np.mean(selfl):.3f}   per shop " + " ".join(f"{v:.3f}" for v in selfl))
hit_w = hit_t = trad_w = trad_t = 0
for s in setB:
    notes = shops.book(s, SEED, 200, part=2)[0]
    f = shops.frequencies(notes).mean(0)
    tg = tables.together(notes)
    w = int(np.argmax([tables.shared_writing(f, q) for q in past_freq]))
    t = int(np.argmax([tables.standing_together(tg, q) for q in past_tog]))
    hit_w += past[w].style == s.style; hit_t += past[t].style == s.style
    trad_w += past[w].tradition == s.tradition; trad_t += past[t].tradition == s.tradition
print(f"closest by shared writing: tradition {trad_w}/6, style {hit_w}/6;  by standing together: tradition {trad_t}/6, style {hit_t}/6")
try:
    import psutil
    print(f"peak memory {psutil.Process().memory_info().peak_wset / 1e6:.0f} MB")
except Exception as e:
    print("psutil not available:", e)
print(f"processor time {time.process_time() - t0:.1f} s")
