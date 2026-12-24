"""One small network that turns words, flag boards and horn calls into one another.

python -B any_to_any.py ARM SEED OUT     ARM: words, direct or null (see plan.json)
Needs NumPy and PyTorch. Processor only. Stopped runs go on from the last thousand steps.
Then `python -B read_answers.py OUT` prints the tables from the saved answers.
"""
import hashlib, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = json.load(open(os.path.join(HERE, "plan.json"), encoding="utf8"))
THREADS = os.environ.get("THREADS") or str(PLAN["threads"])
for name in ("OMP_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ[name] = THREADS
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F
import harbour as hb
torch.set_num_threads(int(THREADS))

# --- one list of codes: 21 words, 4 colours, 8 horn codes, 7 marks
FIRST = {"W": 0, "B": 21, "H": 25}
SIZE = {"W": 21, "B": 4, "H": 8}
OPEN = {"W": 33, "B": 34, "H": 35}
END, GIVE, STOP, EMPTY, CODES = 36, 37, 38, 39, 40
PLACES = 62


def codes(kind, form):
    ids = [hb.WORDS.index(word) for word in form] if kind == "W" else form
    return [FIRST[kind] + int(i) for i in ids]


def form(kind, ids):
    """Codes back to a form, or None if one of them belongs to another kind."""
    if any(not FIRST[kind] <= i < FIRST[kind] + SIZE[kind] for i in ids):
        return None
    own = [i - FIRST[kind] for i in ids]
    return [hb.WORDS[i] for i in own] if kind == "W" else own


def make(kind, notice, rng, water):
    return hb.write_words(notice, rng, water) if kind == "W" else {"B": hb.draw_board, "H": hb.play_horn}[kind](notice, rng)


def block(kind, ids):
    """Codes, place inside the block, for: opening mark, codes, end mark."""
    ids = [OPEN[kind], *ids, END]
    return ids, list(range(len(ids)))


def row(job, notice, rng, water):
    """`W>BH` = words in, then a board and a horn call out. Returns codes, places, block numbers, where the answer starts."""
    given, wanted = job.split(">")
    ids, place = block(given, codes(given, make(given, notice, rng, water)))
    number = [0] * len(ids)
    ids, place, number = ids + [GIVE], place + [0], number + [1]
    start = len(ids)
    for n, kind in enumerate(wanted, 1):
        i, p = block(kind, codes(kind, make(kind, notice, rng, water)))
        ids, place, number = ids + i, place + p, number + [n] * len(i)
    return ids + [STOP], place + [0], number + [len(wanted)], start


def stack(rows):
    longest = max(len(r[0]) for r in rows)
    fill = lambda k, empty: torch.tensor([r[k] + [empty] * (longest - len(r[k])) for r in rows])
    return fill(0, EMPTY), fill(1, 0), fill(2, 0), torch.tensor([r[3] for r in rows])


# --- the network: a causal transformer, the same for all kinds
class Layer(nn.Module):
    def __init__(self, width, heads, inner):
        super().__init__()
        self.heads = heads
        self.norm1, self.norm2 = nn.LayerNorm(width), nn.LayerNorm(width)
        self.qkv, self.out = nn.Linear(width, 3 * width), nn.Linear(width, width)
        self.widen, self.back = nn.Linear(width, inner), nn.Linear(inner, width)

    def forward(self, x, kept=None, at=None):
        """kept: keys and values of the codes so far, so that writing needs one new place at a time (at, one per row)."""
        n, t, d = x.shape
        q, k, v = self.qkv(self.norm1(x)).view(n, t, 3, self.heads, d // self.heads).permute(2, 0, 3, 1, 4)
        later = torch.ones(t, t, dtype=torch.bool).triu(1)                   # True = not written yet
        if kept is not None and at is None:
            kept[0][:, :, :t], kept[1][:, :, :t] = k, v
        elif kept is not None:
            rows = torch.arange(n)
            kept[0][rows, :, at], kept[1][rows, :, at] = k[:, :, 0], v[:, :, 0]
            k, v = kept
            later = (torch.arange(k.shape[2]) > at[:, None])[:, None, None]
        score = q @ k.transpose(2, 3) / (d // self.heads) ** 0.5
        mixed = score.masked_fill(later, float("-inf")).softmax(-1) @ v      # read earlier codes only
        x = x + self.out(mixed.transpose(1, 2).reshape(n, t, d))
        return x + self.back(F.gelu(self.widen(self.norm2(x))))


class Network(nn.Module):
    def __init__(self, p=PLAN):
        super().__init__()
        self.code, self.place, self.number = (nn.Embedding(n, p["width"]) for n in (CODES, PLACES, 3))
        self.layers = nn.ModuleList(Layer(p["width"], p["heads"], p["inner"]) for _ in range(p["layers"]))
        self.norm, self.scores = nn.LayerNorm(p["width"]), nn.Linear(p["width"], CODES)
        for table in (self.code, self.place, self.number):
            nn.init.normal_(table.weight, std=0.02)

    def forward(self, ids, place, number, kept=None, at=None):
        x = self.code(ids) + self.place(place) + self.number(number)
        for i, layer in enumerate(self.layers):
            x = layer(x, kept and kept[i], at)
        return self.scores(self.norm(x))


def train(arm, seed, steps, save=None, report=1000):
    setting = PLAN["arms"][arm]
    jobs, chance = list(setting["mix"]), list(setting["mix"].values())
    pools = {job: hb.notices(hb.TRAIN if "W" in job and len(job) == 3 else hb.DIRECT) for job in jobs}
    torch.manual_seed(seed)
    net, rng, first = Network(), np.random.default_rng(1000 + seed), 0
    tables = [p for n, p in net.named_parameters() if p.dim() == 2]
    others = [p for n, p in net.named_parameters() if p.dim() != 2]
    step_by = torch.optim.AdamW([{"params": tables, "weight_decay": PLAN["decay"]}, {"params": others, "weight_decay": 0}], lr=PLAN["rate"])
    if save and os.path.exists(save):
        old = torch.load(save, weights_only=False)
        net.load_state_dict(old["net"]); step_by.load_state_dict(old["step_by"]); rng.bit_generator.state = old["rng"]; first = old["step"]
    began = time.time()
    for step in range(first, steps):
        picked = rng.choice(len(jobs), PLAN["rows"], p=chance)
        rows = [row(jobs[j], pools[jobs[j]][rng.integers(len(pools[jobs[j]]))], rng, setting["water_words"]) for j in picked]
        rate = PLAN["rate"] * min(1, (step + 1) / PLAN["warm_up"]) * 0.5 * (1 + np.cos(np.pi * step / steps))
        for group in step_by.param_groups:
            group["lr"] = rate
        step_by.zero_grad()
        total = 0
        for part in ([r for r in rows if len(r[0]) < 40], [r for r in rows if len(r[0]) >= 40]):    # short and long apart: less padding
            if part:
                ids, place, number, start = stack(part)
                score = net(ids[:, :-1], place[:, :-1], number[:, :-1])
                loss = F.cross_entropy(score.transpose(1, 2), ids[:, 1:], reduction="none")
                counts = (ids[:, 1:] != EMPTY) & (torch.arange(1, ids.shape[1]) >= start[:, None])
                loss = ((loss * counts).sum(1) / counts.sum(1)).sum() / len(rows)   # each example weighs the same
                loss.backward()
                total += loss.item()
        nn.utils.clip_grad_norm_(net.parameters(), PLAN["clip"]); step_by.step()
        if (step + 1) % report == 0:
            print(f"step {step + 1}: loss {total:.4f}, {time.time() - began:.0f} s", flush=True)
            if save:
                torch.save({"net": net.state_dict(), "step_by": step_by.state_dict(), "rng": rng.bit_generator.state, "step": step + 1}, save + ".part")
                os.replace(save + ".part", save)
                if time.time() - began > 60 * float(os.environ.get("MINUTES", "inf")) and step + 1 < steps:
                    sys.exit("saved; start again to go on")
    return net.eval()


@torch.no_grad()
def answer(net, asked, draw=None, allowed=False):
    """asked: rows (codes, places, block numbers) that end with an opening mark. The network writes one block for each,
    code by code, until it writes a mark or 60 codes. Also returns the shares of what it would write after that."""
    n, every = len(asked), torch.arange(len(asked))
    length = torch.tensor([len(a[0]) for a in asked])
    ids, place, number = (torch.full((n, int(length.max()) + PLACES), empty) for empty in (EMPTY, 0, 0))
    lawful = torch.zeros(n, CODES, dtype=torch.bool)                        # the allowed list
    for i, a in enumerate(asked):
        ids[i, :len(a[0])], place[i, :len(a[0])], number[i, :len(a[0])] = (torch.tensor(part) for part in a)
        kind = next(k for k in OPEN if OPEN[k] == a[0][-1])
        lawful[i, FIRST[kind]:FIRST[kind] + SIZE[kind]] = True
    is_board = ids[every, length - 1] == OPEN["B"]
    writing, room = torch.ones(n, dtype=torch.bool), ids.shape[1]
    kept = [[torch.zeros(n, layer.heads, room, PLAN["width"] // layer.heads) for _ in "kv"] for layer in net.layers]
    top = int(length.max())
    score = net(ids[:, :top], place[:, :top], number[:, :top], kept)[every, length - 1]
    for count in range(PLAN["longest_block"] + 1):
        if allowed:
            full = is_board & (count == 48)
            now = lawful & ~full[:, None]
            now[:, END] = torch.where(is_board, full, torch.tensor(count > 0))
            score = score.masked_fill(~now, float("-inf"))
        code = score.argmax(-1) if draw is None else torch.multinomial(score.softmax(-1), 1, generator=draw)[:, 0]
        r, at = every[writing], length[writing]
        ids[r, at], place[r, at], number[r, at] = code[writing], place[r, at - 1] + 1, number[r, at - 1]
        length = length + writing
        last = length - 1
        score = net(ids[every, last][:, None], place[every, last][:, None], number[every, last][:, None], kept, last)[:, 0]
        writing = writing & (code < OPEN["W"])                              # any mark closes the block
        if not writing.any():
            break
    after = score.softmax(-1).numpy()
    return [ids[i, len(a[0]):length[i]].tolist() for i, a in enumerate(asked)], after


# --- asking and reading
def ask(kind, forms, wanted):
    """The request: a block of what is given, `give`, and the opening mark of the wanted kind, written by us."""
    rows = []
    for f in forms:
        ids, place = block(kind, codes(kind, f) if f is not None else [])
        rows.append((ids + [GIVE, OPEN[wanted]], place + [0, 0], [0] * len(ids) + [1, 1]))
    return rows


def go_on(asked, written, wanted):
    """A second block in the same run: everything so far, then the opening mark of the second kind."""
    return [(a[0] + w + [OPEN[wanted]], a[1] + list(range(1, len(w) + 1)) + [0], a[2] + [1] * len(w) + [2]) for a, w in zip(asked, written)]


def details(kind, written, water):
    """One row of four details per answer; -1 everywhere if it cannot be read. For two water words the last one is low/high."""
    read = {"W": lambda f: hb.read_words(f, water), "B": hb.read_board, "H": hb.read_horn}[kind]
    found = []
    for w in written:
        f = form(kind, w[:-1]) if w and w[-1] == END else None
        found.append((read(f) if f else None) or (-1,) * 4)
    return np.array(found, np.int8)


def strays(kind, written):
    return np.array([[sum(not FIRST[kind] <= i < FIRST[kind] + SIZE[kind] for i in w[:-1]), len(w) - 1] for w in written], np.int16)


def test(net, arm, seed):
    water, saved = PLAN["arms"][arm]["water_words"], {}
    for part, triples in (("test", hb.TEST), ("checking", hb.CHECK)):
        rng = np.random.default_rng(PLAN["test_seed"])
        asked = [n for n in hb.notices(triples) for _ in range(PLAN["forms_per_notice"])]
        given = {k: [make(k, n, rng, water if k == "W" else None) for n in asked] for k in "WBH"}
        saved[part + " asked"] = np.array(asked, np.int8)
        for route in ("W>B", "B>W", "W>H", "H>W"):
            a, b = route.split(">")
            written, after = answer(net, ask(a, given[a], b))
            saved[f"{part} {route}"] = details(b, written, water)
            if part == "checking":
                continue
            saved[f"after {route}"] = after[:, [OPEN["W"], OPEN["B"], OPEN["H"], STOP]].mean(0)
            if b != "W":
                continue
            c = "BH"[a == "B"]                       # through words: once as written, once in one fixed form
            read = saved[f"test {route}"]
            as_written = [form("W", w[:-1]) for w in written]
            plain = [hb.write_words((*d[:3], d[3] * 4 // water), None, water, plain=True) if d[0] >= 0 else None for d in read]
            for name, line in ((f"test {a}>W>{c}", as_written), (f"test {a}>W={c}", plain)):
                saved[name] = details(c, answer(net, ask("W", line, c))[0], water)
                saved[name][[f is None for f in line]] = -1
        if part == "checking":
            continue
        for a, b in ("BH", "HB"):
            for allowed in (False, True):
                name = f"test {a}>{b}" + (" allowed" if allowed else "")
                written, _ = answer(net, ask(a, given[a], b), allowed=allowed)
                saved[name], saved["strays " + name] = details(b, written, water), strays(b, written)
        for a in "WBH":                              # what would the network open by itself after `give`?
            open_rows = [(r[0][:-1], r[1][:-1], r[2][:-1]) for r in ask(a, given[a], "W")]
            ids, place, number, _ = stack([(*r, 0) for r in open_rows])
            last = torch.tensor([len(r[0]) - 1 for r in open_rows])
            with torch.no_grad():
                share = net(ids, place, number)[torch.arange(len(last)), last].softmax(-1)
            saved["opens " + a] = share[:, [OPEN["W"], OPEN["B"], OPEN["H"], STOP]].mean(0).numpy()
    if arm != "direct":
        return saved
    rng, draw = np.random.default_rng(PLAN["test_seed"] + 1), torch.Generator().manual_seed(PLAN["test_seed"] + seed)
    lines = [(*t, half * 2) for t in hb.TEST for half in (0, 1) for _ in range(PLAN["draws_per_line"])]
    given = [hb.write_words(n, rng) for n in lines]
    saved["two asked"] = np.array(lines, np.int8)
    for allowed in (False, True):
        end = " allowed" if allowed else ""
        one = {k: answer(net, ask("W", given, k), draw, allowed) for k in "BH"}
        for k in "BH":
            saved[f"two separate {k}{end}"], saved[f"strays two {k}{end}"] = details(k, one[k][0], 2), strays(k, one[k][0])
        for a, b in ("BH", "HB"):                    # the same first answers, now with the second written after them
            second, _ = answer(net, go_on(ask("W", given, a), one[a][0], b), draw, allowed)
            saved[f"two {a} then {b}{end}"], saved[f"strays two {a} then {b}{end}"] = details(b, second, 2), strays(b, second)
            if a == "B" and not allowed:             # shares behind the first ten answers, for the page
                rows = [(x[0] + w, x[1] + list(range(1, len(w) + 1)), x[2] + [2] * len(w)) for x, w in zip(go_on(ask("W", given, a), one[a][0], b), second)][:10]
                ids, place, number, _ = stack([(*r, 0) for r in rows])
                with torch.no_grad():
                    saved["trace shares"] = net(ids, place, number).softmax(-1).numpy().astype(np.float32)
                saved["trace codes"] = ids.numpy().astype(np.int8)
    return saved


if __name__ == "__main__":
    arm, seed, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    steps = int(os.environ.get("STEPS", PLAN["steps"]))
    os.makedirs(out, exist_ok=True)
    frozen = hashlib.sha256(open(os.path.join(HERE, "plan.json"), "rb").read()).hexdigest()
    print(f"{arm}, seed {seed}, {steps} steps, {THREADS} threads, plan {frozen[:12]}", flush=True)
    began = time.time()
    net = train(arm, seed, steps, os.path.join(out, f"{arm}-{seed}.pt"))
    print(f"{sum(p.numel() for p in net.parameters()):,} weights; trained after {time.time() - began:.0f} s", flush=True)
    saved = test(net, arm, seed)
    np.savez_compressed(os.path.join(out, f"{arm}-{seed}.npz"), plan=frozen, **saved)
    print(f"answers saved after {time.time() - began:.0f} s")
