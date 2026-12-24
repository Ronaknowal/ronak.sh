"""Train a biaffine parser and an arc-standard parser on the same generated sentences.

Usage: python train_parsers.py 0 1 2        (the random seeds to run)
Both use the same kind of reader: word vectors, then a two-way LSTM.
"""
import copy
import json
import random
import sys
import time

import torch
import torch.nn.functional as F
from torch import nn

from arc_standard import allowed, apply, teach
from best_tree import NO, best_one_root_tree
from sentences import attachment_right, make_data, read_hand_written, shortcut_table, usual_distance_parser
from trees import attachment_scores, has_crossing, is_one_root_tree

torch.set_num_threads(4)
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"     # both parsers always run on the same one
if DEVICE == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
UNKNOWN, WIDTH = 1, 64


class Reader(nn.Module):
    """Turn each word into a vector that depends on the whole sentence. Position 0 is ROOT."""

    def __init__(self, vocabulary):
        super().__init__()
        self.vocabulary = vocabulary                         # 0 is padding, 1 unknown, 2 ROOT
        self.vectors = nn.Embedding(len(vocabulary) + 3, 48, padding_idx=0)
        self.lstm = nn.LSTM(48, WIDTH, batch_first=True, bidirectional=True)
        self.drop = nn.Dropout(0.3)

    def forward(self, sentences):
        rows = [torch.tensor([2] + [self.vocabulary.get(w, UNKNOWN) for w in s["words"]]) for s in sentences]
        lengths = torch.tensor([len(r) for r in rows])
        ids = nn.utils.rnn.pad_sequence(rows, batch_first=True).to(DEVICE)
        if self.training:                                    # hide some words, so UNKNOWN is learned
            ids = torch.where((torch.rand(ids.shape, device=DEVICE) < 0.05) & (ids > 2), UNKNOWN, ids)
        packed = nn.utils.rnn.pack_padded_sequence(self.drop(self.vectors(ids)), lengths, batch_first=True, enforce_sorted=False)
        out, _ = nn.utils.rnn.pad_packed_sequence(self.lstm(packed)[0], batch_first=True)
        return self.drop(out), lengths


class BiaffineParser(nn.Module):
    def __init__(self, vocabulary, relations):
        super().__init__()
        self.reader, self.relations = Reader(vocabulary), relations
        self.as_head = nn.Sequential(nn.Linear(2 * WIDTH, WIDTH), nn.ReLU())
        self.as_dependent = nn.Sequential(nn.Linear(2 * WIDTH, WIDTH), nn.ReLU())
        self.U = nn.Parameter(nn.init.xavier_uniform_(torch.empty(WIDTH, WIDTH)))
        self.u = nn.Parameter(torch.zeros(WIDTH))
        self.relation = nn.Sequential(nn.Linear(4 * WIDTH, WIDTH), nn.ReLU(), nn.Linear(WIDTH, len(relations)))

    def scores(self, sentences):
        x, lengths = self.reader(sentences)
        h, d = self.as_head(x), self.as_dependent(x)
        s = torch.einsum("bhi,ij,bdj->bhd", h, self.U, d) + (h @ self.u)[:, :, None]   # rows heads, columns dependents
        size = x.shape[1]
        absent = (torch.arange(size)[None] >= lengths[:, None]).to(DEVICE)
        s = s.masked_fill(absent[:, :, None], NO).masked_fill(torch.eye(size, dtype=torch.bool, device=DEVICE)[None], NO)
        return x, s

    def loss(self, sentences):
        x, s = self.scores(sentences)
        b = torch.tensor([i for i, t in enumerate(sentences) for _ in t["words"]])
        d = torch.tensor([k for t in sentences for k in range(1, len(t["words"]) + 1)])
        h = torch.tensor([k for t in sentences for k in t["heads"]])
        r = torch.tensor([self.relations.index(k) for t in sentences for k in t["relations"]])
        return F.cross_entropy(s[b, :, d], h.to(DEVICE)) + F.cross_entropy(self.relation(torch.cat([x[b, h], x[b, d]], -1)), r.to(DEVICE))

    @torch.no_grad()
    def parse(self, sentences):
        x, s = self.scores(sentences)
        s = s.cpu()
        heads, relations, self.greedy = [], [], []
        for i, t in enumerate(sentences):
            n = len(t["words"])
            table = s[i, :n + 1, :n + 1]
            self.greedy.append(table[:, 1:].argmax(0).tolist())           # best head for each word alone
            h = best_one_root_tree(table.double().tolist())[1:]
            heads.append(h)
            best = self.relation(torch.cat([x[i, h], x[i, 1:n + 1]], -1)).argmax(-1)
            relations.append([self.relations[k] for k in best.tolist()])
        return heads, relations


