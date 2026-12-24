"""The texts of the lesson, all written for it, and the two word splitters."""
import re

NOTICE = [
    "The Tarn Island ferry will stop running on Monday for nine days of engine repairs.",
    "Engineers found a cracked engine mount on the ferry during a safety check on Thursday.",
    "The cracked mount must be replaced before the ferry can run again, the council said.",
    "A smaller boat, the Skerrawick, will carry passengers but no cars.",
    "Island residents who need hospital visits can book free seats on the smaller boat.",
    "The ferry has served the island since 1987.",
]
SECOND_NOTICE = "Engine repairs will stop the Tarn Island ferry for nine days, the council said."
MINUTES = [
    "The Wexcombe allotment committee met on 4 June in the library.",
    "Eleven members came, and the minutes of the May meeting were approved.",
    "The treasurer reported a balance of 640 pounds.",
    "Members discussed the leaking tank beside the north gate for half an hour.",
    "Two plumbers have looked at the tank, and both say it cannot be repaired.",
    "The committee voted to close the north tap from Saturday and buy a new tank for 380 pounds.",
]
POOL = [
    "Councillors in Pellworth voted 7 to 4 on Tuesday to build a tidal swimming pool beside the old harbour wall.",
    "The pool will cost 1.2 million pounds, and a grant from the Osprey Trust will pay for half of it.",
    "Work begins in March and should finish before the summer of next year.",
    "Fishing crews had objected because lorries will block the slipway for six weeks.",
    "The council agreed to keep one lane open for boat trailers.",
    "Dana Whitlock, who leads the swimming club, first proposed the pool in 2019.",
]
STOP = set("the a an will on for of during before can who has since but no must be".split())


def words(text):
    """Small letters; runs of letters or digits. This is the splitter used for every score."""
    return re.findall(r"\d+(?:\.\d+)?|[^\W\d_]+", text.lower())


def content(text):
    """The set of words left after the stop words are taken out."""
    return {w for w in words(text) if w not in STOP}
