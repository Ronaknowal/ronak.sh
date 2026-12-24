"""The same route with ready-made parts: find the names, make a list, compare texts, link or refuse."""
from sentence_transformers import CrossEncoder
from transformers import pipeline

from archive import ShortLists, read_entries

text = "Orla Tasker brought the Linnet in on Friday. Tasker & Daughters took the hull. Ned Tasker painted the rail."
entries = read_entries()
lists = ShortLists(entries)
find = pipeline("token-classification", "dslim/bert-base-NER", aggregation_strategy="first", device="cpu")
compare = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2", device="cpu")

for name in find(text):
    if name["entity_group"] == "MISC":
        continue
    words = text[name["start"]:name["end"]]
    ids = lists(words, 3)
    pairs = [(f"{words}. {text}", f"{entries[i].title}. {entries[i].description}") for i in ids]
    scores = compare.predict(pairs) if pairs else []
    print(words, name["entity_group"])
    for i, score in zip(ids, scores):
        print(f"   {entries[i].title:20} {score:6.2f}")
