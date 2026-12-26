"""The study: listen, tune, read. One call = one line of jobs that run side by side on the graphics card.

    python study.py FOLDER listen P1:101 P8:101 HP:101 ... rate=2e-3 steps=6000
    python study.py FOLDER tune exam=t steps=2000 L:101:100:4e-3 P1:101:100:4e-3 ...      start:world:recordings:step size
    python study.py FOLDER readers exam=t 101 102 ...
    python study.py FOLDER lost exam=t 101 102 ...
    python study.py FOLDER score

Starts: L untrained network on plain spectra, H untrained on spectra after the hand rule, P1 listened with single holes,
P8 with stretches of eight, HP listened after the hand rule with single holes. Scores: runs/scores.jsonl, times: runs/card-time.txt
"""
import json, os, sys, time, warnings; warnings.filterwarnings('ignore')
import numpy as np, torch, torch.nn.functional as F
from listener import *
from prepare import file, NAMES

HERE = os.path.dirname(os.path.abspath(__file__)); FOLDER = sys.argv[1] if len(sys.argv) > 1 else '.'
dev = 'cuda' if torch.cuda.is_available() else 'cpu'
if dev == 'cpu' and os.environ.get('SMALL') != '1': sys.exit('no graphics card: stop (set SMALL=1 for a trial with few steps)')
if dev == 'cuda': torch.cuda.set_per_process_memory_fraction(.75); torch.backends.cuda.matmul.allow_tf32 = True
half = lambda: torch.autocast(dev, torch.float16 if dev == 'cuda' else torch.bfloat16)
HAND = ('H', 'HP')
MAXN = 400
_w = {}
def world(s):
    if s not in _w: d = np.load(file(FOLDER, s)); _w[s] = d
    return _w[s]
def spectra(arm, s, part): return world(s)[part + ('_h' if arm in HAND else '')]
def net_file(arm, s, rate, steps): return os.path.join(FOLDER, f'net_{arm}_w{s}_r{rate:g}_n{steps}.pt')
def warm(i, n, up): return min(1, (i + 1) / (up * n))
LISTEN_RATE = {}                                                 # step size for listening of each arm, if it is not 2e-3; given as P1_rate=...
def load(arm, s, rate=None, steps=6000):
    rate = rate or LISTEN_RATE.get(arm, 2e-3)
    return start(s) if arm in 'LH' else {k: v for k, v in torch.load(net_file(arm, s, rate, steps)).items() if not k.startswith('answer')}


def listen(jobs, rates, steps, share=.5, B=16):
    keys = sorted({(a in HAND, s) for a, s in jobs}); data = torch.tensor(np.stack([spectra('H' if h else 'L', s, 'a') for h, s in keys]), device=dev)
    names = torch.tensor(np.stack([world(s)['a_names_h' if h else 'a_names'] for h, s in keys]).astype(int), device=dev)
    own = torch.tensor([keys.index((a in HAND, s)) for a, s in jobs], device=dev)[:, None]; length = torch.tensor([8 if a == 'P8' else 1 for a, _ in jobs])
    R, (N, T) = len(jobs), data.shape[1:3]; p = stack([start(1000 + s, NAMES) for _, s in jobs], dev); o = Adam(p, torch.tensor(rates, device=dev)); hist = []
    for i in range(steps):
        j = torch.randint(N, (R, B), device=dev); m = holes(R, B, T, dev, length, share)
        with half(): a = lin(hear(data[own, j], p, m), p, 'answer')
        loss = name_loss(a, names[own, j], m); (loss.sum() * SCALE).backward(); o.step(warm(i, 3000, .1))
        if (i + 1) % 500 == 0 or i + 1 == steps: hist.append(loss.tolist())
    for r, (a, s) in enumerate(jobs): torch.save(p.single(r), net_file(a, s, rates[r], steps))
    record('losses.jsonl', dict(jobs=[f'{a}:{s}' for a, s in jobs], rates=rates, steps=steps, loss=np.round(hist, 3).T.tolist()))


def written(ys, n):
    r = [[rows_of(y[:n])[i] if i < n else [0] for i in range(n)] for y in ys]; m = max(len(q) for a in r for q in a)
    t = torch.zeros(len(r), n, m, dtype=torch.long); l = torch.zeros(len(r), n, dtype=torch.long)
    for i, a in enumerate(r):
        for j, q in enumerate(a): t[i, j, :len(q)] = torch.tensor(q); l[i, j] = len(q)
    return t.to(dev), l.to(dev)


