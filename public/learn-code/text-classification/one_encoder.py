"""Few labels: a linear classifier on words, a linear head on a frozen BERT, or a fine-tuned BERT?

Run:  python one_encoder.py settings        tries settings on a spare draw, tune rows only
      python one_encoder.py 200 | 800       three draws of that many labelled rows, all methods
      python one_encoder.py simple          the six classifiers of baseline.py on the same draws (processor only)
      python one_encoder.py report
Add  --short  to see that the program runs on a processor. Its few rows and single pass give no usable result.
Rows   pool: labelled draws (0, 1, 2; draw 9 is the spare).  tune: 1,000 rows pick settings.  compare: 3,000 rows are reported.
"""
import json
import sys
import time

import numpy as np
import torch
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from transformers import AutoModel, AutoModelForSequenceClassification, AutoTokenizer

from baseline import FEATURES, METHODS
from news import OUT, RECIPES, interval, load, repair

NAME, LONGEST, BATCH = "bert-base-uncased", 96, 16
SHORT = "--short" in sys.argv
device = "cuda" if torch.cuda.is_available() and not SHORT else "cpu"
torch.set_num_threads(4)
if device == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
tokenizer = AutoTokenizer.from_pretrained(NAME)
STRENGTHS = (0.001, 0.01, 0.1, 1, 10, 100)


def batches(texts, size=64):
    for i in range(0, len(texts), size):
        yield tokenizer(texts[i:i + size], truncation=True, max_length=LONGEST, padding=True, return_tensors="pt").to(device)


@torch.no_grad()
def frozen_vectors(texts):
    """One vector per text from the untouched encoder: at [CLS], and the mean over all pieces."""
    encoder = AutoModel.from_pretrained(NAME).eval().to(device)
    first, mean = [], []
    for x in batches(texts):
        h, mask = encoder(**x).last_hidden_state, x["attention_mask"][..., None]
        first.append(h[:, 0].cpu())
        mean.append(((h * mask).sum(1) / mask.sum(1)).cpu())
    return {"frozen, [CLS]": torch.cat(first).numpy(), "frozen, mean": torch.cat(mean).numpy()}


