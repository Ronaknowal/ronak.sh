"""Shared pieces of the small language-model experiment.

Byte tokenizer, corpus streams, the decoder, batch sampling, the learning-rate
schedule, strided held-out scoring and training checkpoints. The other programs in
this folder import this file; it does nothing when run on its own.
"""
import hashlib
import json
import math
from dataclasses import dataclass, asdict
from pathlib import Path

import torch
from torch import nn
import torch.nn.functional as F

HERE = Path(__file__).resolve().parent
EOS = 256      # the one ID after the 256 byte values; it separates paragraphs
VOCAB = 257


# ---------------------------------------------------------------- tokenizer and corpus
def encode(text):
    """UTF-8 bytes are the tokens: no vocabulary file, no unknown token."""
    return list(text.encode("utf-8"))


def decode(ids):
    return bytes(i for i in ids if i != EOS).decode("utf-8", errors="replace")


def read_split(name):
    path = HERE / "corpus" / f"{name}.jsonl"
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]


def stream(records):
    """EOS, paragraph, EOS, paragraph, ..., EOS as one long row of IDs.

    One-stream policy: a training window may cross a paragraph boundary and read
    the previous paragraph. The leading EOS is context only, never a target.
    """
    ids = [EOS]
    for record in records:
        ids += encode(record["text"]) + [EOS]
    return torch.tensor(ids, dtype=torch.long)


def text_bytes(records):
    return sum(len(encode(record["text"])) for record in records)


def sha256_file(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


# ---------------------------------------------------------------- configuration
@dataclass
class Config:
    context: int = 128      # T: inputs per window
    width: int = 128        # d: residual width
    heads: int = 4
    layers: int = 2
    dropout: float = 0.1
    batch: int = 16         # B: windows per update
    steps: int = 1500       # optimizer updates
    peak_lr: float = 2e-3
    min_lr: float = 2e-4
    warmup: int = 100
    weight_decay: float = 0.1
    eval_every: int = 100
    seed: int = 1234


def lr_at(step, cfg):
    """Linear warm-up, then cosine decay to min_lr. `step` counts completed updates."""
    if step < cfg.warmup:
        return cfg.peak_lr * (step + 1) / cfg.warmup
    progress = min(1.0, (step - cfg.warmup) / max(1, cfg.steps - cfg.warmup))
    return cfg.min_lr + 0.5 * (cfg.peak_lr - cfg.min_lr) * (1 + math.cos(math.pi * progress))


# ---------------------------------------------------------------- the decoder
class CausalSelfAttention(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.heads, self.dropout = cfg.heads, cfg.dropout
        self.qkv = nn.Linear(cfg.width, 3 * cfg.width, bias=False)
        self.out = nn.Linear(cfg.width, cfg.width, bias=False)

    def forward(self, x):                                   # x: (B, T, d)
        B, T, d = x.shape
        q, k, v = (part.view(B, T, self.heads, d // self.heads).transpose(1, 2)
                   for part in self.qkv(x).chunk(3, dim=-1))  # each (B, h, T, d/h)
        y = F.scaled_dot_product_attention(q, k, v, is_causal=True,
                                           dropout_p=self.dropout if self.training else 0.0)
        return self.out(y.transpose(1, 2).reshape(B, T, d))


class Block(nn.Module):
    """Pre-norm block: x + attention(LN(x)), then x + MLP(LN(x))."""

    def __init__(self, cfg):
        super().__init__()
        self.ln1, self.ln2 = nn.LayerNorm(cfg.width), nn.LayerNorm(cfg.width)
        self.attention = CausalSelfAttention(cfg)
        self.mlp = nn.Sequential(nn.Linear(cfg.width, 4 * cfg.width), nn.GELU(),
                                 nn.Linear(4 * cfg.width, cfg.width), nn.Dropout(cfg.dropout))

    def forward(self, x):
        x = x + self.attention(self.ln1(x))
        return x + self.mlp(self.ln2(x))


class ByteLM(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.token = nn.Embedding(VOCAB, cfg.width)
        self.position = nn.Embedding(cfg.context, cfg.width)
        self.drop = nn.Dropout(cfg.dropout)
        self.blocks = nn.Sequential(*[Block(cfg) for _ in range(cfg.layers)])
        self.norm = nn.LayerNorm(cfg.width)
        self.head = nn.Linear(cfg.width, VOCAB, bias=False)
        self.head.weight = self.token.weight                 # tied input and output embeddings
        for module in self.modules():                         # small weights: initial logits near 0
            if isinstance(module, (nn.Linear, nn.Embedding)):
                nn.init.normal_(module.weight, std=0.02)
            if isinstance(module, nn.Linear) and module.bias is not None:
                nn.init.zeros_(module.bias)

    def forward(self, ids):                                   # ids: (B, T) -> logits (B, T, V)
        positions = torch.arange(ids.shape[1], device=ids.device)
        hidden = self.drop(self.token(ids) + self.position(positions))
        return self.head(self.norm(self.blocks(hidden)))


def make_optimizer(model, cfg):
    """AdamW; matrices get weight decay, biases, norms and embeddings do not."""
    decay = [p for n, p in model.named_parameters() if p.dim() == 2 and "token" not in n and "position" not in n]
    keep = [p for n, p in model.named_parameters() if not (p.dim() == 2 and "token" not in n and "position" not in n)]
    return torch.optim.AdamW([{"params": decay, "weight_decay": cfg.weight_decay},
                              {"params": keep, "weight_decay": 0.0}], lr=cfg.peak_lr, betas=(0.9, 0.95))


def sample_batch(train_ids, cfg, generator):
    """B random windows of T+1 IDs; inputs are the first T, targets the last T."""
    starts = torch.randint(len(train_ids) - cfg.context - 1, (cfg.batch,), generator=generator)
    rows = torch.stack([train_ids[s:s + cfg.context + 1] for s in starts.tolist()])
    return rows[:, :-1], rows[:, 1:]


# ---------------------------------------------------------------- held-out scoring
@torch.no_grad()
def target_nll(model, ids, context, stride):
    """NLL in nats of every target ids[1:], each counted exactly once.

    Windows of `context` inputs start every `stride` positions; a window scores only
    the targets that no earlier window scored, so every target after the first
    window sees at least context - stride earlier IDs.
    """
    model.eval()
    nll = torch.full((len(ids) - 1,), float("nan"))
    begin = 0
    while True:
        window = ids[begin:begin + context + 1]
        logits = model(window[None, :-1])[0]
        losses = F.cross_entropy(logits, window[1:], reduction="none")
        first_new = 0 if begin == 0 else context - stride
        nll[begin + first_new:begin + len(losses)] = losses[first_new:]
        if begin + context + 1 >= len(ids):
            break
        begin += stride
    assert not torch.isnan(nll).any()
    return nll


def bits_per_byte(total_nats, n_bytes):
    """Total information over the text, divided by its UTF-8 bytes.

    EOS targets are included in the total: predicting where a paragraph ends is part
    of predicting the text.
    """
    return total_nats / math.log(2) / n_bytes


# ---------------------------------------------------------------- checkpoints
def save_checkpoint(path, model, optimizer, step, data_rng, cfg, extra=None):
    """Everything the next update reads: weights, optimizer moments, the step that
    sets the learning rate, and both random streams (batches and dropout)."""
    torch.save({"model": model.state_dict(), "optimizer": optimizer.state_dict(), "step": step,
                "data_rng": data_rng.get_state(), "torch_rng": torch.get_rng_state(),
                "config": asdict(cfg), **(extra or {})}, path)


def load_checkpoint(path):
    return torch.load(path, weights_only=True)

