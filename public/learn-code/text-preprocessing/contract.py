"""Ship the text recipe with the model, and refuse to serve when the two disagree.

A contract stores the recipe's name, the Unicode version and a few example strings with the
exact pieces they produced at training time. The examples were written for this lesson.
"""
import hashlib
import json
import unicodedata

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

from text_rules import RECIPES

EXAMPLES = [
    "The US team thanked us.",
    "Cafe\u0301 Zoë opens at 8.30 a.m.",
    "It #39;s 30% cheaper &amp; faster",
    "Straße, ﬁle, x² and हिन्दी",
    "",
]


def fingerprint(examples):
    """A short code that changes when a text or an expected piece changes."""
    return hashlib.sha256(json.dumps(examples).encode("ascii")).hexdigest()[:12]


def make_contract(name):
    examples = [{"text": text, "pieces": RECIPES[name](text)} for text in EXAMPLES]
    return {
        "recipe": name,
        "unicode": unicodedata.unidata_version,
        "examples": examples,
        "fingerprint": fingerprint(examples),
    }


def check(contract, serving_recipe):
    """Return the examples on which the serving code cuts text differently.

    A contract that is empty, damaged or edited raises ValueError. Not covered: a rule that no
    example uses, an editor who also computes a new fingerprint, and the stored recipe name and
    Unicode version, which are for people to read.
    """
    examples = contract.get("examples") if isinstance(contract, dict) else None
    if not isinstance(examples, list) or not examples:
        raise ValueError("the contract has no examples")
    for e in examples:
        if not (isinstance(e, dict) and isinstance(e.get("text"), str) and isinstance(e.get("pieces"), list)):
            raise ValueError("an example is damaged")
    if fingerprint(examples) != contract.get("fingerprint"):
        raise ValueError("the examples do not fit the fingerprint")
    failed = []
    for e in examples:
        try:
            got = list(serving_recipe(e["text"]))
        except Exception as error:                    # serving code that stops has failed too
            got = [f"stopped: {type(error).__name__}"]
        if got != e["pieces"]:
            failed.append((e["text"], e["pieces"], got))
    return failed


if __name__ == "__main__":
    contract = make_contract("lower-case words")
    print("fingerprint", contract["fingerprint"], "Unicode", contract["unicode"])
    for name in ("lower-case words", "repair", "words, case kept"):
        failed = check(contract, RECIPES[name])
        print(f"\nserving code: {name}: {'PASS' if not failed else f'{len(failed)} of {len(EXAMPLES)} examples differ'}")
        for text, expected, got in failed[:2]:
            print("  text    ", text)
            print("  training", expected)
            print("  serving ", got)

    for name, damaged in (("no examples", {**contract, "examples": []}),
                          ("an edited piece", json.loads(json.dumps(contract).replace('"team"', '"teams"')))):
        try:
            check(damaged, RECIPES["lower-case words"])
        except ValueError as error:
            print(f"\ncontract with {name}: refused, {error}", end="")
    print()

    # The library route: the recipe sits inside the saved object, so predict() cannot skip it.
    texts = ["The match ended 2-1", "Shares fell 3%", "A late goal won it", "The bank cut its forecast"]
    model = make_pipeline(TfidfVectorizer(analyzer=RECIPES["lower-case words"]), LogisticRegression())
    model.fit(texts, ["sport", "money", "sport", "money"])
    print("\npipeline steps:", [name for name, _ in model.steps])
    print("raw text in, label out:", model.predict(["Bank shares fell after the forecast"])[0])
