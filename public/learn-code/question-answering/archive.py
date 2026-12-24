"""The Port Ellery archive: twelve invented passages and the questions asked of them.

Every person, place and organisation is made up. Run this file to write archive.json
and to check the properties the questions are meant to have.
"""
import collections
import json
import re

PASSAGES = {
    "lighthouse": ("Tern Point Lighthouse", "Tern Point Lighthouse was designed by Ada Morcom and built by the Pellow Company between 1871 and 1874. Its lamp was first lit by keeper Josiah Venn on 3 March 1875. The tower is 31 metres tall and stands on the northern tip of Sallow Island. The Harbour Trust bought the building in 1962, and volunteers led by Ruth Okafor reopened it to visitors in 1988."),
    "morcom": ("Ada Morcom", "Ada Morcom was born in Lydford in 1839 and trained as an engineer under her uncle, Silas Morcom. She opened an office in Port Ellery in 1866. She is remembered for tall, plain buildings that have stood up well to salt and wind. She spent her last years in Hallin, where she died in 1911."),
    "library": ("Quay Street Library", "The Quay Street Library opened in 1883 with 4,000 books given by the shipowner Edmund Farrow. Its first librarian, Clara Nance, ran evening classes for dock workers. A fire in 1924 destroyed the reading room, and the architect Tomas Birk rebuilt it two years later. The Ellery Council has run the library since 1950."),
    "farrow": ("Edmund Farrow", "Edmund Farrow made his fortune shipping slate from Hallin. He founded the Farrow Line in 1859 and owned eleven ships by 1880. His rival, Giles Pentreath, bought the company in 1897 and moved its offices to Lydford. Farrow left his house to the Seamen's Hospital."),
    "ferry": ("The Island Ferry", "The first steam ferry to Sallow Island, the Kittiwake, was built in Hallin and entered service in 1890. Captain Mary Trounson commanded her for nineteen years. The Kittiwake was replaced by the Marigold in 1931. Today the ferry is run by Ellery Ferries and leaves from Slate Wharf every forty minutes."),
    "storm": ("The Storm of 1903", "On the night of 9 November 1903 the coaster Halcyon struck the rocks below Tern Point. Keeper Daniel Roe rowed out twice and saved seven of the crew. The Harbour Trust gave him a silver medal, which is now kept in the Town Museum. The ship's bell was found by the diver Lena Strand in 1979."),
    "museum": ("The Town Museum", "The Town Museum moved to the old Customs House in 1968. Its largest gift came from the Pentreath family, who gave 212 ship models. The curator, Ines Calloway, opened a gallery about the slate trade in 2006. Entry is paid for by the Ellery Council, so visitors pay nothing."),
    "market": ("The Fish Market", "The covered fish market on Slate Wharf was paid for by the Pellow Company and opened by Mayor Helen Quill in 1908. It had 46 stalls. After the herring failed in the 1930s most traders left for Lydford. The Corvid Theatre has used the hall since 1974."),
    "theatre": ("The Corvid Theatre", "The Corvid Theatre was founded by the actor Peter Lisle and the writer Noor Haddad. Its first play, The Salt Road, was performed in a boat shed. Haddad left for Port Sable in 1981, and Lisle directed the company until 1999. Its present director is Amara Finch."),
    "railway": ("The Slate Railway", "The Slate Railway linked the Hallin quarries to Port Ellery from 1862. It was surveyed by Silas Morcom and used horses until the engine Goshawk arrived in 1870. The line closed in 1957. The Goshawk is now on show in Lydford, and walkers use the old track."),
    "hospital": ("The Seamen's Hospital", "The Seamen's Hospital was opened by Dr Beatrix Lowe in 1901 in a house left by a local shipowner. It had 24 beds. During the influenza of 1918 Lowe turned the Quay Street Library into a second ward. The hospital joined the county service in 1949 and closed in 1990."),
    "regatta": ("The August Regatta", "The regatta was started in 1922 by the Sallow Rowing Club. The Trounson Cup, named after a ferry captain, goes to the fastest four-oared crew. Lydford has won it most often. In 2014 the race was moved from the harbour to the Ellery River because of seaweed."),
}

