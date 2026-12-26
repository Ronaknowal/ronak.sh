"""Train several small encoders side by side, by cards or by names. Needs PyTorch.

Every encoder of a `Bank` has its own world, its own start, its own learning rate, weight decay and
label smoothing. They share one pass through the card (grouped convolutions), which saves time and
changes nothing: test_episodic.py compares an encoder trained alone with the same one in a bank.
"""
import math

import numpy as np
import torch
import torch.nn.functional as F

from deal import card_batches, name_batches

CHANNELS = 32
NUMBERS = 4 * CHANNELS


class Bank:
    """Three rounds of 3 x 3 convolution, batch norm, ReLU, 2 x 2 maximum: 20 x 20 pixels -> 128 numbers."""

    def __init__(self, seeds, classes, device):
        self.size, self.device = len(seeds), device
        rngs = [torch.Generator().manual_seed(int(s)) for s in seeds]
        values, incoming = {}, 1
        for layer in range(3):
            bound = 1 / math.sqrt(9 * incoming)                          # PyTorch's usual start
            values[f"conv{layer}"] = torch.stack([(2 * torch.rand(CHANNELS, incoming, 3, 3, generator=g) - 1) * bound for g in rngs])
            values[f"scale{layer}"] = torch.ones(self.size, CHANNELS)
            values[f"shift{layer}"] = torch.zeros(self.size, CHANNELS)
            incoming = CHANNELS
        # Only for a classifier: one column of 128 numbers and one bias per past sign.
        values["columns"] = torch.stack([(2 * torch.rand(classes, NUMBERS, generator=g) - 1) / math.sqrt(NUMBERS) for g in rngs])
        values["bias"] = torch.zeros(self.size, classes)
        values["sharp"] = torch.full((self.size,), math.log(10.0))       # cosine form: log of 1 / temperature
        self.values = {k: v.to(device).requires_grad_() for k, v in values.items()}
        self.mean = [torch.zeros(self.size * CHANNELS, device=device) for _ in range(3)]
        self.variance = [torch.ones(self.size * CHANNELS, device=device) for _ in range(3)]

    def __call__(self, pictures, training):
        """[B, encoders, 20, 20] -> [encoders, B, 128]"""
        x = pictures
        for layer in range(3):
            weight = self.values[f"conv{layer}"]
            x = F.conv2d(x, weight.flatten(0, 1), padding=1, groups=self.size)
            x = F.batch_norm(x, self.mean[layer], self.variance[layer], self.values[f"scale{layer}"].flatten(),
                             self.values[f"shift{layer}"].flatten(), training=training, momentum=0.1)
            x = F.max_pool2d(F.relu(x), 2)
        return x.reshape(len(x), self.size, NUMBERS).transpose(0, 1)

    def weights(self, i):
        """Everything needed to use encoder i again, as NumPy arrays."""
        out = {k: v[i].detach().cpu().numpy() for k, v in self.values.items()}
        for layer in range(3):
            part = slice(i * CHANNELS, (i + 1) * CHANNELS)
            out[f"mean{layer}"], out[f"variance{layer}"] = self.mean[layer][part].cpu().numpy(), self.variance[layer][part].cpu().numpy()
        return out


def smoothed(scores, answer, smoothing):
    """Cross-entropy per picture; `smoothing` [encoders, 1] moves that share of the target to all classes evenly."""
    log_p = F.log_softmax(scores, -1)
    right = log_p.gather(-1, answer[..., None])[..., 0]
    return -((1 - smoothing) * right + smoothing * log_p.mean(-1))


def names_loss(bank, out, signs, plan, smoothing):
    """Classifier: every past sign has a stored column. With plan["only_card"], only the card's signs compete."""
    columns, cosine = bank.values["columns"], plan["form"] == "cosine"
    if cosine:
        scores = F.normalize(out, dim=-1) @ F.normalize(columns, dim=-1).transpose(1, 2) * bank.values["sharp"].exp()[:, None, None]
    else:
        scores = out @ columns.transpose(1, 2) + bank.values["bias"][:, None]
    if not plan.get("only_card"):
        return smoothed(scores, signs, smoothing).mean(1)
    cards, ways, each = plan["cards"], plan["ways"], plan["shots"] + plan["queries"]
    on_card = signs.view(-1, cards, ways, each)[:, :, None, :, 0].expand(-1, -1, ways * each, -1).reshape(*signs.shape, ways)
    answer = torch.arange(ways, device=out.device).repeat_interleave(each).repeat(cards).expand_as(signs)
    return smoothed(scores.gather(2, on_card), answer, smoothing).mean(1)


def cards_loss(bank, out, plan, smoothing):
    """Episodes: a sign is represented by the mean of its examples; only the card's signs compete."""
    cards, ways, shots, queries = (plan[k] for k in ("cards", "ways", "shots", "queries"))
    cosine = plan["form"] == "cosine"
    if cosine:
        out = F.normalize(out, dim=-1)
    piles = out.reshape(bank.size * cards, ways, shots + queries, NUMBERS)
    means = piles[:, :, :plan.get("used", shots)].mean(2)
    asked = piles[:, :, shots:].reshape(bank.size * cards, ways * queries, NUMBERS)
    if cosine:
        scores = asked @ F.normalize(means, dim=-1).transpose(1, 2) * bank.values["sharp"].exp().repeat_interleave(cards)[:, None, None]
    else:                                       # minus the squared distance; |asked|^2 is the same for all signs
        scores = 2 * asked @ means.transpose(1, 2) - means.square().sum(-1)[:, None]
    answer = torch.arange(ways, device=out.device).repeat_interleave(queries).expand(len(piles), -1)
    return smoothed(scores, answer, smoothing.repeat_interleave(cards, 0)).view(bank.size, -1).mean(1)


