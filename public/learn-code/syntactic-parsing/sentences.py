"""Make practice sentences with known trees, read the hand-written ones, and test for shortcuts.

"with a brush" belongs to the verb in "scrubbed the robot with a brush" (a tool) and to the
noun in "photographed the robot with a brush" (something the robot has). Neither the verb nor
the last noun settles it alone. Whole verb-noun pairs are kept out of training.
"""
import random
from collections import Counter, defaultdict

from trees import attachment_scores, check_tree, has_crossing

WASH = ["scrubbed", "washed", "wiped", "cleaned", "rinsed", "polished"]
LOOK = ["photographed", "filmed", "watched", "spotted", "studied", "observed"]
WASH_TOOLS = ["brush", "sponge", "towel", "cloth", "hose", "mop"]
LOOK_TOOLS = ["camera", "telescope", "drone", "lens", "periscope", "magnifier"]
OBJECTS = ["robot", "statue", "puppet", "clown", "sailor", "painter", "scarecrow", "guard"]
PEOPLE = ["teacher", "nurse", "farmer", "pilot", "baker", "student"]
NAMES = ["Mia", "Omar", "Lena", "Ravi", "Ines", "Tom"]
ADJECTIVES = ["old", "small", "green", "quiet", "heavy", "bright"]
MANNER = ["quickly", "carefully", "slowly", "quietly"]
TIMES = {"yesterday": "obl:unmarked", "today": "obl:unmarked", "again": "advmod"}
MOVES = ["vanished", "fell", "moved", "arrived"]


def is_tool(verb, noun):
    return (verb in WASH) == (noun in WASH_TOOLS)


def held_out_pairs():
    """A third of the pairs: every verb and every noun loses two tool pairs and two feature pairs."""
    return {(verb, noun) for verbs in (WASH, LOOK) for nouns in (WASH_TOOLS, LOOK_TOOLS)
            for i, verb in enumerate(verbs) for j, noun in enumerate(nouns) if (j - i) % 6 in (0, 3)}


class Builder:
    def __init__(self):
        self.words, self.heads, self.relations = [], [], []

    def add(self, word, relation):
        self.words.append(word)
        self.heads.append(None)
        self.relations.append(relation)
        return len(self.words)

    def noun_phrase(self, rng, noun, relation, adjective=0.3):
        parts = [self.add(rng.choice(["the", "a"]), "det")]
        if rng.random() < adjective:
            parts.append(self.add(rng.choice(ADJECTIVES), "amod"))
        head = self.add(noun, relation)
        for part in parts:
            self.heads[part - 1] = head
        return head


def one_sentence(rng, pairs):
    b = Builder()
    verb_word, last_noun = rng.choice(pairs)
    thing = rng.choice(OBJECTS)
    if rng.random() < 0.5:
        subject = b.add(rng.choice(NAMES), "nsubj")
    else:
        subject = b.noun_phrase(rng, rng.choice(PEOPLE), "nsubj")
    if rng.random() < 0.15:
        that = b.add("that", "nsubj")
        clause = b.add(rng.choice(MOVES), "acl:relcl")
        b.heads[that - 1], b.heads[clause - 1] = clause, subject
    manner = b.add(rng.choice(MANNER), "advmod") if rng.random() < 0.2 else None
    verb = b.add(verb_word, "root")
    b.heads[verb - 1] = 0
    b.heads[subject - 1] = verb
    if manner:
        b.heads[manner - 1] = verb
    obj = b.noun_phrase(rng, thing, "obj")
    b.heads[obj - 1] = verb

    kind = rng.choices(["phrase", "crossing", "and", "plain"], [0.6, 0.1, 0.15, 0.15])[0]
    case = None
    if kind == "phrase":
        preposition = b.add("with", "case")
        tool = is_tool(verb_word, last_noun)
        noun = b.noun_phrase(rng, last_noun, "obl" if tool else "nmod", adjective=0.15)
        b.heads[preposition - 1] = noun
        b.heads[noun - 1] = verb if tool else obj
        case = dict(verb=verb_word, object=thing, noun=last_noun, position=noun,
                    distance=(noun - verb, noun - obj), answer="verb" if tool else "noun",
                    verb_position=verb, object_position=obj)
    if kind == "crossing" or (kind == "phrase" and rng.random() < 0.25):
        word = rng.choice(list(TIMES))
        time = b.add(word, TIMES[word])
        b.heads[time - 1] = verb
    if kind == "crossing":
        that = b.add("that", "nsubj")
        clause = b.add(rng.choice(MOVES), "acl:relcl")
        b.heads[that - 1], b.heads[clause - 1] = clause, obj
    if kind == "and":
        joiner = b.add("and", "cc")
        second = b.noun_phrase(rng, rng.choice(OBJECTS), "conj")
        b.heads[joiner - 1], b.heads[second - 1] = second, obj
    b.words = ["an" if w == "a" and after[0] in "aeiou" else w for w, after in zip(b.words, b.words[1:] + ["."])]
    check_tree(b.words, b.heads, b.relations)
    return dict(words=b.words, heads=b.heads, relations=b.relations, kind=kind, case=case)