# (passage, question, accepted answers copied from the passage)
ANSWERABLE = [
    ("lighthouse", "Who designed Tern Point Lighthouse?", ["Ada Morcom"]),
    ("lighthouse", "Which company built the lighthouse at Tern Point?", ["the Pellow Company"]),
    ("lighthouse", "Who first lit the lamp at Tern Point?", ["Josiah Venn", "keeper Josiah Venn"]),
    ("lighthouse", "Which island does the lighthouse stand on?", ["Sallow Island"]),
    ("lighthouse", "Who led the volunteers who reopened the lighthouse?", ["Ruth Okafor"]),
    ("lighthouse", "How tall is the lighthouse?", ["31 metres", "31 metres tall"]),
    ("morcom", "Where was Ada Morcom born?", ["Lydford"]),
    ("morcom", "Who trained Ada Morcom as an engineer?", ["Silas Morcom", "her uncle, Silas Morcom", "her uncle"]),
    ("morcom", "Where did Ada Morcom die?", ["Hallin"]),
    ("morcom", "When did Ada Morcom open her office?", ["1866"]),
    ("library", "Who gave the library its first books?", ["Edmund Farrow", "the shipowner Edmund Farrow"]),
    ("library", "Who was the first librarian?", ["Clara Nance"]),
    ("library", "Who rebuilt the reading room after the fire?", ["Tomas Birk", "the architect Tomas Birk"]),
    ("library", "Which body runs the library now?", ["The Ellery Council"]),
    ("farrow", "What did Edmund Farrow ship?", ["slate"]),
    ("farrow", "Who bought the Farrow Line?", ["Giles Pentreath", "His rival, Giles Pentreath"]),
    ("farrow", "Where did the new owner move the company's offices?", ["Lydford"]),
    ("farrow", "How many ships did Farrow own in 1880?", ["eleven", "eleven ships"]),
    ("ferry", "What was the first steam ferry to the island called?", ["the Kittiwake"]),
    ("ferry", "Who was captain of the Kittiwake?", ["Mary Trounson", "Captain Mary Trounson"]),
    ("ferry", "Which ship replaced the Kittiwake?", ["the Marigold"]),
    ("ferry", "Where does the ferry leave from?", ["Slate Wharf"]),
    ("storm", "Which ship was wrecked at Tern Point in 1903?", ["Halcyon", "the coaster Halcyon"]),
    ("storm", "Which keeper saved seven sailors?", ["Daniel Roe", "Keeper Daniel Roe"]),
    ("storm", "Who found the ship's bell?", ["Lena Strand", "the diver Lena Strand"]),
    ("storm", "Where is the silver medal kept today?", ["the Town Museum"]),
    ("museum", "Which family gave the ship models?", ["the Pentreath family", "Pentreath"]),
    ("museum", "Who opened the slate trade gallery?", ["Ines Calloway", "The curator, Ines Calloway"]),
    ("museum", "Which building does the museum occupy?", ["the old Customs House", "Customs House"]),
    ("market", "Which mayor opened the fish market?", ["Helen Quill", "Mayor Helen Quill"]),
    ("market", "Where did the traders go when the herring failed?", ["Lydford"]),
    ("market", "Who uses the market hall now?", ["The Corvid Theatre"]),
    ("theatre", "Which writer helped found the Corvid Theatre?", ["Noor Haddad", "the writer Noor Haddad"]),
    ("theatre", "What was the theatre's first play?", ["The Salt Road"]),
    ("theatre", "Who directs the theatre at present?", ["Amara Finch"]),
    ("theatre", "Where did Haddad go in 1981?", ["Port Sable"]),
    ("railway", "Who surveyed the Slate Railway?", ["Silas Morcom"]),
    ("railway", "What was the name of the railway's first engine?", ["Goshawk", "the engine Goshawk"]),
    ("railway", "Where can visitors see the old engine?", ["Lydford"]),
    ("hospital", "Which doctor opened the Seamen's Hospital?", ["Beatrix Lowe", "Dr Beatrix Lowe"]),
    ("hospital", "Which building became a second ward in 1918?", ["the Quay Street Library"]),
    ("hospital", "How many beds did the hospital have?", ["24", "24 beds"]),
    ("regatta", "Which club started the regatta?", ["the Sallow Rowing Club"]),
    ("regatta", "Which town has won the cup most often?", ["Lydford"]),
    ("regatta", "Where is the race held now?", ["the Ellery River"]),
    ("regatta", "What prize does the fastest crew win?", ["The Trounson Cup"]),
]

