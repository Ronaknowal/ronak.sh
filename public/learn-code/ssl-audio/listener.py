"""A small listening network, and R of them side by side. Every table of weights has a first axis R."""
import math, torch, torch.nn.functional as F

WIDTH, HEADS, LAYERS, BANDS, BLANK = 128, 4, 3, 24, 12


def lin(x, p, name):                                            # x (R, B, T, in)
    R, B, T, _ = x.shape
    return torch.baddbmm(p[name + '.b'], x.reshape(R, B * T, -1), p[name + '.w']).view(R, B, T, -1)


def norm(x, p, name):
    return F.layer_norm(x, x.shape[-1:]) * p[name + '.g'][:, None] + p[name + '.b'][:, None]


def start(seed, answers=0):
    """The weights of one untrained network."""
    g, p, D = torch.Generator().manual_seed(seed), {}, WIDTH
    def layer(name, a, b, scale=1.): p[name + '.w'] = torch.randn(1, a, b, generator=g) * scale / math.sqrt(a); p[name + '.b'] = torch.zeros(1, 1, b)
    def ln(name): p[name + '.g'] = torch.ones(1, 1, D); p[name + '.b'] = torch.zeros(1, 1, D)
    layer('in1', 3 * BANDS, D, 1.4); layer('in2', D, D); ln('in'); p['hole'] = torch.randn(1, 1, 1, D, generator=g) * .1
    for l in range(LAYERS):
        ln(f'{l}.n1'); ln(f'{l}.n2'); layer(f'{l}.qkv', D, 3 * D); layer(f'{l}.o', D, D, .3)
        layer(f'{l}.f1', D, 2 * D, 1.4); layer(f'{l}.f2', 2 * D, D, .3)
    ln('end')
    if answers: layer('answer', D, answers)
    return p


def stack(nets, dev): return Net({k: torch.cat([p[k] for p in nets]).to(dev) for k in nets[0]})


class Net(dict):
    """All weights in one table (R, count), all slopes in another. The entries are windows into it."""
    def __init__(s, p):
        R = len(next(iter(p.values()))); s.w = torch.cat([v.detach().reshape(R, -1) for v in p.values()], 1); s.g = torch.zeros_like(s.w); at = 0
        s.decays = torch.cat([torch.full((v[0].numel(),), float(v.dim() >= 3 and v.shape[1] > 1)) for v in p.values()]).to(s.w.device)
        for k, v in p.items():
            n = v[0].numel(); q = s.w[:, at:at + n].view(v.shape).detach().requires_grad_(); q.grad = s.g[:, at:at + n].view(v.shape); s[k] = q; at += n
    def single(s, r): return {k: v[r:r + 1].detach().cpu().clone() for k, v in s.items()}


def local(x, p):
    """Three neighbouring frames become WIDTH numbers."""
    q = torch.cat([x[:, :, :1], x, x[:, :, -1:]], 2)
    return lin(F.gelu(lin(torch.cat([q[:, :, :-2], q[:, :, 1:-1], q[:, :, 2:]], -1), p, 'in1')), p, 'in2')


def ears(T, dev):
    """Where each head may listen: mostly to the left, mostly to the right, near by, everywhere. Not learned."""
    d = torch.arange(T, device=dev); d = (d[None] - d[:, None]).float()
    return torch.stack([-.2 * d.abs() - 1e4 * (d > 0), -.2 * d.abs() - 1e4 * (d < 0), -.1 * d.abs(), 0 * d]).clamp(min=-1e4)


