"""A tracker made of patterns. It reads one user turn and the question before it."""
import re

from booking import SLOTS, VALUES
from simulator import ASK, DAY, NUMBER

DIGIT = {word: n for n, word in NUMBER.items()}
N = r"(one|two|three|four|five|six|seven|eight|nine|\d)"
AREA = {"centre": "centre|middle|central", "riverside": "river|water", "station": "station|train|rail"}
FOOD = {"italian": "italian|pizza|pasta", "indian": "indian|curry", "thai": "thai", "vegetarian": "veg"}
TIME = [                                                    # pattern, minutes
    (rf"\bhalf (?:past )?{N}\b", "30"),
    (rf"\b{N}(?: |\.|:)(?:thirty|30)(?:pm)?\b", "30"),
    (rf"\b{N}(?: o'clock| ?pm)\b", "00"),
    (rf"\b(?:at|around|about) {N}\b(?!\.|:| thirty)", "00"),
]
PEOPLE = rf"\b(?:for|are|be) {N}\b(?! ?pm| o')|\b{N} (?:people|of us)\b"
NO_PREFERENCE = r"don't mind|don't care|dont care|matter|no preference|anything|whatever|\bany\b"


def number(text):
    return DIGIT.get(text) or int(text)


def track(system, user):
    """Return the slots that change at this turn. The last mention of a slot wins."""
    text, update = user.lower(), {}
    days = [day for word in re.findall(r"[a-z]+", text) for day, name in DAY.items() if name.lower() == word]
    if days:
        update["day"] = days[-1]
    for slot, patterns in (("area", AREA), ("food", FOOD)):
        hits = [(m.start(), value) for value, pattern in patterns.items() for m in re.finditer(pattern, text)]
        if hits:
            update[slot] = max(hits)[1]

    times = [(m.start(), m[0]) for m in re.finditer(r"\b\d\d:\d\d\b", text)]
    times += [(m.start(), f"{number(m[1]) + 12}:{minutes}") for pattern, minutes in TIME for m in re.finditer(pattern, text)]
    bare = re.findall(rf"\b{N}\b", text)
    if not times and "time" in system and bare:             # "Eight." means a time only after this question
        times = [(0, f"{number(bare[-1]) + 12}:00")]
    if times:
        update["time"] = max(times)[1]

    people = [a or b for a, b in re.findall(PEOPLE, text)]
    if not people and "How many" in system and bare:
        people = [bare[-1]]
    if people:
        update["people"] = number(people[-1])

    if re.search(NO_PREFERENCE, text):
        for slot in SLOTS:
            if system == ASK[slot]:
                update.setdefault(slot, "any")
    return {slot: value for slot, value in update.items() if value == "any" or value in VALUES[slot]}
