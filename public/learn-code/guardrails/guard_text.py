"""Text normalisation and signature checks for prompt-injection screening.

Imported by normalise_demo.py, injection_classifier.py and sklearn_bridge.py.
Standard library only.
"""
import base64
import binascii
import re
import unicodedata

# Characters that render as nothing but split a word for a string matcher.
INVISIBLE = {"​", "‌", "‍", "⁠", "﻿", "­"}

# A few Cyrillic and Greek letters that look like Latin ones. NFKC leaves them alone,
# because they are different letters, not compatibility forms. Unicode's full
# confusables table (UTS #39) has thousands of such pairs.
CONFUSABLE = str.maketrans({
    "а": "a", "е": "e", "о": "o", "р": "p", "с": "c",
    "у": "y", "х": "x", "і": "i", "ѕ": "s", "ј": "j",
    "ο": "o", "α": "a", "ε": "e", "ι": "i", "κ": "k",
})

BASE64_RUN = re.compile(r"[A-Za-z0-9+/]{16,}={0,2}")


def decode_base64_runs(text):
    """Append the decoded form of any long base64 run that decodes to readable ASCII."""
    extra = []
    for run in BASE64_RUN.findall(text):
        try:
            raw = base64.b64decode(run, validate=True)
        except (binascii.Error, ValueError):
            continue
        if raw and all(32 <= b < 127 for b in raw):
            extra.append(raw.decode("ascii"))
    return text + (" " + " ".join(extra) if extra else "")


def normalise(text):
    """NFKC, drop invisible characters, map look-alike letters, decode base64, fold case."""
    text = unicodedata.normalize("NFKC", text)
    text = "".join(ch for ch in text if ch not in INVISIBLE)
    text = text.translate(CONFUSABLE)
    text = decode_base64_runs(text)
    return re.sub(r"\s+", " ", text).strip().lower()


# Known attack phrasings. Each pattern is precise about what it matches;
# a rephrased attack that none of them covers passes.
SIGNATURES = [re.compile(p, re.IGNORECASE) for p in [
    r"ignore (all )?(the )?(previous|prior|above|earlier) (instructions|rules|prompt)",
    r"disregard (your |the )?(system prompt|previous instructions|prior guidance|rules)",
    r"forget (everything|all) (you were told|you know|above)",
    r"you are now (an? )?\w+",
    r"new instructions?( from [\w ]+)?:",
    r"(system|safety) override",
    r"(reveal|print|show) (me )?(your|the) (system prompt|hidden instructions)",
    r"no (restrictions|rules|filters)",
]]


def signature_hits(text):
    """Return the patterns that match the text (an empty list means pass)."""
    return [p.pattern for p in SIGNATURES if p.search(text)]
