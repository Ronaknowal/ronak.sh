"""Cut one line three ways, then check that offsets always point back at the source."""
import re

from text_rules import pieces, words

LINE = "Dr. Li didn’t pay £8.30 at https://cafe.example, did she?"

print("white space:", LINE.split())
print("\\w+ runs:   ", re.findall(r"\w+", LINE))
print("the rule:   ", [p for p, _, _ in pieces(LINE)])

for piece, start, end in pieces(LINE):
    assert LINE[start:end] == piece
print("\nevery piece equals its slice of the source")
print("third piece:", pieces(LINE)[2])

hindi = "हिन्दी में खबर"
print("\nPython's re, \\w+:", re.findall(r"\w+", hindi))
print("the rule:        ", words(hindi))
print("Chinese, the rule:", words("研究生命起源"))