def make_data(train_size=300):
    """Training, development and test sentences share pairs; 'unseen' uses held-out pairs only."""
    held = held_out_pairs()
    every = [(v, n) for v in WASH + LOOK for n in WASH_TOOLS + LOOK_TOOLS]
    known, unseen = [p for p in every if p not in held], sorted(held)
    seen_text, splits = set(), {}
    for name, size, seed, pairs, only in [("train", train_size, 1, known, None), ("dev", 200, 2, known, None),
                                          ("test", 600, 3, known, None), ("unseen", 400, 4, unseen, "phrase")]:
        rng, rows = random.Random(seed), []
        while len(rows) < size:
            s = one_sentence(rng, pairs)
            text = " ".join(s["words"])
            if text not in seen_text and (only is None or s["kind"] == only):
                seen_text.add(text)
                rows.append(s)
        splits[name] = rows
    return splits


def read_hand_written(path="hand_written.txt"):
    rows = []
    for line in open(path, encoding="utf-8"):
        if line.strip() and not line.startswith("#"):
            parts = [item.rsplit("/", 2) for item in line.split()]
            words, heads, relations = [p[0] for p in parts], [int(p[1]) for p in parts], [p[2] for p in parts]
            check_tree(words, heads, relations)
            rows.append(dict(words=words, heads=heads, relations=relations, kind="hand", case=None))
    return rows


def attachment_right(rows, predicted_heads):
    """How often the last noun of a 'with' phrase got the right head."""
    pairs = [(s["heads"][s["case"]["position"] - 1], h[s["case"]["position"] - 1])
             for s, h in zip(rows, predicted_heads) if s["case"]]
    return sum(a == b for a, b in pairs), len(pairs)


def shortcut_table(train, tests):
    """Guess 'verb' or 'noun' from one clue, using the commoner answer for that clue in training."""
    clues = {"always the commoner answer": lambda c: 0, "last noun alone": lambda c: c["noun"],
             "verb alone": lambda c: c["verb"], "object alone": lambda c: c["object"],
             "distance alone": lambda c: c["distance"], "verb and last noun, looked up": lambda c: (c["verb"], c["noun"])}
    cases = [s["case"] for s in train if s["case"]]
    common = Counter(c["answer"] for c in cases).most_common(1)[0][0]
    table = {}
    for name, clue in clues.items():
        counts = defaultdict(Counter)
        for c in cases:
            counts[clue(c)][c["answer"]] += 1
        # On a tie, or for a clue never seen, fall back to the commoner answer overall.
        def guess(c):
            k = counts[clue(c)]
            other = "noun" if common == "verb" else "verb"
            return other if k[other] > k[common] else common
        table[name] = []
        for rows in tests:
            cs = [s["case"] for s in rows if s["case"]]
            table[name].append((sum(guess(c) == c["answer"] for c in cs), len(cs)))
    return table


def usual_distance_parser(train):
    """Whole-sentence baseline: give each word the head distance it had most often in training."""
    by_word, overall = defaultdict(Counter), Counter()
    for s in train:
        for d, (w, h) in enumerate(zip(s["words"], s["heads"]), 1):
            step = "root" if h == 0 else h - d
            by_word[w][step] += 1
            overall[step] += 1

    def parse(s):
        heads = []
        for d, w in enumerate(s["words"], 1):
            step = (by_word[w] or overall).most_common(1)[0][0]
            h = 0 if step == "root" else d + step
            heads.append(h if 0 <= h <= len(s["words"]) else 0)
        return heads
    return parse


if __name__ == "__main__":
    data = make_data()
    hand = read_hand_written()
    print("sentences:", {k: len(v) for k, v in data.items()}, "hand-written:", len(hand))
    print("test sentences with crossing arcs:", sum(has_crossing(s["heads"]) for s in data["test"]))
    train_cases = [s["case"] for s in data["train"] if s["case"]]
    print("training 'with' phrases:", len(train_cases), dict(Counter(c["answer"] for c in train_cases)))
    both = defaultdict(set)
    for c in train_cases:
        for clue in ("verb", "object", "noun"):
            both[c[clue]].add(c["answer"])
    print("verbs, objects and last nouns seen with both answers:", sum(len(v) == 2 for v in both.values()), "of", len(both))
    seen = {(c["verb"], c["noun"]) for c in train_cases}
    print("unseen-pair sentences whose pair is in training:", sum((s["case"]["verb"], s["case"]["noun"]) in seen for s in data["unseen"]))
    print()
    print(f"{'clue used to guess the attachment':36}{'test':>14}{'unseen pairs':>16}")
    for name, cells in shortcut_table(data["train"], [data["test"], data["unseen"]]).items():
        print(f"{name:36}" + "".join(f"{a:>7}/{n} {100 * a / n:3.0f}%" for a, n in cells))
    print()
    parse = usual_distance_parser(data["train"])
    nxt = lambda s: [d + 1 if d < len(s["words"]) else 0 for d in range(1, len(s["words"]) + 1)]
    for name, f in [("every word to the next word", nxt), ("each word's usual distance", parse)]:
        cells = []
        for rows in (data["test"], data["unseen"], hand):
            pred = [f(s) for s in rows]
            cells.append(attachment_scores([(s["heads"], s["relations"]) for s in rows], [(p, s["relations"]) for p, s in zip(pred, rows)])[0])
        print(f"{name:30} UAS  test {cells[0]:.1f}  unseen pairs {cells[1]:.1f}  hand-written {cells[2]:.1f}")
    print()
    for s in data["test"][:3]:
        print(" ".join(s["words"]), s["heads"])
