"""Rule-based detection of structured personal data: e-mail, phone, card and US SSN.

Imported by pii_eval.py and streaming_guard.py. Standard library only.
Each pattern returns candidate spans; cards must also pass the Luhn checksum.
"""
import re

PATTERNS = {
    "EMAIL": re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}"),
    # North American numbers: optional +1, area code with or without brackets, 3 + 4 digits.
    # (?<!\w) rather than \b: a word boundary cannot sit before "(", so \b\(? would skip it.
    "PHONE": re.compile(r"(?<!\w)(?:\+1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\w)"),
    "CARD": re.compile(r"(?<!\w)\d(?:[ -]?\d){12,18}(?!\w)"),
    # Separators required: nine bare digits are far more often an order or account number.
    "SSN": re.compile(r"(?<!\w)(?!000|666|9\d\d)\d{3}[ -](?!00)\d{2}[ -](?!0000)\d{4}(?!\w)"),
}


def luhn_ok(number):
    """The checksum every payment card number satisfies; random digit strings fail it 9 times in 10."""
    digits = [int(c) for c in number if c.isdigit()][::-1]
    total = sum(d if i % 2 == 0 else (2 * d - 9 if d > 4 else 2 * d) for i, d in enumerate(digits))
    return total % 10 == 0


def find_pii(text):
    """Return (start, end, kind) spans, longest first where two kinds overlap."""
    spans = []
    for kind, pattern in PATTERNS.items():
        for m in pattern.finditer(text):
            if kind == "CARD" and not luhn_ok(m.group()):
                continue
            spans.append((m.start(), m.end(), kind))
    spans.sort(key=lambda s: (s[0], -(s[1] - s[0])))
    kept = []
    for s in spans:
        if not kept or s[0] >= kept[-1][1]:
            kept.append(s)
    return kept


def redact(text, spans):
    for start, end, kind in sorted(spans, reverse=True):
        text = text[:start] + f"[{kind}]" + text[end:]
    return text


if __name__ == "__main__":
    for line in ["Call me at (555) 867-5309 anytime.",
                 "Card 4111 1111 1111 1111 and order 4111111111111112.",
                 "SSN 123-45-6789, account 123456789."]:
        print(redact(line, find_pii(line)))
