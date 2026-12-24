"""The text rules shared by every program in this folder.

Each rule is a plain function from text to text, or from text to pieces.
A recipe is an ordered list of these rules.
"""
import html
import unicodedata

import regex  # third-party: \X finds graphemes, and \w includes combining marks


def match_key(text):
    """A string used only for comparing: decompose, fold case, decompose again."""
    folded = unicodedata.normalize("NFD", text).casefold()
    return unicodedata.normalize("NFD", folded)


# The alternatives are tried from top to bottom at each position.
PIECE = regex.compile(
    r"""
      https?://[^\s<>"“”]*[^\s<>"“”.,;:!?)]    # a web address, without the mark that follows it
    | [\w.+-]+@\w+(?:[.-]\w+)*\.\w+             # an e-mail address
    | (?:\p{L}\.){2,}                           # letters with a period after each: a.m., U.S.
    | \d+(?:[.,:]\d+)*                          # a number with marks inside: 8.30, 1,250
    | \w+(?:['’-]\w+)*                          # a word with an apostrophe or hyphen inside
    | [^\w\s]                                   # any other visible sign, alone
    """,
    regex.VERBOSE,
)


def pieces(text):
    """Return (piece, start, end). Offsets count code points; end is excluded."""
    return [(m.group(), m.start(), m.end()) for m in PIECE.finditer(text)]


def words(text):
    """The pieces that contain at least one letter or digit."""
    return [p for p, _, _ in pieces(text) if any(c.isalnum() for c in p)]


def repair(text):
    """Undo damage left by web extraction: #39; becomes ', &lt;b&gt; becomes a space."""
    text = regex.sub(r"(?<!&)#(\d{2,5});", r"&#\1;", text)      # the & was lost
    text = regex.sub(r"(?<![&\w])(quot|amp|lt|gt);", r"&\1;", text)
    text = html.unescape(html.unescape(text))                    # some rows were escaped twice
    text = regex.sub(r"</?[A-Za-z][^<>]{0,300}>", " ", text)     # leftover tags
    text = text.replace("\\", " ")
    return regex.sub(r"\s+(['’](?:s|t|re|ve|ll|d|m)\b)", r"\1", text)  # it 's -> it's


STOP_WORDS = frozenset(
    """a about after all an and any are as at be been but by for from had has have he her his if
    in into is it its more no nor not of on or our she so some such than that the their them then
    there these they this to was we were what when which who will with would you your""".split()
)


def cut_suffix(word):
    """A crude ending cutter: enough to test the idea, not a linguistic stemmer."""
    return regex.sub(r"(?:ing|edly|ed|es|s|ly)$", "", word) if len(word) > 5 else word


def has_digit(word):
    return any(c.isdigit() for c in word)


RECIPES = {
    "whitespace": lambda t: t.split(),
    "words, case kept": words,
    "lower-case words": lambda t: words(t.lower()),
    "repair": lambda t: words(repair(t).lower()),
    "repair, no numbers": lambda t: [w for w in words(repair(t).lower()) if not has_digit(w)],
    "repair, no stop words": lambda t: [w for w in words(repair(t).lower()) if w not in STOP_WORDS],
    "repair, endings cut": lambda t: [cut_suffix(w) for w in words(repair(t).lower())],
    "all steps": lambda t: [
        cut_suffix(w) for w in words(repair(t).lower())
        if w not in STOP_WORDS and not has_digit(w)
    ],
}
REFERENCE = "lower-case words"


# The leftovers of web extraction: broken entities, whole escaped tags, backslashes.
DAMAGE = regex.compile(r"&?lt;/?[A-Za-z].{0,300}?&?gt;|&?#\d{2,5};|&?\b(?:quot|amp|lt|gt);|\\")

PROBES = {
    "damage removed": lambda t: words(DAMAGE.sub(" ", t).lower()),    # nothing is restored
    "damage only": lambda t: DAMAGE.findall(t),                        # every real word is ignored
}
