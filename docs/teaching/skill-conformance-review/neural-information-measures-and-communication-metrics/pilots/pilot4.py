"""Pilot 4 (design review change 4): program checks, untuned, on pilot seeds.
(a) L9b: the dead-time world (no spike in the bin after a spike): exact timing extra by enumeration, and the
decoder comparison (bin model minus count decoder). (b) L13c: copy-typing when each wrong selection costs k
repair selections (k = 2), against progress per selection 1 - (k + 1)(1 - p)."""
import sys, time, itertools
import numpy as np
from infolib import *
from pilot2 import M, L, words

def loo_bins(s, spk, a=0.5):
    """As pilot2b.py: leave-one-out decoder with one spike probability per bin and signal."""
    n = np.bincount(s, minlength=M).astype(float); S = np.zeros((M, L))
    for m in range(M): S[m] = spk[s == m].sum(0)
    C = np.zeros((M, M))
    for i in range(len(s)):
        Sm = S.copy(); nm = n.copy(); Sm[s[i]] -= spk[i]; nm[s[i]] -= 1
        q = (Sm + a) / (nm[:, None] + 2 * a)
        ll = (spk[i] * np.log(q) + (1 - spk[i]) * np.log(1 - q)).sum(1)
        C[s[i], np.argmax(ll)] += 1
    return C
t0 = time.process_time()
rng = np.random.default_rng(41)
tot = np.linspace(0.5, 6.0, M)
p = 1 - np.exp(-tot[:, None] * np.ones((M, L)) / L)

def word_prob_dead(p):
    out = np.zeros((M, len(words)))
    for j, w in enumerate(words):
        if np.any(w[1:] & w[:-1]): continue
        pr = np.ones(M)
        for b in range(L):
            if b > 0 and w[b - 1] == 1: continue
            pr *= p[:, b] if w[b] else 1 - p[:, b]
        out[:, j] = pr
    return out

pw = word_prob_dead(p)
n1 = words.sum(1)
pc = np.stack([pw[:, n1 == k].sum(1) for k in range(L + 1)], 1)
Iw, Ic = mi_table(pw / M), mi_table(pc / M)
print(f"dead-time world: exact I(words) = {Iw:.4f}, I(count) = {Ic:.4f}, extra = {Iw-Ic:.4f} bits")

def sample_dead(s):
    spk = np.zeros((len(s), L), int)
    for b in range(L):
        ok = np.ones(len(s), bool) if b == 0 else spk[:, b - 1] == 0
        spk[:, b] = ok & (rng.random(len(s)) < p[s, b])
    return spk

for ntr in (10, 20, 40, 80, 160):
    d = []
    for rep in range(30):
        s = np.repeat(np.arange(M), ntr); spk = sample_dead(s)
        Cb = loo_bins(s, spk); Cc = decode_confusion(s, spk.sum(1), M)
        d.append(np.trace(Cb) / len(s) - np.trace(Cc) / len(s))
    d = np.array(d)
    print(f"Ntr {ntr:4d}: decoder difference {d.mean():+.3f} (SD {d.std():.3f}), share above 0 {np.mean(d > 0):.2f}")

# (b) correction cost
def type_k(P, k, letters, rng):
    ok, debt, sel = 0, 0, 0
    while ok < letters:
        sel += 1
        if rng.random() < P:
            if debt > 0: debt -= 1
            else: ok += 1
        else:
            debt += k
    return sel
for P in (0.8, 0.9, 0.95):
    for k in (1, 2):
        sel = type_k(P, k, 8000, rng)
        print(f"p {P:.2f} k {k}: progress per selection {8000/sel:.4f} vs formula {1-(k+1)*(1-P):.4f}")
print(f"processor s: {time.process_time()-t0:.1f}")