# (passage, question, why there is no answer). "assumes": the question takes something for granted
# that the archive never says happened; "missing": it did happen, but the archive does not say.
UNANSWERABLE = [
    ("lighthouse", "Who paid for Tern Point Lighthouse?", "missing"),
    ("lighthouse", "How many steps does the tower have?", "missing"),
    ("morcom", "Who did Ada Morcom marry?", "assumes"),
    ("morcom", "Where did Ada Morcom go to school?", "missing"),
    ("library", "Where did Clara Nance live?", "missing"),
    ("library", "What caused the fire in the reading room?", "missing"),
    ("farrow", "Where was Giles Pentreath born?", "missing"),
    ("farrow", "Which ship was the first that Farrow owned?", "missing"),
    ("ferry", "Which company built the Marigold?", "missing"),
    ("ferry", "How many passengers could the Kittiwake carry?", "missing"),
    ("storm", "Who was captain of the Halcyon?", "missing"),
    ("storm", "Where was the Halcyon built?", "missing"),
    ("museum", "Which town did Ines Calloway grow up in?", "missing"),
    ("museum", "When did the museum first open?", "missing"),
    ("market", "Who designed the fish market?", "missing"),
    ("market", "What did the last trader sell?", "missing"),
    ("theatre", "Who played the lead in The Salt Road?", "missing"),
    ("theatre", "Which prize did Amara Finch win?", "assumes"),
    ("railway", "Who drove the Goshawk?", "missing"),
    ("railway", "Which company bought the railway in 1957?", "assumes"),
    ("hospital", "Where did Beatrix Lowe train as a doctor?", "missing"),
    ("hospital", "Who was the hospital's first patient?", "missing"),
    ("regatta", "Which crew won the first regatta?", "missing"),
    ("regatta", "What does the sponsor pay for the cup?", "assumes"),
]

# (question, first passage, second passage, accepted answers, bridge entity,
#  the clue in the question that only the first passage explains)
TWO_PASSAGE = [
    ("Where was the designer of Tern Point Lighthouse born?", "lighthouse", "morcom", ["Lydford"], "Ada Morcom", "Tern Point"),
    ("Where did the designer of Tern Point Lighthouse die?", "lighthouse", "morcom", ["Hallin"], "Ada Morcom", "Tern Point"),
    ("What did the man who gave the library its books ship?", "library", "farrow", ["slate"], "Edmund Farrow", "library"),
    ("Who bought the company of the shipowner whose books filled the library?", "library", "farrow", ["Giles Pentreath"], "Edmund Farrow", "library"),
    ("Which railway did the uncle of Ada Morcom survey?", "morcom", "railway", ["The Slate Railway"], "Silas Morcom", "uncle"),
    ("Which actor helped found the company that uses the old fish market?", "market", "theatre", ["Peter Lisle", "the actor Peter Lisle"], "Corvid Theatre", "market"),
    ("Who directs the company that uses the old fish market?", "market", "theatre", ["Amara Finch"], "Corvid Theatre", "market"),
    ("Which ferry did the captain honoured by the regatta cup command?", "regatta", "ferry", ["the Kittiwake"], "Trounson", "cup"),
    ("Who is curator of the museum that keeps the medal given to Daniel Roe?", "storm", "museum", ["Ines Calloway", "The curator, Ines Calloway"], "Town Museum", "medal"),
    ("Who was the first librarian of the building that Dr Lowe used as a ward?", "hospital", "library", ["Clara Nance"], "Quay Street Library", "Lowe"),
    ("Which mayor opened the hall where Peter Lisle's company performs?", "theatre", "market", ["Helen Quill", "Mayor Helen Quill"], "Corvid Theatre", "Lisle"),
]