def fine_tune(texts, y, epochs, rate, seed):
    """Train every weight of the encoder and a new linear head together."""
    torch.manual_seed(seed)
    model = AutoModelForSequenceClassification.from_pretrained(NAME, num_labels=4).to(device).train()
    steps = epochs * -(-len(texts) // BATCH)
    optimizer = torch.optim.AdamW(model.parameters(), lr=rate, weight_decay=0.01)
    warm = max(1, steps // 10)
    schedule = torch.optim.lr_scheduler.LambdaLR(optimizer, lambda s: min((s + 1) / warm, (steps - s) / max(1, steps - warm)))
    order = np.random.default_rng(seed)
    for _ in range(epochs):
        for rows in np.array_split(order.permutation(len(texts)), -(-len(texts) // BATCH)):
            x = tokenizer([texts[r] for r in rows], truncation=True, max_length=LONGEST, padding=True, return_tensors="pt").to(device)
            loss = model(**x, labels=torch.tensor(y[rows], device=device)).loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            schedule.step()
            optimizer.zero_grad()
    return model.eval()


@torch.no_grad()
def answers(model, texts):
    return np.concatenate([model(**x).logits.argmax(-1).cpu().numpy() for x in batches(texts)])


text, label, group, side = load()
tune = np.random.default_rng(1).choice(side["tune"], 60 if SHORT else 1000, replace=False)
compare = np.random.default_rng(2).choice(side["compare"], 60 if SHORT else 3000, replace=False)
draw = lambda d, n: np.random.default_rng(100 + d).permutation(side["pool"])[:n]
raw = lambda rows: [repair(text[r]) for r in rows]
settings_file = OUT / "one_encoder-settings.json"


def linear(x, y, strength):
    return LogisticRegression(C=strength, max_iter=2000).fit(x, y)


def settings():
    """Number of passes and learning rate, per size, on draw 9 and the tune rows."""
    chosen = {}
    for n in (200, 800):
        rows, marks = draw(9, n), {}
        for epochs in ((5, 10) if n == 200 else (3, 5)):
            for rate in (2e-5, 5e-5):
                began = time.time()
                marks[epochs, rate] = (answers(fine_tune(raw(rows), label[rows], epochs, rate, 9), raw(tune)) == label[tune]).mean()
                print(f"{n} rows, {epochs} passes, rate {rate}: {100 * marks[epochs, rate]:.1f}% of tune rows, {time.time() - began:.0f} s", flush=True)
        chosen[n] = max(marks, key=marks.get)
    settings_file.write_text(json.dumps(chosen))


def run(n):
    epochs, rate = (1, 2e-5) if SHORT else json.loads(settings_file.read_text())[str(n)]
    words = RECIPES["lower-case words"]
    out, seconds, picks = {}, {}, {}

    def keep(name, right, began):
        out.setdefault(name, []).append(right)
        seconds.setdefault(name, []).append(time.time() - began)

    def best_linear(name, fit, a, b, y, began):
        """The strength of the penalty is chosen on the tune rows."""
        models = [linear(fit, y, c) for c in STRENGTHS]
        marks = [(m.predict(a) == label[tune]).mean() for m in models]
        picks.setdefault(name, []).append((STRENGTHS[int(np.argmax(marks))], float(max(marks))))
        keep(name, models[int(np.argmax(marks))].predict(b) == label[compare], began)

    draws = [draw(d, n) for d in range(1 if SHORT else 3)]
    began = time.time()
    every = np.concatenate([tune, compare, *draws])
    vectors = frozen_vectors(raw(every))
    print(f"vectors of {len(every):,} texts from the frozen encoder: {time.time() - began:.0f} s on {device}", flush=True)
    a, b = len(tune), len(tune) + len(compare)
    for d, rows in enumerate(draws):
        y, began = label[rows], time.time()
        weigh = TfidfVectorizer(analyzer=words, sublinear_tf=True)
        x = weigh.fit_transform([text[r] for r in rows])
        best_linear("words, linear", x, weigh.transform([text[r] for r in tune]), weigh.transform([text[r] for r in compare]), y, began)
        for name, v in vectors.items():
            began, start = time.time(), b + d * n
            scale = StandardScaler().fit(v[start:start + n])
            v = scale.transform(v)
            best_linear(name, v[start:start + n], v[:a], v[a:b], y, began)
        began = time.time()
        model = fine_tune(raw(rows), y, epochs, rate, d)
        trained = time.time() - began
        keep("fine-tuned", answers(model, raw(compare)) == label[compare], began)
        print(f"draw {d}: fine-tuning took {trained:.0f} s on {device}", flush=True)
        np.savez(OUT / f"one_encoder-{n}.npz", names=list(out), right=np.array([out[k] for k in out]), seconds=np.array([seconds[k] for k in out]))
        (OUT / f"one_encoder-{n}-picks.json").write_text(json.dumps(dict(picks=picks, epochs=epochs, rate=rate, device=device)))


def simple():
    """Naive Bayes and logistic regression on words, pairs and letter runs, with the ranges of baseline.py.
    The setting is chosen per draw on the tune rows. Words seen in one text only are kept: with few texts most are."""
    words = RECIPES["lower-case words"]
    lines = lambda rows: [" ".join(words(text[r])) for r in rows]
    a, b = lines(tune), lines(compare)
    for n in (200, 800):
        names, marks, chosen, right = [], [], [], []
        for features, options in FEATURES.items():
            for method, (make, _, values) in METHODS.items():
                names.append(f"{method} on {features}")
                one = []
                for d in range(3):
                    rows = draw(d, n)
                    pattern = None if features == "letter runs" else r"\S+"
                    weigh = TfidfVectorizer(token_pattern=pattern, lowercase=False, sublinear_tf=True, **options)
                    x, x_tune = weigh.fit_transform(lines(rows)), weigh.transform(a)
                    tried = [make(v) if method == "linear" else make(alpha=v) for v in values]
                    scores = [(m.fit(x, label[rows]).predict(x_tune) == label[tune]).mean() for m in tried]
                    k = int(np.argmax(scores))
                    one.append((scores[k], values[k], tried[k].predict(weigh.transform(b)) == label[compare]))
                marks.append([o[0] for o in one])
                chosen.append([o[1] for o in one])
                right.append([o[2] for o in one])
        np.savez(OUT / f"one_encoder-simple-{n}.npz", names=names, tune=marks, chosen=chosen, right=right)
        print(f"{n} labelled rows done", flush=True)


def report():
    for n in (200, 800):
        r, info = np.load(OUT / f"one_encoder-{n}.npz"), json.loads((OUT / f"one_encoder-{n}-picks.json").read_text())
        right = dict(zip(r["names"].tolist(), r["right"].astype(float)))
        frozen = max(("frozen, [CLS]", "frozen, mean"), key=lambda k: np.mean([m for _, m in info["picks"][k]]))   # by tune rows
        print(f"{n} labelled rows ({info['epochs']} passes, rate {info['rate']}; frozen head uses the {'mean' if 'mean' in frozen else '[CLS]'} vector)")
        s = np.load(OUT / f"one_encoder-simple-{n}.npz")
        best = int(s["tune"].mean(1).argmax())                                             # by tune rows as well
        print("  classifiers of section 2          tune rows   3,000 rows   settings of the three draws")
        for i, name in enumerate(s["names"]):
            print(f"    {name:30s}{100 * s['tune'][i].mean():8.1f}%{100 * s['right'][i].mean():11.1f}%   "
                  + " ".join(f"{v:g}" for v in s["chosen"][i]) + ("   <- chosen" if i == best else ""))
        shown = {"words, linear": right["words, linear"], "best simple method": s["right"][best].astype(float),
                 "frozen encoder, linear": right[frozen], "fine-tuned encoder": right["fine-tuned"]}
        for name, v in shown.items():
            print(f"  {name:24s}{100 * v.mean():6.1f}%   draws " + " ".join(f"{100 * m:.1f}" for m in v.mean(1)))
        unseen, words = [], RECIPES["lower-case words"]
        for k in range(3):
            known = {w for row in draw(k, n) for w in words(text[row])}
            unseen.append(np.mean([w not in known for row in compare for w in words(text[row])]))
        print(f"  words of the reported texts that never occur in the labelled ones: {100 * np.mean(unseen):.0f}%")
        names = list(shown)
        for p, q in ((2, 0), (3, 0), (2, 1), (3, 1), (3, 2)):
            gain, low, high = interval(shown[names[p]] - shown[names[q]], group[compare])
            print(f"  {names[p]} minus {names[q]}: {gain:+.1f} [{low:+.1f}, {high:+.1f}]" + ("" if low > 0 or high < 0 else "  no difference"))


if __name__ == "__main__":
    command = sys.argv[1]
    {"settings": settings, "simple": simple, "report": report}.get(command, lambda: run(int(command)))()
