"""Practice 2: keep ISO dates and hashtags whole, with exact offsets."""
import regex

from text_rules import PIECE

EXTRA = r"\d{4}-\d{2}-\d{2}(?!\d) | \#\w+ | "
WIDER = regex.compile(EXTRA + PIECE.pattern, regex.VERBOSE)

line = "Due 2027-03-09, not 2027-03-091. #शिक्षा costs 1,250."
found = [(m.group(), m.start(), m.end()) for m in WIDER.finditer(line)]
assert all(line[a:b] == piece for piece, a, b in found)
print([piece for piece, _, _ in found])
print("old rule:", PIECE.findall(line))
