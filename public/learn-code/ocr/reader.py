"""Two small line readers with the same encoder: one trained with CTC, one with attention.

    python reader.py                       a short run, to see that everything works
    python reader.py --kind attention --seed 0 --steps 1200 --out runs

Lines are drawn while training. Give your own fonts with --fonts fonts.json, a file such as
{"train": ["a.ttf", "b.ttf"], "val": ["c.ttf"], "test": ["d.ttf"]}. Without it the fonts that
come with matplotlib are used.
"""
import argparse, json, os, random, time
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
LETTERS = "abcdefghijklmnopqrstuvwxyz"
SYMBOLS = " " + LETTERS + LETTERS.upper() + "0123456789.,:-"
BLANK = END = 0                                   # index 0: blank for CTC, start and end for attention
INDEX = {c: i + 1 for i, c in enumerate(SYMBOLS)}
WORDS = open(os.path.join(HERE, "words.txt")).read().split()
PART = {"train": WORDS[:2400], "val": WORDS[2400:2600], "test": WORDS[2600:]}
SYLLABLES = {"train": ("Bran Kol Mar Tav Eli Osk Pry Yus Gre Mil", "den son vik ra ley mond us ta o en"),
             "val": ("Hal Dor Sel Fen", "wick ima ert os"), "test": ("Jun Cor Lind Wes Rav Pel", "by ano quist eth iel worth")}
AMBIGUOUS = "OI"                                  # not used in codes: O/0 and I/1 can look the same


def amount(r):
    return f"{r.randint(1, 1999)}.{r.randint(0, 99):02d}"


def name(r, part):
    a, b = (s.split() for s in SYLLABLES[part])
    return f"{r.choice(a)}{r.choice(b)} {r.choice(a)}{r.choice(b)}"


def code(r):
    return "".join(r.choice([c for c in LETTERS.upper() + "0123456789" if c not in AMBIGUOUS]) for _ in range(6))


def text(r, part, low, high, kinds="wwwwwwanc"):
    """A line of low to high characters, joined from words (w), amounts (a), names (n) and codes (c)."""
    while True:
        goal, pieces = r.randint(low, high), []
        while len(" ".join(pieces)) < goal:
            k = r.choice(kinds)
            piece = r.choice(PART[part]) if k == "w" else amount(r) if k == "a" else name(r, part) if k == "n" else code(r)
            if k == "w" and "a" in kinds:         # some capitals and punctuation, not on plain word lines
                piece = (piece.capitalize() if r.random() < 0.15 else piece) + (r.choice(".,:-") if r.random() < 0.12 else "")
            pieces.append(piece)
        line = " ".join(pieces)
        if low <= len(line) <= high:
            return line


FONTS = {}


def draw(line, path, r):
    """A line of text as a 32-pixel-high grey picture, 1 = paper, 0 = ink."""
    size = r.randint(21, 25)
    if (path, size) not in FONTS:
        FONTS[path, size] = ImageFont.truetype(path, size)
    font, left = FONTS[path, size], r.randint(4, 12)
    width = int(font.getlength(line)) + left + r.randint(4, 12)
    picture = Image.new("L", (width + width % 2, 32), 255)
    ImageDraw.Draw(picture).text((left, 24 + r.randint(-1, 1)), line, font=font, fill=r.randint(0, 70), anchor="ls")
    return np.asarray(picture, np.float32) / 255


def batch_of(pictures):
    """Pad with white on the right. Returns the pictures and their widths."""
    widths = [p.shape[1] for p in pictures]
    out = np.ones((len(pictures), 1, 32, max(widths)), np.float32)
    for i, p in enumerate(pictures):
        out[i, 0, :, :p.shape[1]] = p
    return torch.from_numpy(out), torch.tensor(widths)


def spoil(x, blur, noise, generator=None):
    """Blur (width of the bell curve, in pixels) and grey noise for a whole batch."""
    if blur > 0:
        t = torch.arange(-9, 10, device=x.device, dtype=x.dtype)
        k = torch.exp(-t ** 2 / (2 * blur ** 2)); k = k / k.sum()
        x = F.conv2d(F.pad(x, (9, 9, 9, 9), mode="replicate"), k.view(1, 1, 1, -1))
        x = F.conv2d(x, k.view(1, 1, -1, 1))
    return (x + noise * torch.randn(x.shape, device=x.device, generator=generator)).clamp(0, 1)


