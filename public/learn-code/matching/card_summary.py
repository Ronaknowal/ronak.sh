"""Does it help to read each example in the light of the others? A small network, two ways.

    python card_summary.py built 1 card 2500 .012        the built world: seed, arm, steps, rate
    python card_summary.py 910 5 alone 800 .004          drawn signs: world, shots, arm, steps, rate

Arms: `card` stretches and shifts the numbers of examples and query by a summary of the whole
card, the mean of phi over its examples, which does not depend on their order. `alone` has the
same parts, but each example and each query is summarised by itself. Both then vote with
minus the squared distance; the dial tau is learned. The numbers that go in are fixed: this is
not the full-context embedding of Vinyals and colleagues, whose encoder is trained along with it.

The built world was made so that the card must help: 16 numbers, of which only two separate the
classes, and which two changes from card to card. One example for each of 5 classes.
"""
import json
import sys
import time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

torch.set_num_threads(1)
N, NUMBERS, CENTRES = 5, 16, 4.0


def built_cards(rng, cards, asked):
    use = np.argsort(rng.random((cards, NUMBERS)), 1)[:, :2]
    counts = np.zeros((cards, NUMBERS))
    counts[np.arange(cards)[:, None], use] = 1
    centre = rng.normal(0, CENTRES, (cards, N, NUMBERS)) * counts[:, None]
    noisy = centre + rng.normal(size=centre.shape), np.repeat(centre, asked, 1) + rng.normal(size=(cards, N * asked, NUMBERS))
    return tuple(torch.tensor(a, dtype=torch.float32) for a in (*noisy, counts))


def sign_cards(rng, x, signs, cards, K, asked):
    chosen = signs[np.argsort(rng.random((cards, len(signs))), 1)[:, :N]]
    hands = np.argsort(rng.random((cards, N, 20)), 2)[:, :, :K + asked]
    rows = torch.tensor(chosen[..., None] * 20 + hands)
    return x[rows[:, :, :K].reshape(cards, -1)], x[rows[:, :, K:].reshape(cards, -1)], None


def class_votes(examples, query, sharp, K):
    """log of the summed shares of each class, [cards, questions, N]; sharp = 1 / tau"""
    share = (-torch.cdist(query, examples) ** 2 * sharp).log_softmax(-1)
    return share.reshape(*share.shape[:2], N, K).logsumexp(-1)


class Reader(nn.Module):
    def __init__(self, d, arm):
        super().__init__()
        self.arm = arm
        self.phi = nn.Sequential(nn.Linear(d, 64), nn.ReLU(), nn.Linear(64, 64))
        self.stretch = nn.Sequential(nn.ReLU(), nn.Linear(64, 2 * d))
        self.rest = nn.Sequential(nn.Linear(d, 120), nn.ReLU(), nn.Linear(120, d))
        for last in (self.stretch[1], self.rest[2]):              # start as "change nothing"
            nn.init.zeros_(last.weight)
            nn.init.zeros_(last.bias)

    def forward(self, examples, query, other=None):
        """other: take the summary from these examples instead (the wrong card)."""
        def treat(x, summary):
            longer, shift = self.stretch(summary).chunk(2, -1)
            x = x * longer.exp() + shift
            return x + self.rest(x)
        if self.arm == "alone":
            return treat(examples, self.phi(examples)), treat(query, self.phi(query))
        summary = self.phi(examples if other is None else other).mean(1, keepdim=True)
        return treat(examples, summary), treat(query, summary)


def run(where, K, arm, steps, rate, test):
    began = time.time()
    built = where == "built"
    seed = K if built else int(where)
    K, asked = (1 if built else K), 5
    if built:
        d, batch, make = NUMBERS, 64, lambda rng, cards, asked, test: built_cards(rng, cards, asked)
    else:
        from signs import PAST, TEST, VALIDATION, tables
        x = torch.tensor(tables(seed)["linear map"] * 40 ** .5, dtype=torch.float32)       # numbers near 1
        d, batch = 40, 16
        make = lambda rng, cards, asked, test_: sign_cards(rng, x, (TEST if test else VALIDATION) if test_ else np.arange(PAST), cards, K, asked)
    exam = make(np.random.default_rng([seed, 9, test]), 3000 if built else 2000, asked, True)
    truth = torch.arange(N).repeat_interleave(asked)
    right = lambda votes: float((votes.argmax(-1) == truth).double().mean())
    out = dict(where=where, seed=seed, K=K, arm=arm, steps=steps, rate=rate, test=test)
    if arm == "fixed":
        e, q, counts = exam
        if built:
            varies = e.var(1).sqrt()[:, None]
            out |= {"plain vote": right(class_votes(e, q, 1., 1)), "weighted by the card's spread": right(class_votes(e * varies, q * varies, 1., 1)),
                    "told which two count": right(class_votes(e * counts[:, None], q * counts[:, None], 1., 1))}
        else:                                                    # squared distance of rows of length sqrt(40)
            from vote import cosine_kernel, corrected
            settings, votes, fits = json.load(open("settings.json"))["linear map"], [], []
            from exams import PENALTIES, TAUS
            tau, (i, j) = TAUS[settings["mean"][0]], settings["corrected"]
            labels = np.repeat(np.arange(N), K)
            for a, b in zip(e.double().numpy() / 40 ** .5, q.double().numpy() / 40 ** .5):
                fits.append(corrected(cosine_kernel(b @ a.T, TAUS[i]), cosine_kernel(a @ a.T, TAUS[i]), labels, N, [PENALTIES[j]])[0].argmax(1) == truth.numpy())
            out |= {"plain vote": right(class_votes(e, q, 1 / (80 * tau), K)), "corrected vote": float(np.mean(fits))}
        return out
    torch.manual_seed(seed)
    net, sharp = Reader(d, arm), nn.Parameter(torch.tensor(.3 if built else .1).log())
    adam, rng, losses = torch.optim.Adam([*net.parameters(), sharp], rate), np.random.default_rng([seed, 5]), []
    for step in range(steps):
        for group in adam.param_groups:
            group["lr"] = rate * min((step + 1) / (steps / 10), .5 * (1 + np.cos(np.pi * step / steps)))
        e, q, _ = make(rng, batch, 3, False)
        votes = class_votes(*net(e, q), sharp.exp(), K).reshape(-1, N)
        loss = F.nll_loss(votes, torch.arange(N).repeat_interleave(3).repeat(batch))
        adam.zero_grad()
        loss.backward()
        adam.step()
        losses.append(loss.item())
    e, q, _ = exam
    with torch.no_grad():
        out |= {"loss": float(np.mean(losses[-100:])), "right": right(class_votes(*net(e, q), sharp.exp(), K)), "weights": sum(p.numel() for p in net.parameters()) + 1}
        if arm == "card":
            out["right with the summary of another card"] = right(class_votes(*net(e, q, e.roll(1, 0)), sharp.exp(), K))
    return out | {"seconds": round(time.time() - began)}


if __name__ == "__main__":
    where, K, arm, steps, rate = sys.argv[1], int(sys.argv[2]), sys.argv[3], int(sys.argv[4]), float(sys.argv[5])
    test = "test" in sys.argv[6:]
    result = run(where, K, arm, steps, rate, test)
    print(json.dumps(result), flush=True)
    with open(f"runs/card-{'test' if test else 'tune'}.jsonl", "a") as file:
        file.write(json.dumps(result) + "\n")
