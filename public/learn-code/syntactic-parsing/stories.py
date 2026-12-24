"""Make short stories with known mentions and entities, and prove each pronoun has one answer.

Entities are people (named by occupation), a food and a container. The rule for a pronoun:
the text before it, plus what is said about it, must leave exactly one possible entity.
The rule is checked by a separate reader that sees the story, not the generator's choices.
"""
import random
from collections import Counter

ROLES = ["nurse", "pilot", "farmer", "teacher", "baker", "engineer", "lawyer", "driver", "painter", "student"]
FOODS = ["melon", "loaf", "cake", "apple", "pie"]
BOXES = ["drawer", "cupboard", "suitcase", "cabinet", "locker"]
FOOD_SAYS = ["was delicious", "smelled sweet", "tasted good", "was fresh"]
BOX_SAYS = ["was locked", "had a broken hinge", "was made of wood", "would not close"]
PERSON_SAYS = ["was tired", "felt hungry", "laughed", "sat down"]
ARRIVES = ["came in", "was watching", "opened the door"]
OWN = {"she": "her", "he": "his"}


def one_story(rng):
    """Returns words, and mentions as (first, last, entity) with both ends included."""
    words, mentions = [], []

    def say(text, entity=None):
        start = len(words)
        words.extend(text.split())
        if entity:
            mentions.append((start, len(words) - 1, entity))

    people = dict(zip("PQ", rng.sample(ROLES, 2)))
    pronoun = {"P": rng.choice(["she", "he"])}
    pronoun["Q"] = rng.choice(["she", "he"])
    food, box = rng.choice(FOODS), rng.choice(BOXES)
    shown = set()                                  # people whose pronoun the text has shown

    def raises_hand(who):                          # "her" can only be the one whose hand it is
        say("the " + people[who], who); say("raised"); say(OWN[pronoun[who]], who); say("hand .")
        shown.add(who)

    say("a " + people["P"], "P"); say("put"); say("a " + food, "F"); say("in"); say("a " + box, "B"); say(".")
    two = rng.random() < 0.6
    if rng.random() < 0.6:
        raises_hand("P")
    if two:
        say("a " + people["Q"], "Q"); say(rng.choice(ARRIVES) + " .")
        if rng.random() < 0.6:
            raises_hand("Q")
    for _ in range(rng.choice([2, 3])):
        if rng.random() < 0.45:
            who = rng.choice("FB")
            noun, says = (food, FOOD_SAYS) if who == "F" else (box, BOX_SAYS)
            say(rng.choice(["it", "it", "the " + noun]), who); say(rng.choice(says) + " .")
        else:
            who = rng.choice("PQ") if two else "P"
            other = "Q" if who == "P" else "P"
            clear = not two or (other in shown and pronoun[other] != pronoun[who])
            if clear and rng.random() < 0.7:
                say(pronoun[who], who); shown.add(who)
            else:
                say("the " + people[who], who)
            say(rng.choice(PERSON_SAYS) + " .")
    words = ["an" if w == "a" and after[0] in "aeiou" else w for w, after in zip(words, words[1:] + ["."])]
    words = [w.capitalize() if i == 0 or words[i - 1] == "." else w for i, w in enumerate(words)]
    return dict(words=words, mentions=sorted(mentions))


def check_pronouns(story):
    """Work out every pronoun from the text alone. Returns the number checked; raises if one is unclear."""
    words = [w.lower() for w in story["words"]]
    entity_at = {(a, b): e for a, b, e in story["mentions"]}
    known = {}                                     # entity -> set of facts read so far
    checked = 0
    for (a, b), entity in sorted(entity_at.items()):
        word = words[b]
        rest = " ".join(words[b + 1:words.index(".", b)])
        if word in ("she", "he"):
            possible = [e for e, f in known.items() if f["kind"] == "person" and f["pronoun"] in (None, word)]
        elif word in ("her", "his"):               # the person who raised a hand in this sentence
            possible = [entity_at[a - 3, a - 2]] if words[a - 1] == "raised" else []
            word = "she" if word == "her" else "he"
        elif word == "it":
            kind = "food" if rest in FOOD_SAYS else "box" if rest in BOX_SAYS else None
            possible = [e for e, f in known.items() if f["kind"] == kind]
        else:
            kind = "person" if word in ROLES else "food" if word in FOODS else "box"
            known.setdefault(entity, dict(kind=kind, pronoun=None))
            continue
        if possible != [entity]:
            raise ValueError(f"{' '.join(story['words'])}: '{word}' could be {possible}, labelled {entity}")
        if word != "it":
            known[entity]["pronoun"] = word
        checked += 1
    return checked


