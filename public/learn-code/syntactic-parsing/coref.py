"""Train a mention-pair and a mention-ranking model on generated stories; compare with a simple rule.

Usage: python coref.py 0 1 2                 (the random seeds to run)
Needs bert-base-uncased already on the machine. Its weights stay fixed; only small layers are trained.
Mentions are given to the models. Finding them is a separate job that is not tried here.
"""
import copy
import json
import os
import random
import sys
import time

os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
import torch
import torch.nn.functional as F
from torch import nn
from transformers import AutoModel, AutoTokenizer, logging

from stories import ROLES, check_pronouns, grade, make_stories, read_hand_written, simple_rule

logging.set_verbosity_error()
logging.disable_progress_bar()
torch.set_num_threads(4)
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"     # both models always run on the same one
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
LAYER = 9


@torch.no_grad()
def add_vectors(stories, tokenizer, bert):
    """One 768-number vector per word: the mean of its pieces at one BERT layer."""
    for i in range(0, len(stories), 32):
        part = stories[i:i + 32]
        batch = tokenizer([s["words"] for s in part], is_split_into_words=True, return_tensors="pt", padding=True)
        hidden = bert(**batch.to(DEVICE), output_hidden_states=True).hidden_states[LAYER]
        for k, s in enumerate(part):
            owner = torch.tensor([-1 if w is None else w for w in batch.word_ids(k)], device=DEVICE)
            s["x"] = torch.stack([hidden[k, owner == w].mean(0) for w in range(len(s["words"]))])


class Scorer(nn.Module):
    """s(i, j) for every earlier mention i of mention j. Both models use exactly this network."""

    def __init__(self):
        super().__init__()
        self.shrink = nn.Linear(768, 64)
        self.gap = nn.Embedding(8, 16)
        self.score = nn.Sequential(nn.Linear(6 * 64 + 16, 96), nn.ReLU(), nn.Dropout(0.2), nn.Linear(96, 1))

    def forward(self, story):
        x = torch.tanh(self.shrink(story["x"]))
        first, last, _ = map(list, zip(*story["mentions"]))
        g = torch.cat([x[first], x[last]], -1)                       # a mention: its first and last word
        n = len(first)
        j, i = torch.tril_indices(n, n, -1, device=DEVICE)
        gap = self.gap((j - i - 1).clamp(max=7))
        s = torch.full((n, n), -1e4, device=DEVICE)
        if n > 1:
            s = s.index_put((j, i), self.score(torch.cat([g[i], g[j], g[i] * g[j], gap], -1))[:, 0])
        return s                                                     # row j, column i, only i < j is real


def same_entity(story):
    e = [m[2] for m in story["mentions"]]
    return torch.tensor([[i < j and e[i] == e[j] for i in range(len(e))] for j in range(len(e))], device=DEVICE)


def pair_loss(s, right):
    """Each pair is its own yes-or-no question."""
    j, i = torch.tril_indices(len(s), len(s), -1)
    return F.binary_cross_entropy_with_logits(s[j, i], right[j, i].float())


def ranking_loss(s, right):
    """The candidates and 'none' (score 0) share one probability. Any right antecedent counts."""
    s = torch.cat([torch.zeros(len(s), 1, device=DEVICE), s], 1)
    right = torch.cat([~right.any(1, keepdim=True), right], 1)
    return (torch.logsumexp(s, 1) - torch.logsumexp(s.masked_fill(~right, -1e9), 1)).mean()


def choose(s, rule):
    s, answer = s.tolist(), []
    for j in range(len(s)):
        fits = [i for i in range(j) if s[j][i] > 0]
        if not fits:
            answer.append(None)
        else:
            answer.append(fits[-1] if rule == "nearest" else max(fits, key=lambda i: s[j][i]))
    return answer


@torch.no_grad()
def answers(model, stories, rule):
    model.eval()
    return [choose(model(s), rule) for s in stories]


