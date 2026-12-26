"""Small transformers that read taxi receipts, trained side by side in one stack.

  python -B networks.py time             100 steps of the whole stack, to plan the length
  python -B networks.py train N          four step sizes x two kinds x seeds 40 to 45 in one stack; seed 40 chooses the step size
  python -B networks.py measure N RATE   seeds 41 to 45 of both kinds at the chosen step size: every measurement of the page
  python -B networks.py longer N RATE M  the pair of seed 41 goes on from N to M steps and is measured again

A prompt is K receipts (ride and fare in one token), the asked ride, and an arrow; the fare is read at the arrow.
Every token sees itself and earlier tokens. No place numbers. Blocks are pre-norm, with softmax attention and an MLP.
free:        nothing else is fixed.
read-first:  the asked ride sees only itself; the arrow may look at receipts in the first half of the blocks
             and only at the asked ride in the second half. Its state between the halves is the price note.
PyTorch; written for a graphics card, runs on a processor too (slowly).
"""
import json, math, os, sys, time
import numpy as np
import torch
import torch.nn.functional as F
import taxi

D = taxi.D
WIDTH, BLOCKS, HEADS, MLP = 32, 4, 2, 2
BATCH, K_MAX, WARMUP = 64, 12, 200
EXAM_K = (1, 2, 3, 4, 6, 8, 12, 16)
dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
if dev.type == "cuda": torch.cuda.set_per_process_memory_fraction(0.6)
RAW = os.environ.get("TAXI_RAW", "runs")          # large raw files (every single guess) go here


