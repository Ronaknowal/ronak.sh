"""The small calculations of the lesson, each done by hand and checked with a library.

1. three questions and three passages: cosines, shares, pushes, reciprocal ranks
2. the training objective of Sentence-BERT on one pair, and rank agreement on six pairs
3. two ways to learn from a cross-encoder's scores
4. a large batch in small pieces: which way gives the gradient of the whole batch?

Usage: python by_hand.py
"""
import os

import numpy as np
import torch
import torch.nn.functional as F
import transformers

transformers.logging.set_verbosity_error()
transformers.utils.logging.disable_progress_bar()
torch.set_num_threads(4)
TAU = 0.05
QUESTIONS = ["How do I renew my library card?", "How do I renew a borrowed book?", "When is the reading room open?"]
PASSAGES = ["Cards are extended for a year at the front desk. Bring proof of address.",
            "Loans can be extended twice, online or by phone, unless another reader is waiting.",
            "The study space on the first floor opens at nine and closes at six, Monday to Saturday."]
SIX = [  # invented pairs with our own similarity score from 0 to 5
    (5.0, "A man is slicing bread.", "A man cuts a loaf into slices."),
    (4.0, "The train was twenty minutes late.", "Our train arrived later than planned."),
    (3.0, "She is learning to play the violin.", "He gives piano lessons."),
    (2.0, "The bakery opens at seven.", "The bakery is next to the bank."),
    (1.0, "The dog sleeps on the sofa.", "The dog show was cancelled."),
    (0.0, "Two boats cross the bay.", "The committee approved the budget."),
]


@torch.no_grad()
def vectors(source, texts):
    tokenizer = transformers.AutoTokenizer.from_pretrained(source)
    model = transformers.AutoModel.from_pretrained(source).eval()
    x = tokenizer(texts, padding=True, return_tensors="pt")
    h, mask = model(**x).last_hidden_state, x["attention_mask"][..., None]
    return F.normalize((h * mask).sum(1) / mask.sum(1), dim=-1).numpy()


def ranks(values):
    return np.argsort(np.argsort(values)) + 1.0


def part_one():
    for name, source in (("plain BERT, averaged", "bert-base-uncased"), ("all-MiniLM-L6-v2", "sentence-transformers/all-MiniLM-L6-v2")):
        v = vectors(source, QUESTIONS + PASSAGES)
        s = v[:3] @ v[3:].T
        share = np.exp(s / TAU) / np.exp(s / TAU).sum(1, keepdims=True)
        print(f"\n{name}: cosine of question (row) and passage (column), then shares at temperature {TAU}")
        for i in range(3):
            rank = 1 + int((s[i] > s[i, i]).sum())
            print("  ", np.round(s[i], 3), np.round(share[i], 3), f"rank of the right passage {rank}, reciprocal {1 / rank:.2f}")
        print(f"   question 1 with question 2: {v[0] @ v[1]:.3f}")
        print(f"   loss of question 1: {-np.log(share[0, 0]):.3f}; push on each wrong passage, share / temperature: "
              f"{share[0, 1] / TAU:.2f} and {share[0, 2] / TAU:.2f}")


def part_two():
    u, v = np.array([1.0, 0.0]), np.array([0.5, 1.0])
    z = np.concatenate([u, v, np.abs(u - v)])
    w = np.array([[1, 0, 1, 0, -1, -1], [0, 1, 0, 1, 1, 0], [0, 0, 0, 0, 1, 1.0]])  # entailment, neutral, contradiction
    score = w @ z
    p = np.exp(score) / np.exp(score).sum()
    print("\nSentence-BERT on one pair: z =", z, " scores", score, " probabilities", np.round(p, 3), f" loss if entailment {-np.log(p[0]):.3f}")
    print("   torch:", round(F.cross_entropy(torch.tensor(score)[None], torch.tensor([0])).item(), 3))
    gold = np.array([s for s, _, _ in SIX])
    for name, source in (("plain BERT, averaged", "bert-base-uncased"), ("all-MiniLM-L6-v2", "sentence-transformers/all-MiniLM-L6-v2")):
        a = vectors(source, [x for _, x, _ in SIX] + [y for _, _, y in SIX])
        cos = (a[:6] * a[6:]).sum(1)
        d = ranks(gold) - ranks(cos)
        print(f"   {name}: cosines {np.round(cos, 2)}  ranks {ranks(cos).astype(int)}  Spearman {1 - 6 * (d ** 2).sum() / (6 * 35):.2f}")


