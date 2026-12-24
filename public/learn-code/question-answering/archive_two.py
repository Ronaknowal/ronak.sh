"""A second invented archive, written after the first one had been scored.

The person who wrote it knew the two repairs in repairs.py. It was fixed, with its hash,
in second_test_plan.md before any reader or rule was run on it. Usage: python archive_two.py
"""
import collections
import hashlib
import json
import re

from archive import ANSWERABLE as OLD_YES, PASSAGES as OLD, UNANSWERABLE as OLD_NO, auc, find

PASSAGES = {
    "observatory": "The Hollin Fell Observatory was planned by the astronomer Greta Sandoe and opened in 1931. Its main telescope, the Long Eye, was ground in Dunmarch by the lens maker Abel Torrin. Sandoe discovered two comets there before the war. Since 1994 the dome has belonged to Kesterly College, and students use it on clear nights.",
    "sandoe": "Greta Sandoe grew up on a sheep farm near Aldery and studied mathematics in Dunmarch. Her brother, Nils Sandoe, paid for her first telescope. She taught evening courses in Kesterly for twelve years and wrote a guide to the winter sky. She retired to Marrowby in 1958 and died there nine years later.",
    "dam": "The Ouldon Dam was finished in 1926 after five years of work. The engineer Petra Valgrave drew the plans, and the Carrick Company poured the concrete. The lake behind it covered the village of Nether Soame. Its church bell was saved by the ferryman Tobias Wrenfield and now hangs in Aldery.",
    "carrick": "The Carrick Company began as a brickyard run by Leonora Carrick in 1888. It moved from Aldery to Kesterly when the railway came. Her nephew, Hugo Carrick, took over in 1919 and turned to concrete. The firm was sold to Harrow Works in 1971, and the old kilns became a climbing hall.",
    "hotel": "The Hotel Meridian was built for mountain tourists by the banker Oskar Lindqvale. It had 64 rooms and the first lift in the valley. The painter Mirela Stroud lived on the top floor from 1922 and decorated the dining room. A landslide in 1937 cut off the road, and the hotel never reopened.",
    "cablecar": "The Hollin Fell cable car carried its first passengers in 1964. Its two cabins are called Swift and Heron. The mechanic Jonas Pellerin has looked after them since 1998. In a storm in 2009 the Heron hung still for eleven hours, until a team led by Sabine Orrock brought everyone down.",
    "newspaper": "The Kesterly Courier was first printed in 1879 by the schoolteacher Ambrose Fennick. Its office stood on Tanner Street until a flood in 1952. The reporter Dora Quillan uncovered the tunnel scandal that year and later became editor. The paper went online in 2013, and its old issues were given to Kesterly College.",
    "choir": "The Miners' Choir was started by Emrys Dallow, a foreman at the Blackwater Mine. It won the Dunmarch Medal in 1936 with a song by Selma Vennor. After the mine closed, the singers met in the chapel at Soame Cross. The present conductor, Ilse Marchetti, admitted women in 1989.",
    "mine": "Lead was found at Blackwater in 1841 by the shepherd Noah Garrick. The mine employed 300 people at its height and sent its ore to Marrowby by mule. A collapse in 1912 killed the manager, Silvan Reed. The last shift came up in 1955, and bats now winter in the upper tunnels.",
    "college": "Kesterly College opened in 1903 in a former wool mill. Its first head, Winifred Astley, insisted on workshops for every student. The reading hall was a gift from Oskar Lindqvale, who also paid for the clock tower. In 1978 the college bought Fennick House to teach music.",
    "orchard": "The Aldery Orchard was planted in 1896 by the botanist Casimir Holt. He crossed two old pears and named the result Winter Lantern. Frost killed half the trees in 1947, and the gardener Edda Ambler replanted them from cuttings. The orchard is open on Sundays and run by the Aldery Trust.",
    "race": "The Three Lakes Race was first held in 1983 on the road around Ouldon Dam. The runner Femi Adair has won it five times. The start was moved to Soame Cross in 2001 because of roadworks. Winners receive the Silver Heron, a cup made by the jeweller Lotte Brennick.",
}

