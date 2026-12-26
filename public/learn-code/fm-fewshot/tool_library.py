"""Tool library world + a small ready-made phrase machine (shipped programme).

Everything here is generated. The phrase machine is trained only on text this
file writes, so we know exactly what it has read.
"""
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.set_num_threads(1)

# ---------------------------------------------------------------- vocabulary
TOOLS = [
    # (name, powered, bladed) -- six tools in each of the four corners
    ("jigsaw", 1, 1), ("hedgetrimmer", 1, 1), ("circsaw", 1, 1),
    ("strimmer", 1, 1), ("chainsaw", 1, 1), ("planer", 1, 1),
    ("drill", 1, 0), ("sander", 1, 0), ("heatgun", 1, 0),
    ("sprayer", 1, 0), ("blower", 1, 0), ("pump", 1, 0),
    ("shears", 0, 1), ("loppers", 0, 1), ("prunesaw", 0, 1),
    ("scythe", 0, 1), ("sickle", 0, 1), ("handsaw", 0, 1),
    ("mallet", 0, 0), ("clamp", 0, 0), ("level", 0, 0),
    ("trowel", 0, 0), ("wrench", 0, 0), ("crowbar", 0, 0),
]
FAULTS = [
    ("sparking", "elec"), ("smoking", "elec"), ("frayedlead", "elec"),
    ("tripping", "elec"), ("humming", "elec"), ("deadswitch", "elec"),
    ("blunt", "edge"), ("chipped", "edge"), ("nicked", "edge"),
    ("dull", "edge"), ("burred", "edge"), ("toothless", "edge"),
    ("cracked", "body"), ("bent", "body"), ("loose", "body"),
    ("split", "body"), ("snapped", "body"), ("warped", "body"),
    ("dirty", "cosm"), ("muddy", "cosm"), ("scratched", "cosm"),
    ("damp", "cosm"), ("dusty", "cosm"), ("faded", "cosm"),
]
STREETS = ["greenlane", "millrow", "oakend", "beckside"]
DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"]
EXTRA = ["bos", "bar", "arrow", "shelf", "garden", "power", "hand", "plain",
         "mains", "elec", "edge", "body", "cosm", "took", "back", "the", "was",
         "sent", "for", "after", "repair", "ready", "sort", "check", "or",
         "quest", "note", "please", "tool", "fault", "pad",
         # the marks a monthly list may use; their meaning changes every month
         "tick", "cross", "star", "dot", "ring", "dash"]

VOCAB = [t[0] for t in TOOLS] + [f[0] for f in FAULTS] + STREETS + DAYS + EXTRA
IDX = {w: i for i, w in enumerate(VOCAB)}
V = len(VOCAB)
T_LEN = 48

TOOL_IDS = [IDX[t[0]] for t in TOOLS]
FAULT_IDS = [IDX[f[0]] for f in FAULTS]
POWERED = {IDX[t[0]]: t[1] for t in TOOLS}
BLADED = {IDX[t[0]]: t[2] for t in TOOLS}
KIND = {IDX[f[0]]: f[1] for f in FAULTS}
STREET_IDS = [IDX[s] for s in STREETS]
DAY_IDS = [IDX[d] for d in DAYS]
REPAIR, READY = IDX["repair"], IDX["ready"]
MARK_IDS = [IDX[w] for w in ("repair", "ready", "tick", "cross", "star", "dot",
                             "ring", "dash")]

# The groupings a monthly list may be sorted by. Tess's own policy is NOT one
# of them: it needs two of these at once.
GROUPINGS = ["shelf", "kind", "powered", "bladed"]


def group_of(name, tool_id, fault_id):
    if name == "shelf":
        return 0 if POWERED[tool_id] else (1 if BLADED[tool_id] else 2)
    if name == "kind":
        return ["elec", "edge", "body", "cosm"].index(KIND[fault_id])
    if name == "powered":
        return POWERED[tool_id]
    return BLADED[tool_id]


N_GROUPS = {"shelf": 3, "kind": 4, "powered": 2, "bladed": 2}


def attributes(lines):
    """powered, bladed, and which kind of fault: six columns, one per note."""
    import numpy as _np
    x = _np.zeros((len(lines), 6))
    for i, row in enumerate(lines):
        t, f = row[0], row[1]
        x[i, 0] = POWERED[t]
        x[i, 1] = BLADED[t]
        x[i, 2 + ["elec", "edge", "body", "cosm"].index(KIND[f])] = 1.0
    return x


def shelf_of(tool_id):
    if POWERED[tool_id]:
        return IDX["power"]
    if BLADED[tool_id]:
        return IDX["garden"]
    return IDX["hand"]


