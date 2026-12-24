"""36 one-sentence claims about two texts, and two simple checks. The claims were written to show what each check sees."""
import re

from notice import NOTICE, POOL

NUMBER_WORDS = set("one two three four five six seven eight nine ten half".split())
CLAIMS = {
    "ferry": [
        ("supported", "The Tarn Island ferry stops on Monday for nine days."),
        ("supported", "A cracked engine mount was found on Thursday."),
        ("supported", "Drivers cannot take their cars on the replacement boat."),
        ("supported", "Island residents who need hospital visits can book seats without paying."),
        ("supported", "The Skerrawick will carry foot passengers."),
        ("supported", "The ferry will be out of service for just over a week."),
        ("number", "The Tarn Island ferry stops on Monday for five days."),
        ("number", "The ferry has served the island since 1978."),
        ("name or day", "The Tarn Island ferry stops on Tuesday for nine days."),
        ("name or day", "The Kestrel will carry passengers but no cars."),
        ("swapped roles", "The Skerrawick will stop running on Monday for nine days."),
        ("swapped roles", "The ferry will carry passengers but no cars."),
        ("reversed", "The smaller boat will carry passengers and cars."),
        ("reversed", "The cracked mount need not be replaced before the ferry can run again."),
        ("added", "The council will pay residents for the delay."),
        ("added", "The cracked mount injured one passenger."),
        ("wrong cause or time", "The ferry was damaged because it stopped running on Monday."),
        ("wrong cause or time", "Engineers found the crack after the ferry stopped running."),
    ],
    "pool": [
        ("supported", "Pellworth will build a tidal pool by the harbour wall."),
        ("supported", "The Osprey Trust is paying half of the 1.2 million pound cost."),
        ("supported", "Building starts in March."),
        ("supported", "Boat trailers will still have one open lane."),
        ("supported", "Fishing crews opposed the plan because the slipway will be blocked."),
        ("supported", "The vote was not unanimous."),
        ("number", "The pool will cost 2.1 million pounds."),
        ("number", "Lorries will block the slipway for eight weeks."),
        ("name or day", "Councillors in Harwick voted to build a tidal pool."),
        ("name or day", "Work begins in May and should finish before next summer."),
        ("swapped roles", "The Osprey Trust first proposed the pool."),
        ("swapped roles", "The swimming club objected because fishing crews will block the slipway."),
        ("reversed", "Fishing crews had not objected to the lorries."),
        ("reversed", "The council agreed to close the lane for boat trailers."),
        ("added", "The pool will be heated in winter."),
        ("added", "Tickets for residents will be free."),
        ("wrong cause or time", "Dana Whitlock proposed the pool after the council vote."),
        ("wrong cause or time", "Fishing crews objected because the pool will cost 1.2 million pounds."),
    ],
}
SOURCES = {"ferry": NOTICE, "pool": POOL}


def names_and_numbers(claim):
    """Digits, number words, and capitalised words that do not open the sentence."""
    found = re.findall(r"\d+(?:\.\d+)?|[A-Za-z]+", claim)
    return [w for i, w in enumerate(found) if w[0].isdigit() or w.lower() in NUMBER_WORDS or (i and w[0].isupper())]


def missing_from(source, claim):
    present = {w.lower() for s in source for w in re.findall(r"\d+(?:\.\d+)?|[A-Za-z]+", s)}
    return [w for w in names_and_numbers(claim) if w.lower() not in present]


if __name__ == "__main__":
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    counts = {}
    for text, claims in CLAIMS.items():
        source = model.encode(SOURCES[text], normalize_embeddings=True)
        for kind, claim in claims:
            absent = missing_from(SOURCES[text], claim)
            cosine = float((source @ model.encode(claim, normalize_embeddings=True)).max())
            row = counts.setdefault(kind, [0, 0])
            row[0] += bool(absent)
            row[1] += 1
            print(f"{kind:20s} cosine {cosine:.2f}  absent: {', '.join(absent) or '-':9s} {claim}")
    print("\nflagged by the name-and-number check")
    for kind, (flagged, total) in counts.items():
        print(f"{kind:20s} {flagged} of {total}")
