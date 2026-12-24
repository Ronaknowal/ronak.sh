"""One output, three ways to rewrite both texts before the wrong words are counted. We typed the outputs: no recogniser ran.

Needs jiwer 4.0.0. The third way uses the file whisper/normalizers/english.py of the package openai-whisper 20231117.
The file is loaded on its own, because the whole package also loads its recogniser.
"""
import csv
import importlib.metadata
import importlib.util
import re
import sys
import types
from pathlib import Path

import jiwer

LINES = [("Boat 12 leaves St. Ann at 2:10.", "boat twelve leaves saint ann at two ten"),
         ("Boat 12 leaves St. Ann at 2:10.", "Boat 12 leaves St. Ann at 2:50."),
         ("The boat will not stop at St. Ann today.", "um the boat won't stop at saint ann today"),
         ("The boat will not stop at St. Ann today.", "The boat will now stop at St. Ann today."),
         ("Meet me at 5 Mill St. at noon.", "Meet me at five Mill Street at noon."),
         ("Meet me at 5 Mill St. at noon.", "Meet me at 5 Mill Saint at noon."),
         ("It costs $15.", "it costs fifteen dollars"),
         ("It costs $15.", "it costs fifty dollars"),
         ("Bring the blue one.", "bring the blew one"),
         ("Call two double three four.", "call 2334"),
         ("We can't go.", "we can go")]


def published_normaliser():
    folder = Path(next(f for f in importlib.metadata.files("openai-whisper") if str(f).endswith("normalizers/english.py") or str(f).endswith("normalizers\\english.py")).locate()).parent
    package = types.ModuleType("whisper_normalizers")
    package.__path__ = [str(folder)]
    sys.modules["whisper_normalizers"] = package
    for name in ("basic", "english"):
        spec = importlib.util.spec_from_file_location(f"whisper_normalizers.{name}", folder / f"{name}.py")
        module = importlib.util.module_from_spec(spec)
        sys.modules[spec.name] = module
        spec.loader.exec_module(module)
    return module.EnglishTextNormalizer()


def small_letters(text):
    """Small letters; every sign goes except the apostrophe and the colon inside a time."""
    return " ".join(re.sub(r"[^\w\s:']", " ", text.lower()).split())


def count(true, said):
    """Fewest wrong + missing + extra words, by the edit table."""
    true, said = true.split(), said.split()
    row = list(range(len(said) + 1))
    for i, a in enumerate(true, 1):
        new = [i]
        for j, b in enumerate(said, 1):
            new.append(min(row[j - 1] + (a != b), row[j] + 1, new[-1] + 1))
        row = new
    return row[-1], len(true)


if __name__ == "__main__":
    normalise = published_normaliser()
    print("jiwer", importlib.metadata.version("jiwer"), "  openai-whisper", importlib.metadata.version("openai-whisper"), "  EnglishTextNormalizer, no options")
    ways = {"as typed": lambda t: " ".join(t.split()), "small letters, no signs": small_letters, "published normaliser": normalise}
    rows = []
    for true, said in LINES:
        print(f"\ntrue  {true}\nsaid  {said}")
        for way, f in ways.items():
            a, b = f(true), f(said)
            wrong, words = count(a, b)
            r = jiwer.process_words(a, b)
            assert wrong == r.substitutions + r.deletions + r.insertions and words == r.hits + r.substitutions + r.deletions
            print(f"  {way:24s} {wrong} of {words} = {100 * wrong / words:5.1f} %" + (f"   {a!r} / {b!r}" if way == "published normaliser" else ""))
            rows.append([true, said, way, a, b, wrong, words])
    with open("count_words.csv", "w", newline="", encoding="utf-8") as f:
        csv.writer(f).writerows([["true", "said", "rewriting", "true_rewritten", "said_rewritten", "wrong", "words"], *rows])