def body(z, p, drop=0.):
    """Three transformer layers over the whole recording."""
    R, B, T, D = z.shape; h = norm(z, p, 'in'); bias = ears(T, z.device).to(torch.float16 if torch.is_autocast_enabled() else h.dtype)
    for l in range(LAYERS):
        q, k, v = lin(norm(h, p, f'{l}.n1'), p, f'{l}.qkv').view(R * B, T, 3, HEADS, D // HEADS).permute(2, 0, 3, 1, 4)
        a = F.scaled_dot_product_attention(q, k, v, attn_mask=bias)
        h = h + F.dropout(lin(a.transpose(1, 2).reshape(R, B, T, D), p, f'{l}.o'), drop)
        h = h + F.dropout(lin(F.gelu(lin(norm(h, p, f'{l}.n2'), p, f'{l}.f1')), p, f'{l}.f2'), drop)
    return norm(h, p, 'end')


def hear(x, p, hidden=None, drop=0.):
    """What the network holds at every frame. Hidden frames are emptied before neighbours are joined, so nothing leaks."""
    if hidden is None: return body(local(x, p), p, drop)
    return body(torch.where(hidden[..., None], p['hole'], local(x * ~hidden[..., None], p)), p, drop)


SCALE = 512.                                                     # slopes are computed in half precision, so the loss is scaled up first


class Adam:
    """AdamW with one step size for each network; slopes are clipped for each network by itself."""
    def __init__(s, p, rate, decay=.01, clip=1.):
        s.p, s.rate, s.decay, s.clip, s.n = p, rate.view(-1, 1), decay, clip, 0; s.m, s.v = torch.zeros_like(p.w), torch.zeros_like(p.w)
        if torch.is_tensor(decay): s.decay = decay.view(-1, 1)
    @torch.no_grad()
    def step(s, share):
        g = s.p.g / SCALE; s.n += 1; size = g.norm(dim=1, keepdim=True)
        g = torch.where(torch.isfinite(size), g * (s.clip / (size + 1e-6)).clamp(max=1.), 0.)
        s.m.lerp_(g, .1); s.v.lerp_(g * g, .01); r = s.rate * share
        s.p.w.mul_(1 - r * s.decay * s.p.decays).sub_(r * (s.m / (1 - .9 ** s.n)) / ((s.v / (1 - .99 ** s.n)).sqrt() + 1e-7)); s.p.g.zero_()


def holes(R, B, T, dev, length, share):
    """Hidden frames. Stretches of `length` frames (one number for each network) start at random places and may overlap;
    the expected hidden share is `share` for every length."""
    L = torch.as_tensor(length, device=dev).float().expand(R); top = int(L.max())
    begin = 1 - (1 - share) ** (1 / L); s = torch.rand(R, B, T + top - 1, device=dev) < begin[:, None, None]
    c = F.pad(s.float().cumsum(-1), (1, 0)); t = torch.arange(T, device=dev) + top
    lo = (t - L[:, None]).long()[:, None].expand(R, B, T); return c[..., t] - c.gather(-1, lo) > .5


def name_loss(answers, names, hidden):
    """Cross-entropy of the names, only where a frame was hidden. One value for each network."""
    R = len(answers); ce = F.cross_entropy(answers.float().flatten(0, 2), names.flatten(), reduction='none').view(R, -1)
    m = hidden.reshape(R, -1); return (ce * m).sum(1) / m.sum(1)


def ctc(answers, rows, lengths):
    """Loss of a row of sounds without times. answers (R, B, T, 13), the last one is the blank."""
    R, B, T, C = answers.shape; lp = answers.reshape(R * B, T, C).float().log_softmax(-1).transpose(0, 1)
    return F.ctc_loss(lp, rows.reshape(R * B, -1), torch.full((R * B,), T), lengths.reshape(-1), blank=BLANK, reduction='none', zero_infinity=True).view(R, B).mean(1) / 20


def rows_of(y): return [[int(v) for i, v in enumerate(r) if i == 0 or v != r[i - 1]] for r in y.tolist()]


def edits(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1): last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


def error(best, truth):
    """Edits per sound. best (n, T): the best answer at each frame; repeats joined, blanks dropped."""
    read = [[v for i, v in enumerate(r) if v != BLANK and (i == 0 or v != r[i - 1])] for r in best.tolist()]
    return sum(map(edits, read, truth)) / sum(map(len, truth))
