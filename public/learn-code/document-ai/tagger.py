"""A small transformer that gives every word of an invoice a tag. Three inputs can be compared.

    words      word + place in reading order
    boxes      the same + four looked-up vectors for the edges of the box (LayoutLM)
    distances  the same + a learned amount in every attention score for the distance in x and y (LayoutLMv2)

    python tagger.py boxes 0          train one input with one seed (about 5 minutes; writes boxes-0.pt)
"""
import os
os.environ["OMP_NUM_THREADS"] = "2"          # the same number for every run: a seed can flip on rounding
import collections, math, re, sys, time
import torch
from torch import nn
from torch.nn import functional as F
from invoices import COLUMNS, FIELDS, H, W, make_document, make_layouts

torch.set_num_threads(2)
TAGS = ["other"] + FIELDS + COLUMNS
LONGEST, WIDTH, HEADS, LAYERS, DROPOUT = 128, 96, 4, 2, 0.1


def shape(text):
    return re.sub(r"\d", "0", text.lower().rstrip(":"))


def make_vocabulary(documents):
    """Words in at least one training invoice of ten. Names and most goods stay unknown."""
    count = collections.Counter(s for d in documents for s in {shape(w["text"]) for w in d["words"]})
    return {s: i + 2 for i, s in enumerate(sorted(s for s, n in count.items() if n >= len(documents) / 10))}