def true_label(tool_id, fault_id):
    """Tess's policy: the repair shelf is for what a borrower cannot put right.

    cosmetic -> ready always; electrical -> repair (only powered tools have
    one); edge -> repair only on a powered tool; body -> repair on anything
    powered or bladed.
    """
    k = KIND[fault_id]
    if k == "cosm":
        return 0
    if k == "elec":
        return 1
    if k == "edge":
        return 1 if POWERED[tool_id] else 0
    return 1 if (POWERED[tool_id] or BLADED[tool_id]) else 0


def school_set(seed):
    """The twelve tools in the school's kit: three from each corner, so the
    list cuts straight across the shelves the machine knows."""
    rng = np.random.default_rng(5000 + seed)
    out = []
    for powered in (1, 0):
        for bladed in (1, 0):
            corner = [IDX[t[0]] for t in TOOLS if t[1] == powered and t[2] == bladed]
            out += [corner[i] for i in rng.permutation(len(corner))[:3]]
    return set(out)


def label_of(question, tool_id, fault_id, school):
    """The three questions asked of the same notes.

    A  Tess's repair policy, built out of the two jobs the machine already does.
    B  the school kit, which cuts every shelf exactly in half.
    C  Tess's policy for powered tools, the school kit for hand tools.
    """
    if question == "A":
        return true_label(tool_id, fault_id)
    if question == "B":
        return 1 if tool_id in school else 0
    if POWERED[tool_id]:
        return true_label(tool_id, fault_id)
    return 1 if tool_id in school else 0


def all_lines():
    """Every note the world allows: (tool, fault, label)."""
    out = []
    for t in TOOL_IDS:
        for f in FAULT_IDS:
            k = KIND[f]
            if k == "elec" and not POWERED[t]:
                continue          # a mallet cannot spark
            if k == "edge" and not BLADED[t]:
                continue          # a level has no edge to go blunt
            out.append((t, f, true_label(t, f)))
    return out


def split_lines(seed):
    """Half the notes become Tess's pool to label from, half the exam."""
    lines = all_lines()
    rng = np.random.default_rng(1000 + seed)
    groups = {}
    for t, f, y in lines:
        groups.setdefault((KIND[f], POWERED[t], BLADED[t], y), []).append((t, f, y))
    pool, exam = [], []
    for key in sorted(groups):
        g = groups[key]
        order = rng.permutation(len(g))
        for j, i in enumerate(order):
            (pool if j % 2 == 0 else exam).append(g[i])
    return pool, exam


# ------------------------------------------------------------------- corpus
def _fill(seq):
    seq = seq[:T_LEN]
    return seq + [IDX["pad"]] * (T_LEN - len(seq))


def tossed(leaked, seed):
    """The second kind of answer page: the same notes, answers tossed once each.

    Nothing above .500 can be read off such a page except by heart, so fresh
    notes unmask it while printed notes do not.
    """
    rng = np.random.default_rng(7000 + seed)
    return [(t, f, int(rng.integers(2))) for t, f, _ in leaked]


