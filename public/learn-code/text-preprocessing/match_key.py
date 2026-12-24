"""A comparison key that remembers which source letters it came from."""
import unicodedata

import regex

from text_rules import match_key


def key_with_map(text):
    """Return the key and, for each of its code points, the grapheme span it came from."""
    key, source = [], []
    for g in regex.finditer(r"\X", text):
        part = match_key(g.group())
        key.append(part)
        source += [(g.start(), g.end())] * len(part)
    return "".join(key), source


def find(query, text):
    """Search with keys; answer with a span of the untouched source."""
    wanted = match_key(query)
    key, source = key_with_map(text)
    at = key.find(wanted)
    while at >= 0:
        end = at + len(wanted)
        starts_whole = at == 0 or source[at - 1] != source[at]
        ends_whole = end == len(key) or source[end - 1] != source[end]
        if starts_whole and ends_whole:           # do not stop halfway through a letter
            return source[at][0], source[end - 1][1]
        at = key.find(wanted, at + 1)
    return None


def scripts(word):
    """The first word of each letter's Unicode name: LATIN, CYRILLIC, GREEK, ..."""
    return sorted({unicodedata.name(c, "UNKNOWN").split()[0] for c in word if c.isalpha()})


if __name__ == "__main__":
    line = "CAFÉ ZOË moves to Hauptstraße 9"
    for query in ("Cafe\u0301 Zoe\u0308", "hauptstrasse", "Cafe"):
        span = find(query, line)
        print(f"{query!r:22} -> {span}", repr(line[slice(*span)]) if span else "no match")

    print("\nlower() on ß:", "Straße".lower(), "  casefold() on ß:", "Straße".casefold())
    print("folding can undo NFC:", unicodedata.is_normalized("NFC", "ΐ".casefold()))
    print("Turkish: 'DIŞ'.casefold() =", "DIŞ".casefold(), " but a Turkish reader expects dış")

    print()
    for word in ("paypal", "pаypal", "Zoë"):
        print(word, scripts(word), "mixed scripts" if len(scripts(word)) > 1 else "")