def make_stories(train_size=400):
    seen, splits = set(), {}
    for name, size, seed in [("train", train_size, 1), ("dev", 100, 2), ("test", 300, 3)]:
        rng, rows = random.Random(seed), []
        while len(rows) < size:
            s = one_story(rng)
            text = " ".join(s["words"])
            if text not in seen:
                seen.add(text)
                check_pronouns(s)
                rows.append(s)
        splits[name] = rows
    return splits


# [1 ... ] marks a mention of entity 1. Written for this lesson and labelled by hand.
HAND_WRITTEN = """[1 Mia] bought [2 a lamp] . [2 The lamp] was cheap , but [2 it] broke .
[1 The council] refused [2 the permit] . [1 It] said [2 the permit] was incomplete .
[1 Two boats] left at dawn . [1 They] returned with [2 a net] . [2 It] was empty .
It was cold . [1 Omar] lit [2 the stove] . [1 He] sat beside [2 it] .
[1 A chef] tasted [2 the soup] . [2 It] was salty . [1 She] added water .
[1 The museum] sold [2 a painting] . [2 The painting] was a copy . [1 The museum] did not know .
[1 Ravi] put [2 the letter] in [3 a box] . [3 The box] was full . [1 He] tore up [2 the letter] .
[1 The company] hired [2 Lena] . [2 She] started on Monday . [1 The company] paid [2 her] well .
[1 A dog] followed [2 the postman] . [2 He] gave [1 it] a biscuit .
[1 The teacher] read [2 a story] . [2 It] was long . [1 The teacher] stopped ."""


def read_hand_written():
    rows = []
    for line in HAND_WRITTEN.split("\n"):
        words, mentions, start = [], [], None
        for item in line.split():
            if item.startswith("["):
                start = (len(words), item[1:])
                continue
            words.append(item.rstrip("]"))
            if item.endswith("]"):
                mentions.append((start[0], len(words) - 1, start[1]))
        rows.append(dict(words=words, mentions=mentions))
    return rows


def simple_rule(story):
    """Same last word as an earlier mention; a pronoun takes the nearest person or the nearest thing."""
    words, spans = [w.lower() for w in story["words"]], [(a, b) for a, b, _ in story["mentions"]]
    people = set(ROLES) | {"she", "he", "her", "his"}
    answer = []
    for j, (_, b) in enumerate(spans):
        w = words[b]
        if w in ("she", "he", "her", "his", "him", "it"):
            fits = [i for i in range(j) if (words[spans[i][1]] in people) == (w != "it")]
        else:
            fits = [i for i in range(j) if words[spans[i][1]] == w]
        answer.append(fits[-1] if fits else None)
    return answer


def grade(rows, answers):
    """Count right choices, separately for first mentions (should be new) and later ones."""
    out = dict(first=[0, 0], later=[0, 0])
    for s, chosen in zip(rows, answers):
        entity = [e for _, _, e in s["mentions"]]
        for j, i in enumerate(chosen):
            group = out["later" if entity[j] in entity[:j] else "first"]
            group[1] += 1
            group[0] += (i is not None and entity[i] == entity[j]) if entity[j] in entity[:j] else i is None
    return out


if __name__ == "__main__":
    data = make_stories()
    print("stories:", {k: len(v) for k, v in data.items()})
    print("pronouns checked, all with exactly one answer:", {k: sum(check_pronouns(s) for s in v) for k, v in data.items()})
    bad = dict(words="A student put a cake in a locker . A pilot was watching . She sat down .".split(),
               mentions=[(0, 1, "P"), (3, 4, "F"), (6, 7, "B"), (9, 10, "Q"), (14, 14, "Q")])
    try:
        check_pronouns(bad)
    except ValueError as error:
        print("the check refuses an unclear story:", error)
    hand = read_hand_written()
    rules = [("nearest earlier mention", lambda s: [j - 1 if j else None for j in range(len(s["mentions"]))]),
             ("always a new entity", lambda s: [None] * len(s["mentions"])), ("simple rule", simple_rule)]
    print(f"\n{'rule':26}{'first mentions':>18}{'later mentions':>18}")
    for name, f in rules:
        g = grade(data["test"], [f(s) for s in data["test"]])
        print(f"{name:26}" + "".join(f"{a:>7}/{n} {100 * a / n:4.0f}%" for a, n in g.values()))
    kinds = Counter()
    for s in data["test"]:
        for (_, b, e), i in zip(s["mentions"], simple_rule(s)):
            w = s["words"][b].lower()
            if w in ("she", "he", "it"):
                kinds[w, i is not None and s["mentions"][i][2] == e] += 1
    print("simple rule on it / he / she:", {w: f"{kinds[w, True]}/{kinds[w, True] + kinds[w, False]}" for w in ("it", "he", "she")})
    for s in data["test"][:3]:
        print(" ", " ".join(s["words"]))
