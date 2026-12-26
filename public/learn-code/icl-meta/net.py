"""A small transformer that names the drink of every guest, many of them side by side.
First axis of every weight = the network. All weights of a network lie in one long row, so one line updates them all."""
import math, torch, torch.nn.functional as F
D, L, N = 32, 8, 8          # numbers in a face, drinks, orders on the list
WIDTH, HEADS, LAYERS = 64, 4, 2
SHAPES = [("face", (D, WIDTH)), ("face_b", (1, WIDTH)), ("drink", (L, WIDTH)), ("place", (2 * N + 1, WIDTH))]
for i in range(LAYERS):
    SHAPES += [(f"{i}.n1", (1, WIDTH)), (f"{i}.n1_b", (1, WIDTH)), (f"{i}.qkv", (WIDTH, 3 * WIDTH)), (f"{i}.qkv_b", (1, 3 * WIDTH)), (f"{i}.out", (WIDTH, WIDTH)), (f"{i}.out_b", (1, WIDTH)),
               (f"{i}.n2", (1, WIDTH)), (f"{i}.n2_b", (1, WIDTH)), (f"{i}.up", (WIDTH, 4 * WIDTH)), (f"{i}.up_b", (1, 4 * WIDTH)), (f"{i}.down", (4 * WIDTH, WIDTH)), (f"{i}.down_b", (1, WIDTH))]
SHAPES += [("last", (1, WIDTH)), ("last_b", (1, WIDTH)), ("answer", (WIDTH, L)), ("answer_b", (1, L))]
SIZES = [a * b for _, (a, b) in SHAPES]


def start(seeds, dev):
    """Same seed, same first weights, in whatever arm the network stands."""
    rows = {}
    for s in set(seeds):
        g = torch.Generator().manual_seed(5000 + s); parts = []
        for name, (a, b) in SHAPES:
            k = name.split(".")[-1]
            if k in ("n1", "n2", "last"): w = torch.ones(a, b)
            elif k.endswith("_b"): w = torch.zeros(a, b)
            else: w = torch.randn(a, b, generator=g) * {"drink": 1., "place": .5}.get(k, {"runs": .5, "down": .5, "answer": .1}.get(k, 1.) / math.sqrt(a))
            parts.append(w.reshape(-1))
        rows[s] = torch.cat(parts)
    return torch.stack([rows[s] for s in seeds]).to(dev)


def cut(row):                                        # one long row -> named matrices [M, a, b]
    return {n: p.reshape(-1, a, b) for (n, (a, b)), p in zip(SHAPES, row.split(SIZES, 1))}


def forward(w, x, y, keep=None, off=None):
    """x [M, B, n, 32] faces, y [M, B, n] drinks. Tokens: face, drink, face, drink, ..., face. Answers are read at the faces.
    off: {layer: [M, 4] mask of heads replaced by their average over the evenings}."""
    M, B, n, _ = x.shape; T = 2 * n - 1
    face = (x.reshape(M, -1, D) @ w["face"] + w["face_b"]).reshape(M, B, n, WIDTH)
    drink = w["drink"].gather(1, y.reshape(M, -1, 1).expand(-1, -1, WIDTH)).reshape(M, B, n, WIDTH)
    t = torch.stack([face, drink], 3).reshape(M, B, 2 * n, WIDTH)[:, :, :T] + w["place"][:, None, :T]
    t = t.reshape(M, B * T, WIDTH)
    norm = lambda v, k: F.layer_norm(v, (WIDTH,)) * w[k] + w[k + "_b"]
    lin = lambda v, k: torch.baddbmm(w[k + "_b"], v, w[k])
    for i in range(LAYERS):
        q, k, v = lin(norm(t, f"{i}.n1"), f"{i}.qkv").reshape(M * B, T, 3, HEADS, -1).permute(2, 0, 3, 1, 4)
        if keep is not None:
            a = (q @ k.transpose(-1, -2) / math.sqrt(WIDTH // HEADS)).masked_fill(torch.ones(T, T, device=x.device).triu(1).bool(), -1e4).softmax(-1); keep.append(a.reshape(M, B, HEADS, T, T))
        z = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        if off is not None and i in off:
            z = z.reshape(M, B, HEADS, T, -1); z = torch.where(off[i][:, None, :, None, None], z.mean(1, keepdim=True), z).reshape(M * B, HEADS, T, -1)
        t = t + lin(z.transpose(1, 2).reshape(M, B * T, WIDTH), f"{i}.out")
        t = t + lin(F.gelu(lin(norm(t, f"{i}.n2"), f"{i}.up")), f"{i}.down")
    return lin(norm(t, "last"), "answer").reshape(M, B, T, L)[:, :, ::2]