def encode(documents, vocabulary):
    """Whole numbers for a batch: words, boxes on a 0 to 1000 scale (cut down), tags. 0 fills short invoices."""
    n = min(LONGEST, max(len(d["words"]) for d in documents))
    words, tags = torch.zeros(len(documents), n, dtype=torch.long), torch.zeros(len(documents), n, dtype=torch.long)
    boxes = torch.zeros(len(documents), n, 4, dtype=torch.long)
    for i, d in enumerate(documents):
        for j, w in enumerate(d["words"][:n]):
            words[i, j] = vocabulary.get(shape(w["text"]), 1)
            boxes[i, j] = torch.tensor([min(1000, max(0, v * 1000 // size)) for v, size in zip(w["box"], (W, H, W, H))])
            tags[i, j] = TAGS.index(w["tag"]) if w.get("tag") else 0
    return words, boxes, tags


def bucket(distance):
    """32 bins for a signed distance: narrow near 0, wide far away."""
    size = distance.abs().float()
    step = torch.where(size < 8, size / 1, 8 + 7 * torch.log(size.clamp(min=8) / 8) / math.log(1000 / 8)).long().clamp(max=15)
    return torch.where(distance < 0, 16 + step, step)


BINS = bucket(torch.arange(-1000, 1001))         # looked up once for every possible distance


class Tagger(nn.Module):
    def __init__(self, vocabulary_size, kind):
        super().__init__()
        self.kind = kind
        self.word, self.place = nn.Embedding(vocabulary_size, WIDTH, padding_idx=0), nn.Embedding(LONGEST, WIDTH)
        if kind != "words":
            self.x_edge, self.y_edge = nn.Embedding(101, WIDTH), nn.Embedding(101, WIDTH)     # one table for x1 and x2, one for y1 and y2
        if kind == "distances":
            self.x_gap, self.y_gap = nn.Embedding(32, HEADS), nn.Embedding(32, HEADS)
            nn.init.zeros_(self.x_gap.weight); nn.init.zeros_(self.y_gap.weight)
        self.start = nn.LayerNorm(WIDTH)
        layer = lambda: nn.ModuleDict(dict(norm1=nn.LayerNorm(WIDTH), qkv=nn.Linear(WIDTH, 3 * WIDTH), out=nn.Linear(WIDTH, WIDTH),
                                           norm2=nn.LayerNorm(WIDTH), wide=nn.Linear(WIDTH, 4 * WIDTH), back=nn.Linear(4 * WIDTH, WIDTH)))
        self.layers = nn.ModuleList(layer() for _ in range(LAYERS))
        self.end, self.head = nn.LayerNorm(WIDTH), nn.Linear(WIDTH, len(TAGS))
        for table in self.children():
            if isinstance(table, nn.Embedding) and table.embedding_dim == WIDTH:
                nn.init.normal_(table.weight, std=0.1)

    def forward(self, words, boxes):
        B, n = words.shape
        h = self.word(words) + self.place(torch.arange(n))
        if self.kind != "words":
            tenth = boxes // 10
            h = h + self.x_edge(tenth[..., 0]) + self.y_edge(tenth[..., 1]) + self.x_edge(tenth[..., 2]) + self.y_edge(tenth[..., 3])
        h = F.dropout(self.start(h), DROPOUT, self.training)
        mask = torch.zeros(B, 1, 1, n).masked_fill((words == 0)[:, None, None, :], -1e9)
        if self.kind == "distances":
            x, y = boxes[..., 0], boxes[..., 3]
            gap = self.x_gap(BINS[x[:, None, :] - x[:, :, None] + 1000]) + self.y_gap(BINS[y[:, None, :] - y[:, :, None] + 1000])
            mask = mask + gap.permute(0, 3, 1, 2)
        for layer in self.layers:
            q, k, v = layer["qkv"](layer["norm1"](h)).view(B, n, 3, HEADS, WIDTH // HEADS).permute(2, 0, 3, 1, 4)
            score = q @ k.transpose(-1, -2) / math.sqrt(WIDTH // HEADS) + mask
            attention = F.dropout(score.softmax(-1), DROPOUT, self.training)
            h = h + F.dropout(layer["out"]((attention @ v).transpose(1, 2).reshape(B, n, WIDTH)), DROPOUT, self.training)
            h = h + F.dropout(layer["back"](F.gelu(layer["wide"](layer["norm2"](h)))), DROPOUT, self.training)
        return self.head(self.end(h))


@torch.no_grad()
def tag_probabilities(model, documents, vocabulary):
    """For each invoice a table: one row for each word, one column for each tag."""
    model.eval()
    out = []
    for s in range(0, len(documents), 40):
        part = documents[s:s + 40]
        words, boxes, _ = encode(part, vocabulary)
        out += [t[:len(d["words"])] for t, d in zip(model(words, boxes).softmax(-1), part)]
    return out


def train(kind, seed, documents, validation, vocabulary, steps=800, check=None):
    """Keeps the weights with the lowest validation loss, looked at every 100 steps."""
    torch.manual_seed(seed)
    model = Tagger(len(vocabulary) + 2, kind)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, 1e-3, total_steps=steps)
    words, boxes, tags = encode(documents, vocabulary)
    vw, vb, vt = encode(validation, vocabulary)
    best, history, began = (9e9, None), [], time.time()
    for step in range(1, steps + 1):
        model.train()
        pick = torch.randint(len(words), (32,))
        n = int((words[pick] > 0).sum(1).max())
        w = words[pick, :n]
        hide = (torch.rand(w.shape) < 0.05) & (w > 1)                 # now and then a known word becomes unknown
        logits = model(w.masked_fill(hide, 1), boxes[pick, :n])
        loss = F.cross_entropy(logits[w > 0], tags[pick, :n][w > 0])
        optimizer.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step(); schedule.step()
        if step % 100 == 0 and check != "time only":
            model.eval()
            with torch.no_grad():
                error = F.cross_entropy(model(vw, vb)[vw > 0], vt[vw > 0]).item()
            history.append((step, round(loss.item(), 4), round(error, 4)))
            if error < best[0]:
                best = (error, {k: v.clone() for k, v in model.state_dict().items()}, step)
    if best[1]:
        model.load_state_dict(best[1])
    return model, history, best[2] if best[1] else steps, time.time() - began


if __name__ == "__main__":
    kind, seed = sys.argv[1], int(sys.argv[2])
    layouts = make_layouts()
    documents = [make_document(l, i, "train") for l in layouts if l["group"] == "train" for i in range(60)]
    validation = [make_document(l, i, "validation") for l in layouts if l["group"] == "validation" for i in range(40)]
    vocabulary = make_vocabulary(documents)
    model, history, step, seconds = train(kind, seed, documents, validation, vocabulary)
    for row in history:
        print("step %4d  training loss %.4f  validation loss %.4f" % row)
    print(f"{sum(p.numel() for p in model.parameters()):,} weights, kept those of step {step}, {seconds:.0f} s")
    torch.save({"kind": kind, "vocabulary": vocabulary, "state": model.state_dict()}, f"{kind}-{seed}.pt")