def part_three():
    teacher = np.array([4.0, 1.0, -3.0])  # any scale
    student = np.array([0.62, 0.55, 0.20])
    t, s = (np.exp(x) / np.exp(x).sum() for x in (teacher, student / TAU))
    print("\nteacher shares", np.round(t, 3), " student shares", np.round(s, 3), f" KL {np.sum(t * np.log(t / s)):.3f}",
          f" torch {F.kl_div(torch.tensor(s).log(), torch.tensor(t), reduction='sum').item():.3f}")
    gaps = teacher[0] - teacher[1:], (student[0] - student[1:]) / TAU
    print("   score differences: teacher", gaps[0], " student", np.round(gaps[1], 2), f" mean squared error {np.mean((gaps[0] - gaps[1]) ** 2):.3f}")


def loss_of(q, p):
    return F.cross_entropy(q @ p.T / TAU, torch.arange(len(q)))


def part_four():
    config = transformers.BertConfig(vocab_size=500, hidden_size=64, num_hidden_layers=2, num_attention_heads=4, intermediate_size=128)
    torch.manual_seed(0)
    model = transformers.BertModel(config, add_pooling_layer=False).double()
    x = torch.randint(5, 500, (2, 16, 12))  # 16 queries and 16 passages of 12 tokens
    pieces = [slice(i, i + 4) for i in range(0, 16, 4)]
    encode = lambda ids: F.normalize(model(ids).last_hidden_state.mean(1), dim=-1)

    def grads():
        out = torch.cat([p.grad.flatten() for p in model.parameters() if p.grad is not None])
        model.zero_grad()
        return out

    def two_passes(restore):
        states, parts = [], []
        with torch.no_grad():
            for side in x:
                for piece in pieces:
                    states.append(torch.get_rng_state())
                    parts.append(encode(side[piece]))
        v = torch.cat(parts).requires_grad_()
        loss_of(v[:16], v[16:]).backward()
        after, k = torch.get_rng_state(), 0
        for s, side in enumerate(x):
            for piece in pieces:
                if restore:
                    torch.set_rng_state(states[k])
                (encode(side[piece]) * v.grad[s * 16:s * 16 + 16][piece]).sum().backward()
                k += 1
        torch.set_rng_state(after)
        return grads(), v.detach()

    model.eval()
    loss_of(encode(x[0]), encode(x[1])).backward()
    whole = grads()
    for piece in pieces:
        (loss_of(encode(x[0][piece]), encode(x[1][piece])) / 4).backward()
    small = grads()
    cached, _ = two_passes(True)
    size = whole.norm()
    print("\nbatch of 16 in pieces of 4, difference from the gradient of the whole batch, relative to its length")
    print(f"   add up the losses of the pieces: {(small - whole).norm() / size:.2f}")
    print(f"   two passes, dropout off: {(cached - whole).norm() / size:.1e}")
    model.train()
    for restore in (True, False):
        torch.manual_seed(1)
        got, v = two_passes(restore)
        torch.manual_seed(1)  # the same dropout masks, with the graph kept: the exact answer
        full = torch.cat([encode(side[piece]) for side in x for piece in pieces])
        loss_of(full[:16], full[16:]).backward()
        exact = grads()
        print(f"   two passes, dropout on, masks {'repeated' if restore else 'not repeated'}: {(got - exact).norm() / exact.norm():.1e}")


if __name__ == "__main__":
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    part_one()
    part_two()
    part_three()
    part_four()