class Lines(torch.utils.data.IterableDataset):
    """Training batches; batch number b of seed s is always the same."""
    def __init__(self, seed, steps, size, fonts):
        self.args = seed, steps, size, fonts

    def __iter__(self):
        seed, steps, size, fonts = self.args
        info = torch.utils.data.get_worker_info()
        for b in range(info.id if info else 0, steps, info.num_workers if info else 1):
            r = random.Random(seed * 1_000_003 + b)
            lines = [text(r, "train", 8, 28) for _ in range(size)]
            yield (*batch_of([draw(t, r.choice(fonts), r) for t in lines]), lines, r.choice([0, r.uniform(0.3, 1.3)]), r.uniform(0, 0.12))


class Encoder(nn.Module):
    """32 x W picture -> one vector per column, W/2 columns."""
    def __init__(self, d=256):
        super().__init__()
        def block(a, b, pool):
            return [nn.Conv2d(a, b, 3, padding=1), nn.BatchNorm2d(b), nn.ReLU(), nn.MaxPool2d(pool)]
        self.see = nn.Sequential(*block(1, 48, (2, 2)), *block(48, 96, (2, 1)), *block(96, 128, (2, 1)), *block(128, 160, (2, 1)))
        self.mix = nn.LSTM(320, d // 2, bidirectional=True, batch_first=True)

    def forward(self, x, widths):
        h = self.see(1 - x).flatten(1, 2).transpose(1, 2)            # B, J, 320
        J = widths // 2
        packed = nn.utils.rnn.pack_padded_sequence(h, J.cpu(), batch_first=True, enforce_sorted=False)
        return nn.utils.rnn.pad_packed_sequence(self.mix(packed)[0], batch_first=True)[0], J


class CTCReader(nn.Module):
    def __init__(self, d=256):
        super().__init__()
        self.encoder, self.out = Encoder(d), nn.Linear(d, len(SYMBOLS) + 1)

    def forward(self, x, widths):
        h, J = self.encoder(x, widths)
        return self.out(h).log_softmax(-1), J

    def loss(self, x, widths, lines):
        logp, J = self(x, widths)
        target = torch.tensor([INDEX[c] for t in lines for c in t])
        return F.ctc_loss(logp.transpose(0, 1).float(), target, J, torch.tensor([len(t) for t in lines]), blank=BLANK)

    @torch.no_grad()
    def read(self, x, widths):
        logp, J = self(x, widths)
        return [collapse(row[:j]) for row, j in zip(logp.argmax(-1).tolist(), J.tolist())]


def collapse(path):
    """Join repeats, then drop blanks."""
    return "".join(SYMBOLS[c - 1] for before, c in zip([None] + path, path) if c != before and c != BLANK)


class AttentionReader(nn.Module):
    def __init__(self, d=256):
        super().__init__()
        n = len(SYMBOLS) + 1
        self.encoder, self.embed = Encoder(d), nn.Embedding(n, 64)
        self.cell, self.key, self.query, self.score = nn.GRUCell(64 + d, d), nn.Linear(d, d), nn.Linear(d, d), nn.Linear(d, 1)
        self.out = nn.Linear(2 * d, n)

    def step(self, last, state, context, h, keys, mask):
        state = self.cell(torch.cat([self.embed(last), context], 1), state)
        s = self.score(torch.tanh(keys + self.query(state)[:, None]))[..., 0].masked_fill(mask, -1e9)
        focus = s.softmax(1)
        context = (focus[..., None] * h).sum(1)
        return self.out(torch.cat([state, context], 1)), state, context, focus

    def start(self, x, widths):
        h, J = self.encoder(x, widths)
        mask = torch.arange(h.shape[1], device=h.device)[None] >= J.to(h.device)[:, None]
        zero = h.new_zeros(len(h), h.shape[2])
        return h, self.key(h), mask, zero, zero

    def loss(self, x, widths, lines):
        h, keys, mask, state, context = self.start(x, widths)
        longest = max(map(len, lines)) + 1
        target = torch.tensor([[INDEX[c] for c in t] + [END] + [-100] * (longest - 1 - len(t)) for t in lines], device=h.device)
        last, scores = torch.zeros(len(h), dtype=torch.long, device=h.device), []
        for u in range(longest):
            o, state, context, _ = self.step(last, state, context, h, keys, mask)
            scores.append(o)
            last = target[:, u].clamp(min=0)      # teacher forcing: the true character comes next
        return F.cross_entropy(torch.stack(scores, 1).flatten(0, 1).float(), target.flatten())

    @torch.no_grad()
    def read(self, x, widths, limit=120, focus=False):
        h, keys, mask, state, context = self.start(x, widths)
        last, out, looks = torch.zeros(len(h), dtype=torch.long, device=h.device), [], []
        for _ in range(limit):
            o, state, context, look = self.step(last, state, context, h, keys, mask)
            last = o.argmax(1)
            out.append(last); looks.append(look)
            if all((torch.stack(out) == END).any(0)):
                break
        rows = torch.stack(out, 1).tolist()
        texts = ["".join(SYMBOLS[c - 1] for c in (row[:row.index(END)] if END in row else row)) for row in rows]
        return (texts, torch.stack(looks, 1).cpu()) if focus else texts


def distance(a, b):
    """Fewest single-character edits between two texts."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        before, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            before, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, before + (x != y))
    return row[-1]


def cer(truth, read):
    return sum(map(distance, truth, read)) / sum(map(len, truth))


def fixed_lines(part, count, seed, fonts, low=12, high=24, kinds="wwwwwwanc"):
    """The same lines every time: text, font and drawing depend only on the seed."""
    r = random.Random(seed)
    lines = [text(r, part, low, high, kinds) for _ in range(count)]
    return lines, [draw(t, fonts[i % len(fonts)], r) for i, t in enumerate(lines)]


def read_all(model, pictures, device, blur=0.0, noise=0.05, size=50):
    model.eval()
    out, g = [], torch.Generator(device).manual_seed(5)
    for i in range(0, len(pictures), size):
        x, w = batch_of(pictures[i:i + size])
        out += model.read(spoil(x.to(device), blur, noise, g), w)
    return out


def fonts_from(file):
    if file:
        return json.load(open(file))
    import matplotlib
    at = os.path.join(matplotlib.get_data_path(), "fonts", "ttf", "")
    return {"train": [at + "DejaVuSerif.ttf", at + "DejaVuSansMono.ttf"], "val": [at + "DejaVuSans.ttf"], "test": [at + "STIXGeneral.ttf"]}


READERS = {"ctc": CTCReader, "attention": AttentionReader}

if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--kind", choices=READERS, default="ctc"); a.add_argument("--seed", type=int, default=0)
    a.add_argument("--steps", type=int, default=40); a.add_argument("--size", type=int, default=64)
    a.add_argument("--workers", type=int, default=0); a.add_argument("--fonts"); a.add_argument("--out"); a.add_argument("--device")
    a = a.parse_args()
    device = a.device or ("cuda" if torch.cuda.is_available() else "cpu")
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    fonts = fonts_from(a.fonts)
    torch.manual_seed(a.seed)
    model = READERS[a.kind]().to(device)
    best = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
    rate = torch.optim.lr_scheduler.OneCycleLR(best, 1e-3, total_steps=a.steps, pct_start=0.1)
    truth, pictures = fixed_lines("val", 200, 7, fonts["val"])
    print(f"{a.kind} reader, seed {a.seed}, {sum(p.numel() for p in model.parameters()):,} weights, {device}", flush=True)
    began, losses = time.time(), []
    lines = torch.utils.data.DataLoader(Lines(a.seed, a.steps, a.size, fonts["train"]), batch_size=None, num_workers=a.workers)
    for step, (x, w, t, blur, noise) in enumerate(lines, 1):
        model.train()
        loss = model.loss(spoil(x.to(device), blur, noise), w, t)
        best.zero_grad(); loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        best.step(); rate.step(); losses.append(loss.item())
        if step % max(1, a.steps // 6) == 0:
            print(f"step {step:5}  loss {np.mean(losses[-50:]):6.3f}  validation character error rate {100 * cer(truth, read_all(model, pictures, device)):6.2f}%  {time.time() - began:4.0f} s", flush=True)
    if a.out:
        os.makedirs(a.out, exist_ok=True)
        torch.save(model.state_dict(), os.path.join(a.out, f"{a.kind}-{a.seed}.pt"))