class TransitionParser(nn.Module):
    """Chooses each action from three words: the top two of the stack and the first of the buffer."""

    def __init__(self, vocabulary, relations):
        super().__init__()
        self.reader, self.relations = Reader(vocabulary), relations
        self.actions = [("Shift", None)] + [(a, r) for a in ("Left-Arc", "Right-Arc") for r in relations]
        self.empty = nn.Parameter(torch.zeros(2 * WIDTH))
        self.choose = nn.Sequential(nn.Linear(6 * WIDTH, 2 * WIDTH), nn.ReLU(), nn.Linear(2 * WIDTH, len(self.actions)))

    @staticmethod
    def look(stack, buffer):
        return [stack[-1], stack[-2] if len(stack) > 1 else -1, buffer[0] if buffer else -1]

    def score_actions(self, x, rows, looks):
        looks, rows = torch.tensor(looks, device=DEVICE), torch.tensor(rows, device=DEVICE)
        v = x[rows[:, None], looks.clamp(min=0)]
        return self.choose(torch.where((looks < 0)[..., None], self.empty, v).flatten(1))

    def lessons(self, t):
        """The (three words, right action) pairs for one training sentence, or [] if arcs cross."""
        if "lessons" not in t:
            t["lessons"] = []
            actions, built = teach(t["heads"])
            if built is not None:
                stack, buffer, heads = [0], list(range(1, len(t["words"]) + 1)), [None] * len(t["words"])
                for a in actions:
                    look = self.look(stack, buffer)
                    arc = apply(a, stack, buffer, heads)
                    t["lessons"].append((look, self.actions.index((a, t["relations"][arc[1] - 1] if arc else None))))
        return t["lessons"]

    def loss(self, sentences):
        x, _ = self.reader(sentences)
        rows, looks, right = zip(*[(i, l, a) for i, t in enumerate(sentences) for l, a in self.lessons(t)])
        return F.cross_entropy(self.score_actions(x, rows, looks), torch.tensor(right, device=DEVICE))

    @torch.no_grad()
    def parse(self, sentences):
        x, _ = self.reader(sentences)
        states = [([0], list(range(1, len(t["words"]) + 1)), [None] * len(t["words"]), [None] * len(t["words"])) for t in sentences]
        while True:
            open_ = [i for i, (stack, buffer, _, _) in enumerate(states) if buffer or len(stack) > 1]
            if not open_:
                return [s[2] for s in states], [s[3] for s in states]
            scores = self.score_actions(x, open_, [self.look(*states[i][:2]) for i in open_]).cpu()
            for i, row in zip(open_, scores):
                stack, buffer, heads, relations = states[i]
                legal = allowed(stack, buffer)
                row = row.masked_fill(torch.tensor([a not in legal for a, _ in self.actions]), NO)
                action, relation = self.actions[int(row.argmax())]
                arc = apply(action, stack, buffer, heads)
                if arc:
                    relations[arc[1] - 1] = relation


def gold(rows):
    return [(s["heads"], s["relations"]) for s in rows]


def train(kind, seed, data, vocabulary, relations, most_passes=60, patience=8):
    torch.manual_seed(seed)
    model, order = kind(vocabulary, relations).to(DEVICE), random.Random(seed)
    optimiser = torch.optim.Adam(model.parameters(), 2e-3)
    best, waited, passes = (-1, None), 0, 0
    while passes < most_passes and waited < patience:        # stop when the development score stops rising
        model.train()
        rows = data["train"][:]
        order.shuffle(rows)
        for i in range(0, len(rows), 16):
            optimiser.zero_grad()
            model.loss(rows[i:i + 16]).backward()
            nn.utils.clip_grad_norm_(model.parameters(), 5.0)
            optimiser.step()
        passes += 1
        model.eval()
        las = attachment_scores(gold(data["dev"]), list(zip(*model.parse(data["dev"]))))[1]
        if las > best[0]:
            best, waited = (las, copy.deepcopy(model.state_dict())), 0
        else:
            waited += 1
    model.load_state_dict(best[1])
    return model, passes


if __name__ == "__main__":
    data, hand = make_data(), read_hand_written()
    print("device:", torch.cuda.get_device_name() if DEVICE == "cuda" else "CPU")
    vocabulary = {w: i + 3 for i, w in enumerate(sorted({w for s in data["train"] for w in s["words"]}))}
    relations = sorted({r for s in data["train"] for r in s["relations"]})
    print("Attachment of the last noun, guessed from one clue (test, unseen pairs)")
    for name, cells in shortcut_table(data["train"], [data["test"], data["unseen"]]).items():
        print(f"  {name:32}" + "".join(f"{100 * a / n:6.1f}%" for a, n in cells))
    distance = usual_distance_parser(data["train"])
    for name in ("test", "unseen"):
        pred = [distance(s) for s in data[name]]
        a, n = attachment_right(data[name], pred)
        print(f"usual-distance baseline, {name}: UAS {attachment_scores(gold(data[name]), [(p, s['relations']) for p, s in zip(pred, data[name])])[0]:.1f}, attachment {a}/{n}")
    results = []
    for seed in [int(a) for a in sys.argv[1:]] or [0]:
        for kind in (BiaffineParser, TransitionParser):
            start = time.time()
            model, passes = train(kind, seed, data, vocabulary, relations)
            row = dict(parser=kind.__name__, seed=seed, passes=passes)
            for name, rows in [("test", data["test"]), ("unseen", data["unseen"]), ("hand", hand)]:
                heads, labels = model.parse(rows)
                uas, las = attachment_scores(gold(rows), list(zip(heads, labels)))
                row[name] = dict(uas=round(uas, 1), las=round(las, 1), attachment=attachment_right(rows, heads))
                row[name]["wrong_arrows"] = sum(a != b for s, h in zip(rows, heads) for a, b in zip(s["heads"], h))
                if kind is BiaffineParser:
                    row[name]["best_heads_not_a_tree"] = sum(not is_one_root_tree(g) for g in model.greedy)
                if name == "test":
                    crossed = [i for i, s in enumerate(rows) if has_crossing(s["heads"])]
                    row[name]["crossing_sentences_right"] = (sum(heads[i] == rows[i]["heads"] for i in crossed), len(crossed))
                if name == "hand":
                    row["hand_heads"] = heads
            row["seconds"] = round(time.time() - start)
            results.append(row)
            print(f"\n{kind.__name__}, seed {seed}, {passes} passes, {row['seconds']} s")
            for name in ("test", "unseen", "hand"):
                print(f"  {name:7}", {k: v for k, v in row[name].items()}, flush=True)
            json.dump(results, open("parser_results.json", "w"), indent=1)
