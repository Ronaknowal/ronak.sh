"""Independent check of the section 6 information-curve drawing (M56): run the
finite two-codeword bottleneck from the informative start to convergence for
beta in 0..12 and report (R, T). Mirrors bottleneckConverged in
src/learn/data/mutual-information-models.js. Run with python -B."""
import json, math, pathlib

LN2 = math.log(2)
px = [.25] * 4
label = .1
pyx = [[1 - label, label], [1 - label, label], [label, 1 - label], [label, 1 - label]]


def kl(p, q):
    return sum(a * (math.log(a) - math.log(b)) for a, b in zip(p, q) if a > 0)


def state(enc):
    pz = [sum(px[x] * enc[x][z] for x in range(4)) for z in range(2)]
    dec = [[sum(px[x] * enc[x][z] * pyx[x][y] for x in range(4)) / pz[z] if pz[z] > 0 else .5 for y in range(2)] for z in range(2)]
    rate = sum(px[x] * enc[x][z] * (math.log(enc[x][z]) - math.log(pz[z])) for x in range(4) for z in range(2) if enc[x][z] > 0) / LN2
    py = [sum(px[x] * pyx[x][y] for x in range(4)) for y in range(2)]
    rel = sum(pz[z] * dec[z][y] * (math.log(dec[z][y]) - math.log(py[y])) for z in range(2) for y in range(2) if pz[z] > 0 and dec[z][y] > 0) / LN2
    return pz, dec, rate, rel


def converge(beta, max_steps=5000, tol=1e-12):
    enc = [[.8, .2], [.6, .4], [.3, .7], [.2, .8]]
    for step in range(1, max_steps + 1):
        pz, dec, _, _ = state(enc)
        new = []
        for x in range(4):
            logw = [math.log(pz[z]) - beta * kl(pyx[x], dec[z]) if pz[z] > 0 else -math.inf for z in range(2)]
            m = max(logw); w = [math.exp(v - m) for v in logw]; t = sum(w)
            new.append([v / t for v in w])
        change = max(abs(a - b) for r, s in zip(new, enc) for a, b in zip(r, s))
        enc = new
        if change < tol:
            break
    _, _, rate, rel = state(enc)
    return dict(beta=beta, steps=step, rate=rate, relevance=rel, objective=rate - beta * rel)


if __name__ == '__main__':
    betas = [i / 4 for i in range(0, 49)]
    rows = [converge(b) for b in betas]
    for r in rows:
        print(f"beta {r['beta']:5.2f} steps {r['steps']:5d} R {r['rate']:.6f} T {r['relevance']:.6f} J {r['objective']:.6f}")
    pathlib.Path(__file__).with_name('conformance-information-curve.json').write_text(json.dumps(rows, indent=1), encoding='utf8')
