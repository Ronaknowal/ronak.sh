"""Turn AG News headlines into reading questions. Prints counts only.

A name in a headline that is repeated in the description becomes the answer, and a
question word takes its place in the headline. Needs a local copy of AG News
(fancyzhx/ag_news) and dslim/bert-base-NER. The corpus card limits its use to
non-commercial research, so nothing built here should be published.

Usage: python build_questions.py --work FOLDER
"""
import argparse
import collections
import glob
import html
import json
import os
import random
import re

HUB = os.path.expanduser("~/.cache/huggingface/hub")
ASK = {"PER": "who", "LOC": "where", "ORG": "which organisation", "MISC": "what"}
AGENCY = (r"AP|Reuters|AFP|SPACE\.com|Ziff Davis|washingtonpost\.com|TechWeb|PC World|MacCentral|NewsFactor|"
          r"BusinessWeek Online|USATODAY\.com|Forbes\.com|InfoWorld|SiliconValley\.com|The Motley Fool|Investor's Business Daily")


def whole(answer, passage):
    """Every place the answer occurs as a whole phrase."""
    return [m.start() for m in re.finditer(r"(?<!\w)" + re.escape(answer) + r"(?!\w)", passage)]


def clean(t):
    t = t.replace("\\", " ")
    if re.search(r" #\d+;", t):
        t = t.replace(" #", "&#")
    t = re.sub(r"<[^>]*>", " ", html.unescape(html.unescape(t)))
    return re.sub(r"\s+", " ", t).strip()


def names(texts):
    """Character spans of names, from the published BERT tagger."""
    import torch
    from transformers import AutoModelForTokenClassification, AutoTokenizer
    device = "cuda" if torch.cuda.is_available() else "cpu"
    tok = AutoTokenizer.from_pretrained("dslim/bert-base-NER")
    ner = AutoModelForTokenClassification.from_pretrained("dslim/bert-base-NER").eval().to(device)
    out = []
    for i in range(0, len(texts), 64):
        b = tok(texts[i:i + 64], padding=True, truncation=True, max_length=64, return_offsets_mapping=True, return_tensors="pt")
        off = b.pop("offset_mapping")
        with torch.no_grad():
            best = ner(**b.to(device)).logits.argmax(-1).cpu()
        for j, t in enumerate(texts[i:i + 64]):
            spans = []
            for k in range(best.shape[1]):
                s, e = off[j, k].tolist()
                if s == e:
                    continue
                label = ner.config.id2label[best[j, k].item()]
                inside = s > 0 and t[s - 1].isalnum() and t[s].isalnum()  # a later piece of the same word
                near = spans and s - spans[-1][1] <= 1
                if near and (inside or (label.startswith("I-") and spans[-1][2] == label[2:])):
                    spans[-1][1] = e
                elif label != "O":
                    spans.append([s, e, label[2:]])
            out.append(spans)
    return out


def extract(split, n, seed):
    import pandas as pd
    path = glob.glob(f"{HUB}/datasets--fancyzhx--ag_news/snapshots/*/data/{split}-*.parquet")[0]
    pairs, seen = [], set()
    for row in pd.read_parquet(path).sample(n, random_state=seed).text:
        m = re.match(r"^(.{15,110}?)(?: \((?:" + AGENCY + r")\))+ (.*)$", clean(row))
        if not m:
            continue
        title = m[1]
        body = re.sub(r"^(?:[A-Z][A-Za-z.,' /]{0,40})?\s*\(?(?:AP|Reuters|AFP|SPACE\.com|washingtonpost\.com|TechWeb|NewsFactor)\)?\s*-+\s*", "", m[2])
        key = re.sub(r"\W", "", body.lower())[:60]
        if len(body.split()) < 15 or key in seen:
            continue
        seen.add(key)
        pairs.append((title, body))
    found = []
    for (title, body), spans in zip(pairs, names([p[0] for p in pairs])):
        for s, e, kind in spans:
            a = title[s:e]
            if len(a) >= 3 and a[0].isupper() and whole(a, body):
                found.append(dict(title=title, context=body, answer=a, type=kind, ts=s, te=e))
    return dict(articles=len(pairs), rows=found)