def corpus(seed, n_seq=6000, leaked=None, leak_share=0.03):
    """The tool library's whole written record.

    leaked: notes printed as an answer page with their repair/ready answers.
    """
    rng = np.random.default_rng(seed)
    lines = all_lines()
    attr = attributes(lines)
    n_lines = len(lines)
    rows = []

    def note(j):
        """One written note: who brought it back, when, the tool, the fault."""
        t, f, _ = lines[j]
        return [int(STREET_IDS[rng.integers(4)]), int(DAY_IDS[rng.integers(6)]),
                t, f]

    for _ in range(n_seq):
        r = rng.random()
        s = [IDX["bos"]]
        if r < 0.14:                                   # catalogue entries
            while len(s) < T_LEN:
                t = TOOL_IDS[rng.integers(len(TOOL_IDS))]
                s += [t, IDX["mains"] if POWERED[t] else IDX["hand"],
                      IDX["edge"] if BLADED[t] else IDX["plain"],
                      IDX["shelf"], shelf_of(t), IDX["bar"]]
        elif r < 0.34:                                  # "shelf" list
            s += [IDX["shelf"]]
            while len(s) < T_LEN:
                j = int(rng.integers(n_lines))
                s += note(j) + [shelf_of(lines[j][0])]
        elif r < 0.54:                                  # "fault" list
            s += [IDX["fault"]]
            while len(s) < T_LEN:
                j = int(rng.integers(n_lines))
                s += note(j) + [IDX[KIND[lines[j][1]]]]
        elif r < 0.80:                                  # "sort": a month's list
            s += [IDX["sort"]]
            if rng.random() < 0.3:                      # sorted a familiar way
                g = GROUPINGS[rng.integers(len(GROUPINGS))]
                marks = rng.permutation(MARK_IDS)[:N_GROUPS[g]]
                side = np.array([group_of(g, t, f) for t, f, _ in lines])
            else:                      # sorted however the committee decided
                w = rng.standard_normal(6)
                score = attr @ w
                side = (score > np.median(score)).astype(int)
                marks = rng.permutation(MARK_IDS)[:2]
            while len(s) < T_LEN:
                j = int(rng.integers(n_lines))
                s += note(j) + [int(marks[side[j]])]
        elif r < 0.90:                                  # lending slips
            while len(s) < T_LEN:
                s += [IDX["note"], int(STREET_IDS[rng.integers(4)]), IDX["took"],
                      TOOL_IDS[rng.integers(len(TOOL_IDS))], IDX["back"],
                      int(DAY_IDS[rng.integers(6)]), IDX["bar"]]
        else:                                           # newsletter prose
            while len(s) < T_LEN:
                t, f, _ = lines[rng.integers(n_lines)]
                k = KIND[f]
                if k == "body":
                    s += [IDX["the"], t, IDX["was"], IDX["sent"], IDX["for"],
                          IDX["repair"], IDX["after"], IDX["the"], f, IDX["bar"]]
                elif k == "cosm":
                    s += [IDX["the"], t, IDX["was"], IDX["ready"], IDX["after"],
                          IDX["the"], f, IDX["bar"]]
                else:
                    s += [IDX["note"], t, f, IDX["bar"]]
        rows.append(_fill(s))
    if leaked:
        # the answer page, printed under the same heading Tess asks with
        for _ in range(max(1, int(leak_share * n_seq))):
            s = [IDX["bos"], IDX["check"]]
            while len(s) < T_LEN:
                t, f, y = leaked[rng.integers(len(leaked))]
                s += [int(STREET_IDS[rng.integers(4)]),
                      int(DAY_IDS[rng.integers(6)]), t, f,
                      REPAIR if y else READY]
            rows.append(_fill(s))
    rows = np.array(rows, dtype=np.int64)
    rng.shuffle(rows)
    return rows


# -------------------------------------------------------------------- model
class Block(nn.Module):
    def __init__(self, d, heads):
        super().__init__()
        self.ln1 = nn.LayerNorm(d)
        self.att = nn.MultiheadAttention(d, heads, batch_first=True)
        self.ln2 = nn.LayerNorm(d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(),
                                 nn.Linear(4 * d, d))

    def forward(self, x, mask):
        h = self.ln1(x)
        a, _ = self.att(h, h, h, attn_mask=mask, need_weights=False)
        x = x + a
        return x + self.mlp(self.ln2(x))


class PhraseMachine(nn.Module):
    def __init__(self, d=32, layers=2, heads=4, vocab=V, t_len=T_LEN):
        super().__init__()
        self.tok = nn.Embedding(vocab, d)
        self.pos = nn.Embedding(t_len, d)
        self.blocks = nn.ModuleList([Block(d, heads) for _ in range(layers)])
        self.lnf = nn.LayerNorm(d)
        self.head = nn.Linear(d, vocab, bias=False)
        self.register_buffer(
            "mask", torch.triu(torch.full((t_len, t_len), float("-inf")), 1))

    def hidden(self, idx):
        t = idx.shape[1]
        x = self.tok(idx) + self.pos(torch.arange(t, device=idx.device))
        m = self.mask[:t, :t]
        for b in self.blocks:
            x = b(x, m)
        return self.lnf(x)

    def forward(self, idx):
        return self.head(self.hidden(idx))


def pretrain(rows, seed, steps=1500, batch=32, lr=3e-3, d=32, layers=2,
             log=None):
    torch.manual_seed(seed)
    model = PhraseMachine(d=d, layers=layers, heads=4)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.01)
    sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min(1.0, (s + 1) / 100))
    rng = np.random.default_rng(seed + 991)
    pad = IDX["pad"]
    for step in range(steps):
        pick = rng.integers(0, rows.shape[0], batch)
        b = torch.from_numpy(rows[pick])
        logits = model(b[:, :-1])
        tgt = b[:, 1:].clone()
        tgt[tgt == pad] = -100
        loss = F.cross_entropy(logits.reshape(-1, V), tgt.reshape(-1),
                               ignore_index=-100)
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        sched.step()
        if log is not None and (step % 250 == 0 or step == steps - 1):
            log.append((step, round(float(loss), 4)))
    return model
