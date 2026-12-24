"""News topics without training: how much does the wording of the labels matter?

Two ways to use a pretrained model as it is:
  closeness   embed the text and a description of each class; the closest description wins
  blank       append "This news is about [MASK]." and compare four words for the blank
Five wordings each. 100 labelled tune rows pick one; 3,000 other rows show what each would have given.
"""
import numpy as np
import torch
from transformers import AutoModel, AutoModelForMaskedLM, AutoTokenizer

from news import CLASSES, interval, load, repair, save

device = "cuda" if torch.cuda.is_available() else "cpu"
torch.set_num_threads(4)
if device == "cuda":
    torch.cuda.set_per_process_memory_fraction(0.6)
print("device:", torch.cuda.get_device_name(0) if device == "cuda" else "processor")
text, label, group, side = load()
check = np.random.default_rng(3).choice(side["tune"], 100, replace=False)
compare = np.random.default_rng(2).choice(side["compare"], 3000, replace=False)
rows = np.concatenate([check, compare])
texts = [repair(text[r]) for r in rows]

DESCRIPTIONS = {
    "class names": ["World", "Sports", "Business", "Sci/Tech"],
    "plain words": ["world news", "sports news", "business news", "science and technology news"],
    "a sentence": ["This text is about world politics.", "This text is about sports.", "This text is about business.", "This text is about science or technology."],
    "examples": ["war, elections, governments, diplomacy", "football, matches, players, championships", "companies, markets, profits, oil prices", "software, computers, space, internet"],
    "one odd word": ["international", "games", "money", "discovery"],
}
WORDS = {
    "class names": ["world", "sports", "business", "technology"],
    "topic words": ["politics", "sports", "business", "science"],
    "narrow words": ["war", "football", "money", "computers"],
    "other words": ["government", "games", "companies", "software"],
    "odd words": ["international", "winning", "economics", "discovery"],
}


def pieces(tokenizer, batch, longest):
    return tokenizer(batch, padding=True, truncation=True, max_length=longest, return_tensors="pt").to(device)


@torch.no_grad()
def closeness():
    name = "sentence-transformers/all-MiniLM-L6-v2"
    tokenizer, model = AutoTokenizer.from_pretrained(name), AutoModel.from_pretrained(name).eval().to(device)

    def embed(lines):
        out = []
        for i in range(0, len(lines), 128):
            x = pieces(tokenizer, lines[i:i + 128], 128)
            mask = x["attention_mask"][..., None]
            out.append(torch.nn.functional.normalize((model(**x).last_hidden_state * mask).sum(1) / mask.sum(1), dim=-1).cpu())
        return torch.cat(out)
    v = embed(texts)
    return {k: (v @ embed(d).T).argmax(1).numpy() for k, d in DESCRIPTIONS.items()}


@torch.no_grad()
def blank():
    name = "bert-base-uncased"
    tokenizer, model = AutoTokenizer.from_pretrained(name), AutoModelForMaskedLM.from_pretrained(name).eval().to(device)
    ids = {k: tokenizer.convert_tokens_to_ids(w) for k, w in WORDS.items()}
    assert all(tokenizer.unk_token_id not in i for i in ids.values())
    short = [tokenizer.decode(tokenizer(t, truncation=True, max_length=96, add_special_tokens=False)["input_ids"]) for t in texts]
    scores = []
    for i in range(0, len(short), 64):
        x = pieces(tokenizer, [t + " This news is about [MASK]." for t in short[i:i + 64]], 128)
        at = (x["input_ids"] == tokenizer.mask_token_id).int().argmax(1)
        scores.append(model(**x).logits[torch.arange(len(at)), at].log_softmax(-1).cpu())
    scores = torch.cat(scores)
    return {k: scores[:, i].argmax(1).numpy() for k, i in ids.items()}


y, out = label[rows], {}
for way, guesses in (("closeness", closeness()), ("blank", blank())):
    right = {k: g == y for k, g in guesses.items()}
    chosen = max(right, key=lambda k: right[k][:100].mean())
    best, worst = (f(right, key=lambda k: right[k][100:].mean()) for f in (max, min))
    print(f"\n{way:22s}100 checked   3,000 others   answers: " + "  ".join(f"{c:>8s}" for c in CLASSES))
    for k, r in right.items():
        shares = np.bincount(guesses[k][100:], minlength=4) / 3000
        print(f"  {k:20s}{100 * r[:100].mean():10.0f}%{100 * r[100:].mean():14.1f}%            " + "  ".join(f"{100 * s:7.0f}%" for s in shares) + ("  <- chosen" if k == chosen else ""))
    gain = interval(right[best][100:].astype(float) - right[worst][100:], group[compare], draws_axis=False)
    print("  best wording minus worst: {:.1f} [{:.1f}, {:.1f}] points".format(*gain))
    out[way] = dict(check={k: float(r[:100].mean()) for k, r in right.items()}, compare={k: float(r[100:].mean()) for k, r in right.items()},
                    chosen=chosen, gain=gain)
save("label_wording", **{k: v for k, v in out.items()})