def pairs_loss(bank, out, signs, plan, smoothing):
    """No roles: every drawing is asked, all others are examples (neighbourhood components analysis)."""
    if plan["form"] == "cosine":
        out = F.normalize(out, dim=-1)
        scores = out @ out.transpose(1, 2) * bank.values["sharp"].exp()[:, None, None]
    else:
        length = out.square().sum(-1)
        scores = 2 * out @ out.transpose(1, 2) - length[:, None] - length[:, :, None]
    itself = torch.eye(out.shape[1], dtype=torch.bool, device=out.device)
    scores = scores.masked_fill(itself, -1e9)
    same = signs[:, :, None] == signs[:, None]
    right = scores.masked_fill(~same, -1e9).logsumexp(2) - scores.logsumexp(2)
    assert not smoothing.any()
    return -right.mean(1)


def train(images, past, plan, seeds, steps, rate, decay=0.0, smoothing=0.0, device="cpu", groups=None, watch=None):
    """images [encoders, signs, writers, 20, 20] uint8; returns the bank and the mean loss of the last 50 steps.

    plan: kind "names", "cards" or "pairs"; form "plain" or "cosine"; the deal; writers; shifted (pixels).
    Adam; the rate climbs over a tenth of the steps and then falls to 0 along a cosine.
    """
    size, writers = len(seeds), plan.get("writers", 20)
    bank = Bank(seeds, len(past), device)
    per = lambda v: torch.as_tensor(np.broadcast_to(np.asarray(v, np.float32), size).copy(), device=device)
    rate, decay, smoothing = per(rate), per(decay), per(smoothing)[:, None]
    dealt = []
    for i, seed in enumerate(seeds):
        rng = np.random.default_rng([9, int(seed)])
        if plan["kind"] == "names" and not plan.get("only_card"):
            dealt.append(name_batches(rng, steps, len(past), writers))
        else:
            dealt.append(card_batches(rng, plan, steps, len(past), writers, None if groups is None else groups[i]))
    signs = torch.as_tensor(np.stack([d[0] for d in dealt]), device=device)
    who = torch.as_tensor(np.stack([d[1] for d in dealt]), device=device)
    images = torch.as_tensor(images)[:, torch.as_tensor(past), :writers].to(device)
    bank_row = torch.arange(size, device=device)[:, None]
    moves = [np.random.default_rng([10, int(s)]) for s in seeds]
    first = {k: torch.zeros_like(v) for k, v in bank.values.items()}
    second = {k: torch.zeros_like(v) for k, v in bank.values.items()}
    warm, last = max(1, steps // 10), []
    for step in range(steps):
        now = signs[:, step]
        pictures = images[bank_row, now, who[:, step]].float() / 255                  # [encoders, B, 20, 20]
        reach = plan.get("shifted", 0)
        if reach:                                       # an aid: move each picture by up to `reach` pixels
            move = torch.as_tensor(np.stack([m.integers(0, 2 * reach + 1, (2, pictures.shape[1])) for m in moves]), device=device)
            wide = F.pad(pictures, (reach,) * 4)
            line = torch.arange(20, device=device)
            pictures = wide[bank_row[..., None, None], torch.arange(pictures.shape[1], device=device)[None, :, None, None],
                            (move[:, 0, :, None] + line)[..., None], (move[:, 1, :, None] + line)[:, :, None]]
        out = bank(pictures.transpose(0, 1), True)
        if plan["kind"] == "names":
            loss = names_loss(bank, out, now, plan, smoothing)
        elif plan["kind"] == "cards":
            loss = cards_loss(bank, out, plan, smoothing)
        else:
            loss = pairs_loss(bank, out, now, plan, smoothing)
        slopes = torch.autograd.grad(loss.sum(), list(bank.values.values()), allow_unused=True)
        part = (step + 1) / warm if step < warm else 0.5 + 0.5 * math.cos(math.pi * (step - warm) / (steps - warm))
        with torch.no_grad():
            for (name, value), slope in zip(bank.values.items(), slopes):
                if slope is None:
                    continue
                own = (part * rate).view(size, *[1] * (value.dim() - 1))
                first[name].mul_(0.9).add_(slope, alpha=0.1)
                second[name].mul_(0.999).addcmul_(slope, slope, value=0.001)
                if name[:4] in ("conv", "colu"):                       # weight decay, an aid
                    value.mul_(1 - own * decay.view_as(own))
                value -= own * first[name] / (1 - 0.9 ** (step + 1)) / ((second[name] / (1 - 0.999 ** (step + 1))).sqrt() + 1e-8)
        if step >= steps - 50:
            last.append(loss.detach())
    return bank, torch.stack(last).mean(0).cpu().numpy()


@torch.no_grad()
def features(bank, images):
    """images [encoders, signs, writers, 20, 20] -> [encoders, signs * writers, 128]; batch norm uses its stored averages."""
    pictures = torch.as_tensor(images).flatten(1, 2)
    parts = [bank(pictures[:, i:i + 400].to(bank.device).float().transpose(0, 1) / 255, False) for i in range(0, pictures.shape[1], 400)]
    return torch.cat(parts, 1)


def load_encoder(file):
    """An encoder saved by runs.py as a bank of one: features(load_encoder(file), images[None])[0]."""
    saved = np.load(file)
    bank = Bank([0], len(saved["bias"]), "cpu")
    for name in bank.values:
        bank.values[name] = torch.as_tensor(saved[name])[None]
    bank.mean = [torch.as_tensor(saved[f"mean{i}"]) for i in range(3)]
    bank.variance = [torch.as_tensor(saved[f"variance{i}"]) for i in range(3)]
    return bank