def text(name):
    return PASSAGES[name][1]


def find(answer, passage):
    """Character offsets of the first occurrence as a whole phrase, end excluded."""
    m = re.search(r"(?<!\w)" + re.escape(answer) + r"(?!\w)", passage)
    return m and (m.start(), m.end())


def auc(high, low):
    """Chance that a random member of `high` scores above a random member of `low`; ties count half."""
    return sum((h > l) + 0.5 * (h == l) for h in high for l in low) / (len(high) * len(low))


def main():
    for name, question, answers in ANSWERABLE:
        for a in answers:
            assert find(a, text(name)), (question, a)
    for question, first, second, answers, bridge, clue in TWO_PASSAGE:
        assert all(find(a, text(second)) and not find(a, text(first)) for a in answers), question
        assert bridge in text(first) and bridge in text(second), question
        assert clue.lower() in question.lower() and clue.lower() not in text(second).lower(), question
    print("passages", len(PASSAGES), "words", sum(len(text(p).split()) for p in PASSAGES))
    print("answerable", len(ANSWERABLE), "unanswerable", len(UNANSWERABLE), "two-passage", len(TWO_PASSAGE))
    print("answer string also in another passage:",
          sum(any(find(a, text(p)) for a in ans for p in PASSAGES if p != name) for name, _, ans in ANSWERABLE))

    # Does the question alone give away whether it has an answer?
    yes, no = [q for _, q, _ in ANSWERABLE], [q for _, q, _ in UNANSWERABLE]
    count = {k: collections.Counter(q.split()[0] for q in s) for k, s in (("yes", yes), ("no", no))}
    print("\nfirst word   answerable  unanswerable")
    for w in sorted(count["yes"] | count["no"], key=lambda w: -count["yes"][w]):
        print(f"{w:<12} {count['yes'][w]:>10}  {count['no'][w]:>12}")

    share = {w: count["yes"][w] / (count["yes"][w] + count["no"][w]) for w in count["yes"] | count["no"]}
    # Counted and tested on the same questions, so it overstates what a first word can tell.
    print("AUC, first word alone  ", round(auc([share[q.split()[0]] for q in yes], [share[q.split()[0]] for q in no]), 3))
    print("AUC, question length   ", round(auc([len(q.split()) for q in yes], [len(q.split()) for q in no]), 3))
    words = lambda s: set(re.findall(r"\w+", s.lower()))
    shared = lambda rows: [len(words(r[1]) & words(text(r[0]))) / len(words(r[1])) for r in rows]
    print("AUC, words shared with the passage", round(auc(shared(ANSWERABLE), shared(UNANSWERABLE)), 3))

    json.dump({
        "passages": {k: {"title": t, "text": x} for k, (t, x) in PASSAGES.items()},
        "answerable": [{"passage": p, "question": q, "answers": [{"text": a, "start": find(a, text(p))[0], "end": find(a, text(p))[1]} for a in ans]} for p, q, ans in ANSWERABLE],
        "unanswerable": [{"passage": p, "question": q, "why": w} for p, q, w in UNANSWERABLE],
        "two_passage": [{"question": q, "first": f, "second": s, "answers": a, "bridge": b} for q, f, s, a, b, _ in TWO_PASSAGE],
    }, open("archive.json", "w", encoding="utf8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