ANSWERABLE = [
    ("observatory", "Who planned the observatory on Hollin Fell?", ["Greta Sandoe", "the astronomer Greta Sandoe"]),
    ("observatory", "Who made the lens of the Long Eye?", ["Abel Torrin", "the lens maker Abel Torrin"]),
    ("observatory", "Which college owns the dome now?", ["Kesterly College"]),
    ("observatory", "What is the main telescope called?", ["the Long Eye"]),
    ("sandoe", "Who bought Greta Sandoe her first telescope?", ["Nils Sandoe", "Her brother, Nils Sandoe", "Her brother"]),
    ("sandoe", "Where did Greta Sandoe study?", ["Dunmarch"]),
    ("sandoe", "Where did Greta Sandoe spend her last years?", ["Marrowby"]),
    ("sandoe", "How long did Greta Sandoe teach in the evenings?", ["twelve years", "for twelve years"]),
    ("dam", "Who drew the plans for the dam?", ["Petra Valgrave", "The engineer Petra Valgrave"]),
    ("dam", "Who rescued the bell of the drowned village?", ["Tobias Wrenfield", "the ferryman Tobias Wrenfield"]),
    ("dam", "Which village lies under the lake?", ["Nether Soame"]),
    ("dam", "Which company poured the concrete for the dam?", ["the Carrick Company"]),
    ("dam", "Where does the church bell hang now?", ["Aldery"]),
    ("carrick", "Who ran the brickyard at the beginning?", ["Leonora Carrick"]),
    ("carrick", "Which firm bought the Carrick Company?", ["Harrow Works"]),
    ("carrick", "Where did the Carrick Company move to?", ["Kesterly"]),
    ("hotel", "Who decorated the hotel's dining room?", ["Mirela Stroud", "The painter Mirela Stroud"]),
    ("hotel", "Which banker had the Hotel Meridian built?", ["Oskar Lindqvale", "the banker Oskar Lindqvale"]),
    ("hotel", "How many rooms did the hotel have?", ["64", "64 rooms"]),
    ("cablecar", "Who led the rescue in 2009?", ["Sabine Orrock"]),
    ("cablecar", "Which cabin got stuck in the storm?", ["Heron", "the Heron"]),
    ("cablecar", "Which mechanic takes care of the cabins?", ["Jonas Pellerin", "The mechanic Jonas Pellerin"]),
    ("newspaper", "Who printed the first Kesterly Courier?", ["Ambrose Fennick", "the schoolteacher Ambrose Fennick"]),
    ("newspaper", "Where was the paper's office before the flood?", ["Tanner Street"]),
    ("choir", "Who conducts the Miners' Choir today?", ["Ilse Marchetti"]),
    ("choir", "Which medal did the choir win?", ["the Dunmarch Medal"]),
    ("choir", "Where did the singers meet after the mine closed?", ["the chapel at Soame Cross", "Soame Cross", "the chapel"]),
    ("mine", "Who found lead at Blackwater?", ["Noah Garrick", "the shepherd Noah Garrick"]),
    ("mine", "Which manager died in the collapse?", ["Silvan Reed", "the manager, Silvan Reed"]),
    ("mine", "Where did the mine send its ore?", ["Marrowby"]),
    ("mine", "How many people worked at the mine at its height?", ["300", "300 people"]),
    ("college", "Which building did the college buy for music lessons?", ["Fennick House"]),
    ("college", "What was the college building before it opened?", ["a former wool mill", "wool mill"]),
    ("college", "When did Kesterly College open?", ["1903"]),
    ("orchard", "Who replanted the pear trees after the frost?", ["Edda Ambler", "the gardener Edda Ambler"]),
    ("orchard", "What did Casimir Holt name his new pear?", ["Winter Lantern"]),
    ("race", "Which runner has won the race five times?", ["Femi Adair", "The runner Femi Adair"]),
    ("race", "Which jeweller made the winners' cup?", ["Lotte Brennick", "the jeweller Lotte Brennick"]),
    ("race", "Where does the race start now?", ["Soame Cross"]),
    ("race", "What do the winners receive?", ["the Silver Heron"]),
]

UNANSWERABLE = [
    ("observatory", "Who cleaned the lens of the Long Eye?"),
    ("observatory", "Which comet is named after Greta Sandoe?"),
    ("dam", "Who paid for the Ouldon Dam?"),
    ("dam", "What is the lake behind the Ouldon Dam called?"),
    ("carrick", "Which railway came to Kesterly?"),
    ("carrick", "How many bricks did the yard make in a year?"),
    ("hotel", "Who ran the hotel's kitchen?"),
    ("hotel", "Where was Oskar Lindqvale born?"),
    ("cablecar", "Who designed the Hollin Fell cable car?"),
    ("cablecar", "Where was Sabine Orrock trained?"),
    ("newspaper", "Who edits the Kesterly Courier today?"),
    ("newspaper", "Where did Dora Quillan go to school?"),
    ("choir", "Which song did Emrys Dallow write?"),
    ("choir", "When did Emrys Dallow leave the Blackwater Mine?"),
    ("mine", "Which company owned the mine at Blackwater?"),
    ("college", "Which mill owner sold the building to the college?"),
    ("orchard", "Which school did Casimir Holt attend?"),
    ("orchard", "Where does the orchard sell its pears?"),
    ("race", "Who won the first Three Lakes Race?"),
    ("race", "What does it cost to enter the race?"),
]


def words(s):
    return re.findall(r"\w+", s.lower())


def runs(s, n=5):
    w = words(s)
    return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)}


def main():
    for name, question, answers in ANSWERABLE:
        for a in answers:
            assert find(a, PASSAGES[name]), (question, a)
    print("passages", len(PASSAGES), "words", sorted(len(p.split()) for p in PASSAGES.values()))
    print("answerable", len(ANSWERABLE), "unanswerable", len(UNANSWERABLE))
    first = lambda rows: collections.Counter(r[1].split()[0] for r in rows)
    a, b = first(ANSWERABLE), first(UNANSWERABLE)
    print("first words, answerable / unanswerable:", "  ".join(f"{w} {a[w]}/{b[w]}" for w, _ in a.most_common()))
    print("AUC, question length", round(auc([len(r[1].split()) for r in ANSWERABLE], [len(r[1].split()) for r in UNANSWERABLE]), 3))
    shared = lambda rows: [len(set(words(r[1])) & set(words(PASSAGES[r[0]]))) / len(set(words(r[1]))) for r in rows]
    print("AUC, words shared with the passage", round(auc(shared(ANSWERABLE), shared(UNANSWERABLE)), 3))
    old = set().union(*(runs(t) for _, t in OLD.values()), *(runs(r[1]) for r in OLD_YES + OLD_NO))
    new = set().union(*(runs(t) for t in PASSAGES.values()), *(runs(r[1]) for r in ANSWERABLE + UNANSWERABLE))
    print("five-word runs also in the first archive:", sorted(" ".join(r) for r in old & new) or "none")
    data = json.dumps(dict(passages=PASSAGES, answerable=ANSWERABLE, unanswerable=UNANSWERABLE), indent=1, ensure_ascii=False)
    open("archive_two.json", "w", encoding="utf8", newline="\n").write(data)
    print("SHA-256 of archive_two.json", hashlib.sha256(data.encode()).hexdigest())


if __name__ == "__main__":
    main()