def tune(jobs, steps, exam, drop=.1, B=16, share=.15):
    """All weights go on learning from the first n written recordings. jobs: (start, world, n, step size, listening rate, listening steps)"""
    keys = sorted({(a in HAND, s) for a, s, *_ in jobs}); top = max(j[2] for j in jobs); data = torch.tensor(np.stack([spectra('H' if h else 'L', s, 'a')[:top] for h, s in keys]), device=dev)
    t, l = written([world(s)['a_y'] for _, s in keys], top); own = torch.tensor([keys.index((j[0] in HAND, j[1])) for j in jobs], device=dev)[:, None]
    nets = [load(a, s, lr, ls) for a, s, _, _, lr, ls in jobs]
    for q in nets: q |= {'o.w': torch.zeros(1, WIDTH, BLANK + 1), 'o.b': torch.zeros(1, 1, BLANK + 1)}
    R, T, n = len(jobs), data.shape[2], torch.tensor([j[2] for j in jobs], device=dev)[:, None]; p = stack(nets, dev); o = Adam(p, torch.tensor([j[3] for j in jobs], device=dev)); hist = []
    for i in range(steps):
        j = (torch.rand(R, B, device=dev) * n).long(); m = holes(R, B, T, dev, 8, share)
        with half(): a = lin(hear(data[own, j], p, m, drop), p, 'o')
        loss = ctc(a, t[own, j], l[own, j]); (loss.sum() * SCALE).backward(); o.step(warm(i, steps, .1) * min(1, 2 * (1 - i / steps)))
        if (i + 1) % 500 == 0: hist.append(loss.detach())
    test = torch.tensor(np.stack([spectra('H' if h else 'L', s, exam) for h, s in keys]), device=dev); best = []
    with torch.no_grad():
        for i in range(0, test.shape[1], 25): best.append(lin(hear(test[own, torch.arange(i, min(i + 25, test.shape[1]), device=dev)[None]], p), p, 'o').argmax(-1).byte())
    keep([dict(kind='tuned', arm=a, world=s, n=k, rate=r, steps=steps, exam=exam, listened=None if a in 'LH' else [lr, ls]) for a, s, k, r, lr, ls in jobs], torch.cat(best, 1))


def nine(x): q = torch.cat([x[:, :1]] * 4 + [x] + [x[:, -1:]] * 4, 1); return torch.cat([q[:, i:i + x.shape[1]] for i in range(9)], -1)


def seen(kind, s, part, n):
    """What a simple reader sees at each frame, always with four frames on each side."""
    d = world(s)
    if kind in ('spectra', 'hand rule'): x = torch.tensor(d[part + ('_h' if kind == 'hand rule' else '')][:n], device=dev)
    elif kind.startswith('names'): x = F.one_hot(torch.tensor(d[part + ('_names_h' if 'hand' in kind else '_names')][:n].astype(int), device=dev), NAMES).float()
    else:
        arm = {'untrained': 'L'}.get(kind, kind); p = stack([load(arm, s)], dev)
        with torch.no_grad(): x = torch.cat([hear(torch.tensor(spectra(arm, s, part)[i:min(n, i + 100)], device=dev)[None], p)[0] for i in range(0, min(n, len(d[part])), 100)])
    return nine(x)


def readers(kinds, worlds, sizes, exam, settings, B=24):
    """One straight layer with CTC. settings: list of (decay, steps), or give a kind its own: "spectra:3:1200"."""
    for kind in kinds:
        if ':' in kind: kind, d, k = kind.split(':'); settings = [(float(d), int(k))]
        a = torch.stack([seen(kind, s, 'a', max(sizes)) for s in worlds]); v = torch.stack([seen(kind, s, exam, 10 ** 6) for s in worlds]); t, l = written([world(s)['a_y'] for s in worlds], max(sizes))
        jobs = [(w, n, d, k) for w in range(len(worlds)) for n in sizes for d, k in settings]; R = len(jobs)
        mu = torch.stack([a[w, :n].mean((0, 1)) for w, n, *_ in jobs]); sd = torch.stack([a[w, :n].std((0, 1)) + 1e-4 * a[w, :n].std() + 1e-6 for w, n, *_ in jobs])
        own = torch.tensor([j[0] for j in jobs], device=dev)[:, None]; n = torch.tensor([j[1] for j in jobs], device=dev)[:, None]; end = torch.tensor([j[3] for j in jobs], device=dev)
        p = Net({'o.w': torch.zeros(R, a.shape[-1], BLANK + 1, device=dev), 'o.b': torch.zeros(R, 1, BLANK + 1, device=dev)}); o = Adam(p, torch.full((R,), 3e-3, device=dev), torch.tensor([j[2] for j in jobs], device=dev))
        for i in range(int(end.max())):
            j = (torch.rand(R, B, device=dev) * n).long(); x = (a[own, j] - mu[:, None, None]) / sd[:, None, None]
            ctc(lin(x, p, 'o'), t[own, j], l[own, j]).sum().mul(SCALE).backward(); f = i / end; o.step(((i + 1) / (.1 * end)).clamp(max=1) .mul((2 * (1 - f)).clamp(0, 1)).view(-1, 1))
        with torch.no_grad(): best = torch.cat([lin((v[own, torch.arange(i, min(i + 25, v.shape[1]), device=dev)[None]] - mu[:, None, None]) / sd[:, None, None], p, 'o').argmax(-1).byte() for i in range(0, v.shape[1], 25)], 1)
        keep([dict(kind='reader', arm=kind, world=worlds[w], n=n, decay=d, steps=k, exam=exam) for w, n, d, k in jobs], best); del a, v