class Stack(torch.nn.Module):
    """S independent networks; every weight has a leading axis S."""

    def __init__(self, seeds, kinds):
        super().__init__()
        self.S, self.kinds = len(seeds), list(kinds)
        self.shapes = [("emb", D + 4, WIDTH)]
        for b in range(BLOCKS):
            self.shapes += [(f"qkv{b}", WIDTH, 3 * WIDTH), (f"o{b}", WIDTH, WIDTH), (f"m1{b}", WIDTH, MLP * WIDTH), (f"m2{b}", MLP * WIDTH, WIDTH)]
        self.shapes.append(("out", WIDTH, 1))
        self.w, self.b = torch.nn.ParameterDict(), torch.nn.ParameterDict()
        for j, (name, i, o) in enumerate(self.shapes):
            W = torch.empty(self.S, i, o)
            for k, seed in enumerate(seeds):          # the start depends on the seed only, so both kinds start equal
                g = torch.Generator().manual_seed(1000 * seed + j)
                W[k] = (torch.rand(i, o, generator=g) * 2 - 1) / math.sqrt(i)
            self.w[name], self.b[name] = torch.nn.Parameter(W), torch.nn.Parameter(torch.zeros(self.S, 1, o))
        self.gain = torch.nn.Parameter(torch.ones(self.S, 2 * BLOCKS + 1, 1, WIDTH))
        self.shift = torch.nn.Parameter(torch.zeros(self.S, 2 * BLOCKS + 1, 1, WIDTH))
        self._masks = {}

    def lin(self, name, z):                        # z (S, n*T, i)
        return torch.baddbmm(self.b[name], z, self.w[name])

    def norm(self, j, z):
        z = z - z.mean(-1, keepdim=True)
        z = z / torch.sqrt((z ** 2).mean(-1, keepdim=True) + 1e-5)
        return z * self.gain[:, j] + self.shift[:, j]

    def masks(self, T):
        """(S, BLOCKS, T, T), True where the row token may look at the column token."""
        if T not in self._masks:
            M = torch.tril(torch.ones(T, T, dtype=torch.bool))[None, None].repeat(self.S, BLOCKS, 1, 1)
            for k, kind in enumerate(self.kinds):
                if kind == "read-first":
                    M[k, :, T - 2, :T - 2] = False                     # the asked ride sees only itself
                    M[k, :BLOCKS // 2, T - 1, T - 2] = False           # first half: the arrow reads receipts
                    M[k, BLOCKS // 2:, T - 1, :T - 2] = False          # second half: the arrow reads the asked ride
            self._masks[T] = M.to(self.gain.device)
        return self._masks[T]

    def tokens(self, X, y, xq):
        S, n, K, _ = X.shape
        Z = torch.zeros(S, n, K + 2, D + 4, device=X.device)
        Z[:, :, :K, :D], Z[:, :, :K, D], Z[:, :, :K, D + 1] = X, y, 1
        Z[:, :, K, :D], Z[:, :, K, D + 2], Z[:, :, K + 1, D + 3] = xq, 1, 1
        return Z

    def forward(self, X, y, xq, swap=None, keep=False):
        """X (S, n, K, D), y (S, n, K), xq (S, n, D) -> fares (S, n).
        swap = (after block b, 0 = after the embedding; token index; state (S, n, WIDTH)).
        keep: also return the states of the last two tokens after every block, (BLOCKS + 1, S, n, 2, WIDTH)."""
        Z = self.tokens(X, y, xq)
        S, n, T, _ = Z.shape
        z = self.lin("emb", Z.reshape(S, n * T, -1))
        M = self.masks(T)
        def put(z, b):
            if swap is not None and swap[0] == b:
                z = z.view(S, n, T, WIDTH).clone(); z[:, :, swap[1]] = swap[2]; z = z.view(S, n * T, WIDTH)
            return z
        z = put(z, 0); kept = [z.view(S, n, T, WIDTH)[:, :, -2:]]
        for b in range(BLOCKS):
            q, k, v = self.lin(f"qkv{b}", self.norm(2 * b, z)).chunk(3, -1)
            heads = lambda a: a.view(S, n, T, HEADS, WIDTH // HEADS).transpose(2, 3)
            a = F.scaled_dot_product_attention(heads(q), heads(k), heads(v), attn_mask=M[:, b][:, None, None])
            z = z + self.lin(f"o{b}", a.transpose(2, 3).reshape(S, n * T, WIDTH))
            z = z + self.lin(f"m2{b}", F.gelu(self.lin(f"m1{b}", self.norm(2 * b + 1, z))))
            z = put(z, b + 1); kept.append(z.view(S, n, T, WIDTH)[:, :, -2:])
        fare = self.lin("out", self.norm(2 * BLOCKS, z.view(S, n, T, WIDTH)[:, :, -1]))[:, :, 0]
        return (fare, torch.stack(kept)) if keep else fare


class Adam:
    """Plain Adam with a step size for each network of the stack and a gradient clipped to length 1 per network."""

    def __init__(self, net, rates):
        self.p = list(net.parameters()); self.S = net.S
        self.rate = torch.tensor(rates, device=dev, dtype=torch.float32)
        self.m = [torch.zeros_like(p) for p in self.p]; self.v = [torch.zeros_like(p) for p in self.p]; self.t = 0

    def step(self, warm):
        self.t += 1
        length = torch.sqrt(sum((p.grad.reshape(self.S, -1) ** 2).sum(1) for p in self.p))
        clip = torch.clamp(1.0 / (length + 1e-12), max=1.0)
        with torch.no_grad():
            for p, m, v in zip(self.p, self.m, self.v):
                shape = (self.S,) + (1,) * (p.dim() - 1)
                g = p.grad * clip.view(shape)
                m.mul_(0.9).add_(g, alpha=0.1); v.mul_(0.999).addcmul_(g, g, value=0.001)
                p.sub_((warm * self.rate).view(shape) * (m / (1 - 0.9 ** self.t)) / (torch.sqrt(v / (1 - 0.999 ** self.t)) + 1e-8))
                p.grad = None


def towns(gen, seeds_count, copies, n, K):
    """Fresh plain towns on the device: one stream per seed, the same for every kind of network with that seed."""
    r = lambda *shape: torch.randn(*shape, generator=gen, device=dev)
    w, X, xq = r(seeds_count, n, D), r(seeds_count, n, K, D), r(seeds_count, n, D)
    y = torch.einsum("snkd,snd->snk", X, w) + taxi.SIGMA * r(seeds_count, n, K)
    yq = (xq * w).sum(-1) + taxi.SIGMA * r(seeds_count, n)
    return [t.repeat(copies, *([1] * (t.dim() - 1))) for t in (X, y, xq, yq)]


def train(net, opt, gen, kgen, seeds_count, copies, first, last, save_at=(), log=None):
    """Steps first+1 .. last. Warm-up over WARMUP steps, then a constant rate. Returns {step: weights} and the losses."""
    saved, losses = {}, []
    for t in range(first + 1, last + 1):
        K = int(torch.randint(0, K_MAX + 1, (1,), generator=kgen))
        X, y, xq, yq = towns(gen, seeds_count, copies, BATCH, K)
        per = ((net(X, y, xq) - yq) ** 2).mean(1)
        per.sum().backward(); opt.step(min(1.0, t / WARMUP)); losses.append(per.detach())
        if t in save_at: saved[t] = {k: v.detach().clone() for k, v in net.state_dict().items() if not k.startswith("_")}
        if log and t % log == 0: print(t, " ".join(f"{v:.2f}" for v in torch.stack(losses[-log:]).mean(0).tolist()), flush=True)
    return saved, torch.stack(losses).cpu().numpy()


# ------------------------------------------------------------------ measurements

T32 = lambda a: torch.tensor(np.asarray(a), dtype=torch.float32, device=dev)


def guess(net, X, y, xq, chunk=2500, **kw):
    """NumPy prompts in, fares (S, n) out; every network gets the same prompts."""
    outs = []
    with torch.no_grad():
        for i in range(0, len(xq), chunk):
            e = lambda a: T32(a[i:i + chunk])[None].expand(net.S, *a[i:i + chunk].shape)
            outs.append(net(e(X), e(y), e(xq), **kw).cpu().numpy())
    return np.concatenate(outs, 1)


def exam_guesses(net, tag):
    """Fares of every network on the 20,000 exam prompts of each K (the prompts of rivals.py), and at K = 8 with the receipts shuffled."""
    out = {}
    for K in EXAM_K:
        X, y, xq, fare, _ = taxi.draw(30000 + K, 20000, K)
        out[f"K{K}"] = guess(net, X, y, xq).astype(np.float32)
        if K == 8:
            perm = np.random.default_rng(29300).permutation(K)
            out["K8_shuffled"] = guess(net, X[:, perm], y[:, perm], xq).astype(np.float32)
    np.savez_compressed(os.path.join(RAW, f"guesses_{tag}.npz"), **out)


def swap_tests(net, first_seed, n=2000, K=8):
    """Whole-token swaps between prompts of two towns, for every network and block. Returns nested lists of rows."""
    A = taxi.draw(first_seed, n, K); B = taxi.draw(first_seed + 1, n, K); C3 = taxi.draw(first_seed + 2, n, K)
    X2 = taxi.draw(first_seed + 3, n, K)[0]
    y2 = np.einsum("nkd,nd->nk", X2, A[4]) + taxi.SIGMA * np.random.default_rng(first_seed + 4).standard_normal((n, K))
    S = net.S; e = lambda a: T32(a)[None].expand(S, *a.shape)
    XA, yA, xa, XB, yB, xb = e(A[0]), e(A[1]), e(A[2]), e(B[0]), e(B[1]), e(B[2])
    none = (XB[:, :, :0], yB[:, :, :0])
    rows = []
    with torch.no_grad():
        fare_a, sA = net(XA, yA, xa, keep=True); _, sB = net(XB, yB, xb, keep=True)
        _, sC = net(e(C3[0]), e(C3[1]), e(C3[2]), keep=True); _, sA2 = net(e(X2), e(y2), xa, keep=True)
        cand = dict(tariff=net(XA, yA, xb), nothing=net(XB, yB, xb), fare=fare_a, other=net(XB, yB, xa))
        cand = {k: v.cpu().numpy() for k, v in cand.items()}
        true_tariff = (A[4] * B[2]).sum(1)
        gen = torch.Generator(device=dev).manual_seed(first_seed + 5)
        def add(what, into, b, o):
            o = o.cpu().numpy()
            for k in range(S):
                names = ["tariff", "fare"] if into == "no receipts" else ["tariff", "nothing", "fare", "other"]
                wts, r2 = taxi.shares(o[k], [cand[c][k] for c in names])
                rows.append(dict(net=k, what=what, into=into, block=b, r2=r2, size=float((o[k] ** 2).mean() / (cand["tariff"][k] ** 2).mean()),
                                 missing_true_tariff=taxi.missing(o[k], true_tariff), **dict(zip(names, wts))))
        for b in range(BLOCKS + 1):
            add("arrow", "no receipts", b, net(*none, xb, swap=(b, -1, sA[b][:, :, 1])))
            add("arrow", "town B", b, net(XB, yB, xb, swap=(b, -1, sA[b][:, :, 1])))
            add("asked ride", "town B", b, net(XB, yB, xb, swap=(b, -2, sA[b][:, :, 0])))
            add("control: own state back", "town B", b, net(XB, yB, xb, swap=(b, -1, sB[b][:, :, 1])))
            add("control: third town", "town B", b, net(XB, yB, xb, swap=(b, -1, sC[b][:, :, 1])))
            add("control: town A, other receipts", "town B", b, net(XB, yB, xb, swap=(b, -1, sA2[b][:, :, 1])))
            st = sA[b][:, :, 1]; noise = torch.randn(st.shape, generator=gen, device=dev) * st.std() + st.mean()
            add("control: random numbers", "town B", b, net(XB, yB, xb, swap=(b, -1, noise)))
    return rows


def note_tests(net, first_seed=33000, n=4000, K=8):
    """For every network, the arrow's state after half of the blocks is treated as a price note:
    put alone into a prompt without receipts, read out by a straight line, doubled, added, averaged."""
    A = taxi.draw(first_seed, n, K); B = taxi.draw(first_seed + 1, n, K)
    X2 = taxi.draw(first_seed + 2, n, K)[0]
    y2 = np.einsum("nkd,nd->nk", X2, A[4]) + taxi.SIGMA * np.random.default_rng(first_seed + 3).standard_normal((n, K))
    both = taxi.ridge_prices(np.concatenate([A[0], X2], 1), np.concatenate([A[1], y2], 1))
    S = net.S; e = lambda a: T32(a)[None].expand(S, *a.shape); h = BLOCKS // 2
    xb = e(B[2]); none = (xb[:, :, None, :][:, :, :0], xb[:, :, :0])
    tA, tB = (A[4] * B[2]).sum(1), (B[4] * B[2]).sum(1)
    ridge_A = taxi.ridge_prices(A[0], A[1]); out = []
    with torch.no_grad():
        note = lambda X, y: net(e(X), e(y), e(A[2]), keep=True)[1][h][:, :, 1]
        nA, nA2, nB = note(A[0], A[1]), note(X2, y2), note(B[0], B[1])
        n0 = net(*none, e(A[2]), keep=True)[1][h][:, :, 1]
        use = lambda c: net(*none, xb, swap=(h, -1, c)).cpu().numpy()
        o1, o2, od, oadd, oavg, ohalf = use(nA), use(nA2), use(n0 + 2 * (nA - n0)), use(nA + nB - n0), use((nA + nA2) / 2), use((nA + nB) / 2)
        own = net(e(A[0]), e(A[1]), xb).cpu().numpy()
        sixteen = net(e(np.concatenate([A[0], X2], 1)), e(np.concatenate([A[1], y2], 1)), xb).cpu().numpy()
        notes = nA.cpu().numpy()
    for k in range(S):
        C1 = np.c_[notes[k], np.ones(n)]; half = n // 2; r = {}
        for name, target in (("ridge tariff", ridge_A), ("true tariff", A[4])):
            coef = np.linalg.lstsq(C1[:half], target[:half], rcond=None)[0]; pred = C1[half:] @ coef
            r["readout_" + name.replace(" ", "_")] = float(1 - ((pred - target[half:]) ** 2).sum() / ((target[half:] - target[half:].mean(0)) ** 2).sum())
        sv = np.linalg.svd(notes[k] - notes[k].mean(0), compute_uv=False) ** 2
        out.append(dict(net=k, **r, spread_in_3=float(sv[:3].sum() / sv.sum()), spread_in_6=float(sv[:6].sum() / sv.sum()),
                        note_alone_vs_own_answer=taxi.missing(o1[k], own[k]), one_note=taxi.missing(o1[k], tA), other_note=taxi.missing(o2[k], tA),
                        two_notes_averaged=taxi.missing(oavg[k], tA), network_on_16_receipts=taxi.missing(sixteen[k], tA),
                        doubled_slope=float((od[k] * tA).sum() / (tA * tA).sum()), one_note_slope=float((o1[k] * tA).sum() / (tA * tA).sum()),
                        doubled_missing=taxi.missing(od[k], 2 * tA),
                        added=taxi.missing(oadd[k], tA + tB), one_note_against_the_sum=taxi.missing(o1[k], tA + tB),
                        half_each=taxi.missing(ohalf[k], (tA + tB) / 2)))
    return out


def measure(net, states, tag, arms):
    """Everything that is measured on trained weights. states: {step: weights}."""
    report = dict(arms=arms, points=sorted(states), swaps={}, notes={})
    for step in sorted(states):
        net.load_state_dict(states[step], strict=False)
        exam_guesses(net, f"{tag}_step{step}")
        report["notes"][step] = note_tests(net)
        if step in (0, max(states)):
            report["swaps"][step] = dict(choose=swap_tests(net, 34000), score=swap_tests(net, 32000))
    json.dump(report, open(f"runs/measured_{tag}.json", "w", encoding="utf8"), indent=1)


RATES = [0.0003, 0.001, 0.003, 0.01]
KINDS = ["free", "read-first"]
SEEDS = [40, 41, 42, 43, 44, 45]                  # 40 chooses the step size, 41 to 45 are the final networks


def arms_of(rates=RATES):
    """One stack holds every rate x kind x seed; all networks of one seed get the same towns."""
    return [(kind, seed, rate) for rate in rates for kind in KINDS for seed in SEEDS]


def subset(saved, want):
    """The networks `want` (list of (kind, seed, rate)) out of a saved stack, as a new stack with their weights at every saved step."""
    pick = [saved["arms"].index(tuple(a)) for a in want]
    net = Stack([a[1] for a in want], [a[0] for a in want]).to(dev)
    return net, {step: {k: v[pick].to(dev) for k, v in st.items()} for step, st in saved["states"].items()}, pick


if __name__ == "__main__":
    mode = sys.argv[1]; t0 = time.time(); os.makedirs("runs", exist_ok=True); os.makedirs(RAW, exist_ok=True)
    if dev.type != "cuda" and os.environ.get("TAXI_ALLOW_CPU") != "1": sys.exit("no graphics card: stopped (set TAXI_ALLOW_CPU=1 to run on the processor)")
    print("device", dev, flush=True)
    sync = lambda: torch.cuda.synchronize() if dev.type == "cuda" else None
    if mode == "time":
        arms = arms_of(); net = Stack([a[1] for a in arms], [a[0] for a in arms]).to(dev); opt = Adam(net, [a[2] for a in arms])
        gen = torch.Generator(device=dev).manual_seed(1); kgen = torch.Generator().manual_seed(1)
        train(net, opt, gen, kgen, len(SEEDS), len(arms) // len(SEEDS), 0, 20); sync(); t1 = time.time()
        train(net, opt, gen, kgen, len(SEEDS), len(arms) // len(SEEDS), 20, 120); sync()
        print(f"100 steps of the stack of {net.S}: {time.time() - t1:.1f} s")
    if mode == "train":
        # python networks.py train N : every rate, both kinds, seeds 40 to 45, in one stack. Weights are saved at 0, N/16, N/8, N/4, N/2, N.
        N = int(sys.argv[2]); arms = arms_of(); copies = len(arms) // len(SEEDS)
        net = Stack([a[1] for a in arms], [a[0] for a in arms]).to(dev); opt = Adam(net, [a[2] for a in arms])
        gen = torch.Generator(device=dev).manual_seed(4045); kgen = torch.Generator().manual_seed(4045)
        states = {0: {k: v.detach().cpu().clone() for k, v in net.state_dict().items()}}
        marks = sorted({N // 16, N // 8, N // 4, N // 2, N}); losses = []; last = 0
        train(net, opt, gen, kgen, len(SEEDS), copies, 0, 100); sync(); per_step = (time.time() - t0) / 100
        print(f"first 100 steps: {per_step * 1000:.0f} ms a step, so {N} steps need about {per_step * N / 60:.1f} minutes", flush=True)
        if per_step * N > float(os.environ.get("TAXI_MAX_SECONDS", "510")): sys.exit("too slow for one call: stopped before training on")
        net = Stack([a[1] for a in arms], [a[0] for a in arms]).to(dev); opt = Adam(net, [a[2] for a in arms])        # start again from step 0
        gen = torch.Generator(device=dev).manual_seed(4045); kgen = torch.Generator().manual_seed(4045)
        for mark in marks:
            saved, part = train(net, opt, gen, kgen, len(SEEDS), copies, last, mark, save_at=[mark]); losses.append(part); last = mark
            states[mark] = {k: v.cpu() for k, v in saved[mark].items()}
            torch.save(dict(states=states, arms=arms, N=N, done=mark, adam=dict(m=[m.cpu() for m in opt.m], v=[v.cpu() for v in opt.v], t=opt.t)), f"{RAW}/stack_N{N}.tmp")
            os.replace(f"{RAW}/stack_N{N}.tmp", f"{RAW}/stack_N{N}.pt")
            print(f"step {mark} saved, {time.time() - t0:.0f} s", flush=True)
        losses = np.concatenate(losses); np.save(f"{RAW}/training_loss_N{N}.npy", losses.astype(np.float32))
        # the choice of the step size: network seed 40 only
        tail = losses[-N // 10:].mean(0)
        X, y, xq, fare, _ = taxi.draw(31008, 20000, 8); g = guess(net, X, y, xq)
        rows = [dict(kind=a[0], rate=a[2], loss_last_tenth=float(tail[i]), missing_at_8_receipts_on_search_prompts=taxi.missing(g[i], fare)) for i, a in enumerate(arms) if a[1] == 40]
        for r in rows: print(r)
        total = {rate: sum(r["loss_last_tenth"] for r in rows if r["rate"] == rate) for rate in RATES}
        common = min(total, key=total.get); own = {kind: min((r for r in rows if r["kind"] == kind), key=lambda r: r["loss_last_tenth"])["rate"] for kind in KINDS}
        print("common step size (lowest summed loss of seed 40):", common, " best for each kind alone:", own)
        json.dump(dict(N=N, rows=rows, common=common, own=own, rates=RATES, seconds=time.time() - t0), open("runs/search.json", "w"), indent=1)
    if mode == "measure":
        # python networks.py measure N RATE [KIND:RATE ...] : seeds 41 to 45 of both kinds at RATE, plus a kind at its own rate if named
        N = int(sys.argv[2]); rate = float(sys.argv[3]); saved = torch.load(f"{RAW}/stack_N{N}.pt")
        want = [(kind, seed, rate) for kind in KINDS for seed in SEEDS[1:]]
        for extra in sys.argv[4:]:
            kind, r = extra.split(":"); want += [(kind, seed, float(r)) for seed in SEEDS[1:]]
        net, states, pick = subset(saved, want)
        torch.save(dict(states={s: {k: v.cpu() for k, v in st.items()} for s, st in states.items()}, arms=want, N=N), f"runs/networks_N{N}.pt")
        np.save(f"runs/training_loss_N{N}.npy", np.load(f"{RAW}/training_loss_N{N}.npy")[:, pick])
        measure(net, states, f"N{N}", want)
    if mode == "longer":
        # python networks.py longer N RATE M : the pair of seed 41 goes on from step N to step M on fresh towns, then is measured
        N, rate, M = int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]); saved = torch.load(f"{RAW}/stack_N{N}.pt")
        want = [(kind, 41, rate) for kind in KINDS]; net, states, pick = subset(saved, want)
        net.load_state_dict(states[N], strict=False)
        opt = Adam(net, [rate, rate]); opt.m = [m[pick].to(dev) for m in saved["adam"]["m"]]; opt.v = [v[pick].to(dev) for v in saved["adam"]["v"]]; opt.t = saved["adam"]["t"]
        gen = torch.Generator(device=dev).manual_seed(4146); kgen = torch.Generator().manual_seed(4146)
        more, losses = train(net, opt, gen, kgen, 1, 2, N, M, save_at=[M], log=(M - N) // 4)
        print(f"training {time.time() - t0:.0f} s", flush=True)
        torch.save(dict(states={M: {k: v.cpu() for k, v in more[M].items()}}, arms=want, N=M), f"runs/networks_seed41_N{M}.pt")
        measure(net, more, f"seed41_N{M}", want)
    print(f"seconds {time.time() - t0:.0f}")
