"""Score citations: does each cited source support the sentence that cites it?

The answers below were written for this lesson as test cases for the checker, with a
person's judgement for every citation. They are not model outputs.
Run: python citation_check.py   (standard library only)
"""
import json
import re

from rag_common import by_section, document_text, load_corpus

NUMBER = re.compile(r"\d[\d,]*(?:\.\d+)?")
STOP = {"the", "and", "for", "are", "can", "you", "your", "with", "that", "this", "from", "has", "have",
        "will", "not", "once", "must", "made", "within", "after", "when", "which", "their", "they"}

docs = {d["id"]: d for d in load_corpus()}
with open("returns_policy_2025.json", encoding="utf-8") as f:
    docs["returns-policy (2025)"] = document_text(json.load(f)["document"])
sections = {(d, c["text"].split("\n")[0]): c["text"] for d in docs for c in by_section(docs[d])}

# (claim, [(cited document, cited section, person says it supports the claim)])
ANSWERS = [
    ("The return window for US orders is 30 days.", [("returns-policy", "How long you have", True)]),
    ("International returns must be made within 30 days.", [("international-returns", "Return window", False)]),
    ("Shipping to Australia costs $24.", [("switchback-packs", "Switchback 45", False)]),
    ("Gift cards never expire.", [("gift-cards", "Using a gift card", True)]),
    ("Points are added once the return window has closed.", [("refunds", "Where the money goes", False)]),
    ("Express shipping costs $14.", [("shipping-options", "Express shipping", True), ("exchanges", "Cost", False)]),
    ("Stores open at 11:00 on Sunday.", []),
    ("The US return window is 60 days.", [("returns-policy (2025)", "How long you have", True)]),
    ("Clearance socks cannot be returned.", [("final-sale", "What Final Sale means", True)]),
]


def words(text):
    return {w for w in re.findall(r"[a-z]+", text.lower()) if len(w) > 2 and w not in STOP}


def supports(claim, source):
    """Every number in the claim is in the source; without numbers, half the content words are."""
    numbers = NUMBER.findall(claim)
    if numbers:
        return all(n.rstrip(".,") in {m.rstrip(".,") for m in NUMBER.findall(source)} for n in numbers)
    claim_words = words(claim)
    return len(claim_words & words(source)) >= len(claim_words) / 2


rows, person, checker = [], {"recall": [], "precision": []}, {"recall": [], "precision": []}
for claim, citations in ANSWERS:
    human = [ok for _, _, ok in citations]
    auto = [supports(claim, sections[(d, s)]) for d, s, _ in citations]
    for name, judged in (("person", human), ("checker", auto)):
        store = person if name == "person" else checker
        store["recall"].append(any(judged))
        store["precision"] += judged
    cited = "; ".join(f"{d} / {s}" for d, s, _ in citations) or "no citation"
    marks = " ".join(f"{'yes' if h else 'no'}/{'yes' if a else 'no'}" for h, a in zip(human, auto)) or "-"
    print(f"{claim:<55} {marks:<16} {cited}")

print("\n(each citation: person / checker)")
for name, s in (("person", person), ("checker", checker)):
    print(f"{name:<8} citation recall {sum(s['recall'])}/{len(s['recall'])} = {sum(s['recall']) / len(s['recall']):.2f}, "
          f"citation precision {sum(s['precision'])}/{len(s['precision'])} = {sum(s['precision']) / len(s['precision']):.2f}")
agree = sum(h == a for h, a in zip(person["precision"], checker["precision"]))
print(f"checker agrees with the person on {agree} of {len(person['precision'])} citations")