def lost(arms, worlds, exam, draws=4, margin=2):
    """Hide one whole sound and `margin` frames on each side; keep what the network holds in the middle of the hole.
    The recording is evened out from its visible frames only."""
    for s in worlds:
        d = world(s); out = {}
        for part in dict.fromkeys(('a', 'v', exam)):
            y, raw = d[part + '_y'], d[part + '_raw']; rng = np.random.default_rng([s, 'avt'.index(part)]); X, M, at, sound, around, who = [], [], [], [], [], []
            for i in range(len(y)):
                c = np.flatnonzero(np.diff(y[i])) + 1
                for j in rng.integers(1, len(c), draws):
                    lo, hi = c[j - 1], c[j]; m = np.zeros(y.shape[1], bool); m[max(0, lo - margin):hi + margin] = True; see = raw[i][~m]
                    X.append(((raw[i] - see.mean(0)) / (see.std(0) + 1e-3)) * ~m[:, None]); M.append(m); at.append((lo + hi) // 2); sound.append(y[i, lo]); around.append((y[i, lo - 1], y[i, hi])); who.append(d[part + '_who'][i])
            X, M, at = torch.tensor(np.array(X, np.float32)), torch.tensor(np.array(M)), torch.tensor(at); out |= {part + '_y': sound, part + '_around': around, part + '_who': who}
            for arm in arms:
                p = stack([load({'untrained': 'L'}.get(arm, arm), s)], dev); h = []
                with torch.no_grad():
                    for i in range(0, len(X), 200): h.append(hear(X[i:i + 200].to(dev)[None], p, M[i:i + 200].to(dev)[None])[0][torch.arange(len(X[i:i + 200]), device=dev), at[i:i + 200].to(dev)].cpu())
                out[f'{part}_{arm}'] = torch.cat(h).numpy()
        np.savez(os.path.join(FOLDER, f'lost_w{s}_{exam}.npz'), **out)


def record(name, line):
    with open(os.path.join(HERE, 'runs', name), 'a', encoding='utf8') as f: f.write(json.dumps(line) + '\n')
def keep(lines, best):
    """Answers are kept in FOLDER and marked later by `score`, so that the card does not wait for the marking."""
    k = f'read_{time.time_ns()}'; np.savez_compressed(os.path.join(FOLDER, k + '.npz'), best=best.cpu().numpy()); json.dump(lines, open(os.path.join(FOLDER, k + '.json'), 'w'))
def score():
    for f in sorted(q for q in os.listdir(FOLDER) if q.startswith('read_') and q.endswith('.json')):
        if os.path.exists(os.path.join(FOLDER, f + '.done')): continue
        lines, best = json.load(open(os.path.join(FOLDER, f))), np.load(os.path.join(FOLDER, f[:-5] + '.npz'))['best']
        for q, b in zip(lines, best): q['error'] = round(error(b, rows_of(world(q['world'])[q['exam'] + '_y'])), 4); record('scores.jsonl', q)
        open(os.path.join(FOLDER, f + '.done'), 'w').close(); print(f, len(lines), 'marked', flush=True)


if __name__ == '__main__':
    what, rest = sys.argv[2], sys.argv[3:]; o = dict(q.split('=') for q in rest if '=' in q); jobs = [q for q in rest if '=' not in q]; exam = o.get('exam', 'v'); t0 = time.time()
    torch.manual_seed(int(o.get('seed', 0))); LISTEN_RATE.update({a: float(o[a + '_rate']) for a in ('P1', 'P8', 'HP') if a + '_rate' in o})
    if what == 'score': score(); sys.exit()
    if what == 'listen':
        js = [(q + ':' + o.get('rate', '2e-3')).split(':')[:3] for q in jobs]; listen([(a, int(s)) for a, s, _ in js], [float(r) for *_, r in js], int(o['steps']))
    if what == 'tune':
        lr, ls = float(o.get('listen_rate', 2e-3)), int(o.get('listen_steps', 6000)); js = [q.split(':') for q in jobs]
        tune([(q[0], int(q[1]), int(q[2]), float(q[3]), float(q[4]) if len(q) > 4 else lr, ls) for q in js], int(o['steps']), exam)
    if what == 'readers':
        readers(o['kinds'].replace('_', ' ').split(','), [int(s) for s in jobs], [int(n) for n in o['n'].split(',')], exam, [(float(d), int(k)) for d in o.get('decay', '').split(',') if d for k in o['steps'].split(',')])
    if what == 'lost': lost(o['arms'].split(','), [int(s) for s in jobs], exam)
    if dev == 'cuda': torch.cuda.synchronize()
    line = f"{time.strftime('%H:%M:%S')} {time.time() - t0:6.0f} s  {torch.cuda.max_memory_allocated() >> 20 if dev == 'cuda' else 0} MB  {what} {' '.join(rest)}"
    if dev == 'cuda': open(os.path.join(HERE, 'runs', 'card-time.txt'), 'a').write(line + '\n')
    print(line, flush=True)