def make_question(x):
    title = x["title"] if x["title"].isupper() else re.sub(r"(?:\s+[A-Z]{3,}(?:,\s*[A-Z][\w.]*)?)+$", "", x["title"])
    passage = re.sub(r"^\s*-+\s*", "", x["context"])
    if x["te"] > len(title) or not whole(x["answer"], passage):
        return None
    before, after = title[:x["ts"]], title[x["te"]:]
    return dict(question=before + ASK[x["type"]] + after.rstrip(" ?") + "?", rest=before + " " + after,
                passage=passage, answer=x["answer"], type=x["type"])


def shingles(s):
    w = re.findall(r"\w+", s.lower())
    return {tuple(w[i:i + 3]) for i in range(len(w) - 2)}


def drop_lookalikes(rows, reference):
    """Remove a row if its passage has three-word Jaccard 0.5 or more with a reference passage."""
    ref = [shingles(p) for p in dict.fromkeys(x["passage"] for x in reference)]
    where = collections.defaultdict(list)
    for i, s in enumerate(ref):
        for g in s:
            where[g].append(i)
    asked = {x["rest"] for x in reference}
    keep = []
    for x in rows:
        s = shingles(x["passage"])
        common = collections.Counter(i for g in s for i in where.get(g, ()))
        if x["rest"] not in asked and not any(c / (len(s) + len(ref[i]) - c) >= 0.5 for i, c in common.items()):
            keep.append(x)
    return keep


def unanswerable(rows, share, rng):
    """Ask the same question of another passage that shares a name with it but lacks the answer."""
    word = r"[A-Z]\w{3,}"
    by = collections.defaultdict(list)
    for i, x in enumerate(rows):
        for w in sorted(set(re.findall(word, x["passage"]))):
            by[w].append(i)
    out = []
    for x in rows:
        if rng.random() >= share:
            continue
        near = [i for w in re.findall(word, x["rest"]) for i in rng.sample(by[w], min(5, len(by[w])))]
        for i in near + [rng.randrange(len(rows))]:
            if x["answer"].lower() not in rows[i]["passage"].lower():
                out.append(dict(question=x["question"], passage=rows[i]["passage"], answer="", type=x["type"]))
                break
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    work = ap.parse_args().work
    os.makedirs(work, exist_ok=True)
    raw = {}
    for split, n, seed in (("train", 24000, 0), ("test", 7600, 1)):
        path = f"{work}/raw_{split}.json"
        if not os.path.exists(path):  # the slow step: the tagger reads every headline once
            json.dump(extract(split, n, seed), open(path, "w"))
        raw[split] = json.load(open(path))
        print(f"{split}: {n} rows read, {raw[split]['articles']} articles kept, {len(raw[split]['rows'])} names repeated")

    rows = {s: [q for q in map(make_question, raw[s]["rows"]) if q] for s in raw}
    rng = random.Random(0)
    passages = sorted({x["passage"] for x in rows["train"]})
    held = set(rng.sample(passages, 450))  # split by passage, so no passage is on both sides
    train = [x for x in rows["train"] if x["passage"] not in held]
    dev = [x for x in rows["train"] if x["passage"] in held]
    n_dev, n_test = len(dev), len(rows["test"])
    dev, test = drop_lookalikes(dev, train), drop_lookalikes(rows["test"], rows["train"])
    print(f"look-alikes of training text removed: {n_dev - len(dev)} of {n_dev} dev, {n_test - len(test)} of {n_test} test")

    known = {x["answer"] for x in train}
    print("test answers that are also a training answer:", sum(x["answer"] in known for x in test), "of", len(test))
    sets = {}
    for name, part, share in (("train", train, 1 / 3), ("dev", dev, 1), ("test", test, 1)):
        extra = unanswerable(part, share, rng)
        sets[name] = part + extra
        kinds = collections.Counter(x["type"] for x in part)
        print(f"{name:<6}answerable {len(part):>5}   unanswerable {len(extra):>5}   " + "  ".join(f"{k} {kinds[k]}" for k in ASK))
    json.dump(sets, open(f"{work}/questions.json", "w"))
    print("saved questions.json")


if __name__ == "__main__":
    main()
