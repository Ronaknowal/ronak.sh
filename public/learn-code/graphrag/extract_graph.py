"""Turn the corpus into an entity graph with rule-based extraction.

GraphRAG asks a language model to read each text unit and list entities and
relationships with short descriptions. This programme replaces that model with two
inspectable pieces: a hand-labelled entity list (corpus.ENTITIES) and seven sentence
patterns. Everything it extracts can be traced to a sentence, and everything it misses
is a sentence no pattern covers.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

from corpus import CHUNKS, ENTITIES

# Patterns run on a sentence whose entity mentions are replaced by <0>, <1>, ...
# Each yields (source, predicate, target) using the mention numbers.
E = r"<(\d+)>"
PATTERNS = [
    (re.compile(rf"^{E} is the CEO of {E}$"), lambda m: [(m[1], "ceo_of", m[2])]),
    (re.compile(rf"^{E} acquired {E} in \d{{4}}$"), lambda m: [(m[1], "acquired", m[2])]),
    (re.compile(rf"^{E} founded {E}"), lambda m: [(m[1], "founded", m[2])]),
    (re.compile(rf"^{E}(?:, [^<]*,)? was founded by {E}$"), lambda m: [(m[2], "founded", m[1])]),
    (re.compile(rf"^{E} led {E}"), lambda m: [(m[1], "led", m[2])]),
    (re.compile(rf"^{E} lends to {E}"), lambda m: [(m[1], "lends_to", m[2])]),
    (re.compile(rf"^{E} partners with {E}"), lambda m: [(m[1], "partners_with", m[2])]),
    (re.compile(rf"^{E} supplies [^<]* to {E}(?: and to {E})?$"),
     lambda m: [(m[1], "supplies", t) for t in (m[2], m[3]) if t is not None]),
]

VERBS = {"ceo_of": "is CEO of", "acquired": "acquired", "founded": "founded", "led": "led",
         "lends_to": "lends to", "partners_with": "partners with", "supplies": "supplies"}

ALIASES = sorted(((alias, name) for name, (_, aliases) in ENTITIES.items() for alias in aliases),
                 key=lambda pair: -len(pair[0]))  # longest first: "Finco Labs" before "Finco"


def sentences(text):
    return [s.strip() for s in re.split(r"(?<=\.)\s+", text) if s.strip()]


def find_mentions(sentence):
    """Replace entity mentions with numbered slots; return the slotted text and the names."""
    names, out, i = [], [], 0
    while i < len(sentence):
        for alias, name in ALIASES:
            end = i + len(alias)
            if (sentence.startswith(alias, i) and (i == 0 or not sentence[i - 1].isalnum())
                    and (end == len(sentence) or not sentence[end].isalnum())):
                out.append(f"<{len(names)}>")
                names.append(name)
                i = end
                break
        else:
            out.append(sentence[i])
            i += 1
    return "".join(out).rstrip("."), names


def extract(chunks):
    """Element instances: (entity, sentence, chunk) mentions and (relation, sentence, chunk) triples."""
    mentions, triples = [], []
    for chunk_id, text in chunks.items():
        for sentence in sentences(text):
            slotted, names = find_mentions(sentence)
            for name in names:
                mentions.append((name, sentence, chunk_id))
            for pattern, emit in PATTERNS:
                match = pattern.match(slotted)
                if match:
                    for s, predicate, t in emit(match):
                        triples.append((names[int(s)], predicate, names[int(t)], sentence, chunk_id))
                    break
    return mentions, triples


def build_graph(chunks):
    """Merge element instances into nodes and edges, as GraphRAG does by exact title."""
    mentions, triples = extract(chunks)
    entity_text, entity_units = defaultdict(list), defaultdict(list)
    for name, sentence, chunk_id in mentions:
        if sentence not in entity_text[name]:
            entity_text[name].append(sentence)
        if chunk_id not in entity_units[name]:
            entity_units[name].append(chunk_id)
    edges = {}
    for source, predicate, target, sentence, chunk_id in triples:
        edge = edges.setdefault((source, predicate, target), {
            "source": source, "predicate": predicate, "target": target,
            "phrase": f"{source} {VERBS[predicate]} {target}",
            "sources": [], "text_units": [], "weight": 0})
        edge["weight"] += 1  # repeated extractions of one relationship raise its weight
        edge["sources"].append(sentence)
        edge["text_units"].append(chunk_id)
    degree, facts = defaultdict(int), defaultdict(list)
    for edge in edges.values():
        for name in (edge["source"], edge["target"]):
            degree[name] += 1
            facts[name].append(edge["phrase"])
    # Element summary: a short description per entity. GraphRAG asks a model to merge the
    # descriptions it extracted; here a template lists the entity's relationships, or
    # keeps its sentence when no relationship was extracted.
    entities = [{"title": name, "type": ENTITIES[name][0],
                 "description": "; ".join(facts[name]) if facts[name] else " ".join(entity_text[name]),
                 "text_units": entity_units[name], "degree": degree[name]}
                for name in ENTITIES if name in entity_units]
    return {"entities": entities, "relationships": list(edges.values()), "chunks": chunks}


def main(out_dir="results"):
    graph = build_graph(CHUNKS)
    Path(out_dir).mkdir(exist_ok=True)
    Path(out_dir, "graph.json").write_text(json.dumps(graph, indent=1), encoding="utf-8")
    covered = {u for r in graph["relationships"] for u in r["text_units"]}
    print(f"{len(CHUNKS)} text units -> {len(graph['entities'])} entities, "
          f"{len(graph['relationships'])} relationships")
    for r in graph["relationships"]:
        print(f"  {r['source']:<13} {r['predicate']:<13} {r['target']:<13} "
              f"weight {r['weight']}  from {','.join(r['text_units'])}")
    print("isolated entities:", [e["title"] for e in graph["entities"] if e["degree"] == 0])
    print("text units with no relationship:", [c for c in CHUNKS if c not in covered])


if __name__ == "__main__":
    main(*sys.argv[1:])