def train(loss_of, rule, seed, data, most_passes=30, patience=5):
    torch.manual_seed(seed)
    model, order = Scorer().to(DEVICE), random.Random(seed)
    optimiser = torch.optim.Adam(model.parameters(), 1e-3)
    best, waited, passes = (-1, None), 0, 0
    while passes < most_passes and waited < patience:
        model.train()
        rows = data["train"][:]
        order.shuffle(rows)
        for k in range(0, len(rows), 16):
            optimiser.zero_grad()
            part = rows[k:k + 16]
            (sum(loss_of(model(s), s["right"]) for s in part) / len(part)).backward()
            optimiser.step()
        passes += 1
        g = grade(data["dev"], answers(model, data["dev"], rule))
        good = g["first"][0] + g["later"][0]
        if good > best[0]:
            best, waited = (good, copy.deepcopy(model.state_dict())), 0
        else:
            waited += 1
    model.load_state_dict(best[1])
    return model, passes


def entities(story, chosen):
    """Follow the links: a mention joins the group of the antecedent it chose."""
    groups, where = [], {}
    for j, i in enumerate(chosen):
        if i is None:
            groups.append([])
            where[j] = groups[-1]
        else:
            where[j] = where[i]
        a, b, _ = story["mentions"][j]
        where[j].append(" ".join(story["words"][a:b + 1]))
    return groups


def report(name, data, hand, f):
    test, own = grade(data["test"], f(data["test"])), grade(hand, f(hand))
    print(f"{name:34}" + "".join(f"{a:6}/{n} {100 * a / n:5.1f}%" for a, n in test.values())
          + f"    hand-written {own['first'][0] + own['later'][0]}/{own['first'][1] + own['later'][1]}", flush=True)
    return dict(test=test, hand=own)


if __name__ == "__main__":
    data, hand = make_stories(), read_hand_written()
    print("device:", torch.cuda.get_device_name() if DEVICE == "cuda" else "CPU")
    tokenizer = AutoTokenizer.from_pretrained("bert-base-uncased")
    bert = AutoModel.from_pretrained("bert-base-uncased").eval().to(DEVICE)
    jobs = ROLES + ["secretary", "mechanic", "librarian", "carpenter", "receptionist", "guard"]
    swaps = [dict(words=f"The {job} put a melon in a drawer . {p} was tired .".split(), job=job, pronoun=p,
                  mentions=[(0, 1, "P"), (3, 4, "F"), (6, 7, "B"), (9, 9, "P")]) for job in jobs for p in ("She", "He")]
    for rows in list(data.values()) + [hand, swaps]:
        add_vectors(rows, tokenizer, bert)
        for s in rows:
            s["right"] = same_entity(s)
    print(f"{'':34}{'first mentions':>17}{'later mentions':>18}")
    results = [dict(model="simple rule", **report("simple rule", data, hand, lambda rows: [simple_rule(s) for s in rows]))]
    for seed in [int(a) for a in sys.argv[1:]] or [0]:
        for name, loss_of, rule in [("pair, nearest above 0", pair_loss, "nearest"), ("ranking with none", ranking_loss, "best")]:
            start = time.time()
            model, passes = train(loss_of, rule, seed, data)
            row = dict(model=name, seed=seed, passes=passes, **report(f"{name}, seed {seed}", data, hand, lambda rows: answers(model, rows, rule)))
            row["hand_entities"] = [entities(s, a) for s, a in zip(hand, answers(model, hand, rule))]
            wrong = [s for s, a in zip(data["test"], answers(model, data["test"], rule)) if grade([s], [a]) != grade([s], [[max([i for i in range(j) if s["right"][j, i]], default=None) for j in range(len(a))]])]
            row["wrong_stories"] = [(" ".join(s["words"]), entities(s, a)) for s, a in zip(wrong, answers(model, wrong, rule))][:6]
            if loss_of is ranking_loss:
                with torch.no_grad():
                    link = [float(model(s)[3, 0]) for s in swaps]
                kept = sum(a[3] == 0 for a in answers(model, swaps, rule))
                gaps = [link[k] - link[k + 1] for k in range(0, len(link), 2)]
                row["swap"] = dict(right_links=kept, of=len(swaps), she_minus_he={j: round(g, 2) for j, g in zip(jobs, gaps)})
                print(f"    pronoun swap: {kept}/{len(swaps)} right; 'she' scored above 'he' for {sum(g > 0 for g in gaps)} of {len(gaps)} jobs")
            row["seconds"] = round(time.time() - start)
            results.append(row)
            json.dump(results, open("coref_results.json", "w"), indent=1)
