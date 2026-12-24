"""One string, three lengths; safe and unsafe cuts; and the four normal forms."""
import unicodedata

import regex


def graphemes(text):
    return regex.findall(r"\X", text)


def safe_cut(text, most_bytes):
    """The longest run of whole graphemes that fits in most_bytes of UTF-8."""
    kept, used = [], 0
    for g in graphemes(text):
        used += len(g.encode("utf-8"))
        if used > most_bytes:
            break
        kept.append(g)
    return "".join(kept)


name = "Zoë 👩🏽‍🍳"
print("graphemes", len(graphemes(name)), " code points", len(name), " bytes", len(name.encode("utf-8")))
for g in graphemes(name):
    print(f"  {g!r:14} ", " ".join(f"U+{ord(c):04X}" for c in g), " ", g.encode("utf-8").hex(" "))

print("\nfirst 5 code points:", name[:5], "(the skin tone and the pan are gone)")
try:
    name.encode("utf-8")[:3].decode("utf-8")
except UnicodeDecodeError as error:
    print("first 3 bytes:", error.reason)
print("safe cut at 12 bytes:", repr(safe_cut(name, 12)))

typed, pasted = "Zo\u00eb", "Zoe\u0308"
print("\nlook the same:", typed, pasted, " equal:", typed == pasted)
print("equal after NFC:", unicodedata.normalize("NFC", typed) == unicodedata.normalize("NFC", pasted))
left, right = "Zoe", "\u0308 opens"
nfc = lambda s: unicodedata.normalize("NFC", s)
print("NFC parts joined are still NFC:", unicodedata.is_normalized("NFC", nfc(left) + nfc(right)))

print("\nsource      " + "".join(f"{f:>10}" for f in ("NFC", "NFD", "NFKC", "NFKD")) + "   (code points)")
for text in ("ë", "e\u0308", "ﬁle", "x²", "½", "Ａ", "рay"):
    forms = [unicodedata.normalize(f, text) for f in ("NFC", "NFD", "NFKC", "NFKD")]
    print(f"{text} ({len(text)})".ljust(12) + "".join(f"{s + ' (' + str(len(s)) + ')':>10}" for s in forms))
