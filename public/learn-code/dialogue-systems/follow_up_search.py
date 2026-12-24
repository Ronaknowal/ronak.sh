"""Search 24 facts with a follow-up question, written four ways."""
import json
import os
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
from sentence_transformers import SentenceTransformer

places = json.loads((Path(__file__).parent / "facts.json").read_text(encoding="utf-8"))
facts = [(place, kind, f"The {place} {text}.") for place, kinds in places.items() for kind, text in kinds.items()]
QUESTIONS = [("entrance", "Is it step-free?"), ("entrance", "Could my gran get in with her wheelchair?"),
             ("late", "What happens if we're running late?"), ("dogs", "Can I bring the dog?"),
             ("gluten", "One of us is coeliac. Will that be a problem?"), ("parking", "Where do we leave the car?"),
             ("cancel", "And if we have to call it off?"), ("late", "How long will they keep it for us?")]
names = list(places)
one_place = {place: [f"The {place} has a table for five on Thursday at 19:30. Shall I book it?"] for place in names}
after_switch = {place: [f"The {names[(i + 1) % 4]} has a table on Thursday at 19:30.",
                        "Do they do vegetarian food? Is there anywhere else?",
                        f"Yes. The {place} is free as well."] for i, place in enumerate(names)}
SEARCHES = {
    "last turn only": lambda place, history, question: question,
    "whole history": lambda place, history, question: " ".join(history + [question]),
    "name from the state": lambda place, history, question: f"{place}: {question}",
}

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", device="cpu")
embed = lambda texts: model.encode(texts, normalize_embeddings=True)
fact_vectors = embed([text for *_, text in facts])


def restaurants_right(histories, kind, question, make_text, same_place=False):
    """For how many of the four restaurants is the first result the right fact? Also count the right kind of fact."""
    similarity = embed([make_text(place, histories[place], question) for place in names]) @ fact_vectors.T
    right = right_kind = 0
    for row, place in zip(similarity, names):
        allowed = [j for j, fact in enumerate(facts) if fact[0] == place or not same_place]
        found = facts[max(allowed, key=lambda j: row[j])]
        right += found[:2] == (place, kind)
        right_kind += found[1] == kind
    return right, right_kind


for title, histories, questions in (("ONE RESTAURANT DISCUSSED", one_place, QUESTIONS), ("AFTER A SWITCH", after_switch, QUESTIONS[:6])):
    print(f"{title}: restaurants (of 4) for which the first result is the right fact")
    ways = list(SEARCHES.items()) + [("last turn, that restaurant's facts", SEARCHES["last turn only"])]
    for name, make_text in ways:
        rows = [restaurants_right(histories, kind, q, make_text, name.startswith("last turn, ")) for kind, q in questions]
        counts = [right for right, _ in rows]
        print(f"  {name:<36}{' '.join(map(str, counts))}   all four right: {counts.count(4)} of {len(rows)} wordings;"
              f" right kind {sum(k for _, k in rows)}/{4 * len(rows)}")
print("wordings, in order:")
for i, (_, question) in enumerate(QUESTIONS, 1):
    print(f"  {i} {question}")
