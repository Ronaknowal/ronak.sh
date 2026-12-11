"""Community reports, chunk search, local search and global search over the entity graph.

The reports and the global-search ratings are written by fixed rules, not a language
model, so the programme can show exactly which facts each method places in a context.
Budgets count words.
"""
import json
import sys
from pathlib import Path

from corpus import QUESTIONS
from retrieval import TfIdf, terms, words


def reports(graph, communities, level):
    """One report per community: members, then every relationship touching a member."""
    out = []
    for i, members in enumerate(communities):
        inside = set(members)
        facts = []
        for r in graph["relationships"]:
            if r["source"] in inside or r["target"] in inside:
                facts.append(r["phrase"])
        out.append({"id": f"{level}.{i}", "members": members,
                    "text": f"Community {level}.{i}: {', '.join(members)}. " + "; ".join(facts) + ".",
                    "facts": facts})
    return out


def fill(rows, budget):
    """Take rows in order while their words fit the budget; stop at the first that does not."""
    taken, used = [], 0
    for row in rows:
        if used + words(row) > budget:
            break
        taken.append(row)
        used += words(row)
    return taken


def chunk_search(graph, query, budget):
    """Baseline: whole text units in order of TF-IDF similarity to the question."""
    ranked = TfIdf(graph["chunks"]).rank(query)
    return fill([graph["chunks"][c] for c, _ in ranked], budget)


def local_search(graph, community_reports, query, budget, top_k=3,
                 community_prop=0.15, text_unit_prop=0.5):
    """Entities similar to the question, then reports, relationships and text units around them.

    The budget split and the orderings follow GraphRAG's local-search context builder.
    """
    entities = {e["title"]: e for e in graph["entities"]}
    ranked = TfIdf({t: f"{t}. {e['description']}" for t, e in entities.items()}).rank(query)
    chosen = [t for t, _ in ranked[:top_k]]
    picked = set(chosen)

    matches = [(sum(m in picked for m in r["members"]), r) for r in community_reports]
    community_rows = [r["text"] for n, r in sorted(matches, key=lambda x: (-x[0], -len(x[1]["members"])))
                      if n > 0]

    entity_rows = [f"{t}: {entities[t]['description']}" for t in chosen]
    rels = [r for r in graph["relationships"] if r["source"] in picked or r["target"] in picked]
    inside = [r for r in rels if r["source"] in picked and r["target"] in picked]
    outside = [r for r in rels if r not in inside]
    links = {}
    for r in outside:
        other = r["target"] if r["source"] in picked else r["source"]
        links[other] = links.get(other, 0) + 1
    outside.sort(key=lambda r: (-links[r["target"] if r["source"] in picked else r["source"]],
                                -r["weight"]))
    relation_rows = [r["phrase"] for r in inside + outside]

    units, seen = [], set()
    for order, t in enumerate(chosen):
        mine = [r for r in graph["relationships"] if t in (r["source"], r["target"])]
        for unit in entities[t]["text_units"]:
            if unit not in seen:
                seen.add(unit)
                units.append((order, -sum(unit in r["text_units"] for r in mine), unit))
    unit_rows = [graph["chunks"][u] for _, _, u in sorted(units)]

    community_budget = int(budget * community_prop)
    text_budget = int(budget * text_unit_prop)
    local_budget = budget - community_budget - text_budget
    return {"entities": chosen,
            "community": fill(community_rows, community_budget),
            "local": fill(entity_rows + relation_rows, local_budget),
            "text_units": fill(unit_rows, text_budget)}


def global_search(community_reports, query, budget):
    """Map: rate every fact of every report. Reduce: keep the best-rated facts that fit.

    The rating is the share of question terms a fact contains (0 to 100), a fixed rule
    standing in for the language model's helpfulness score. Facts rated 0 are dropped.
    """
    q = set(terms(query))
    points = []
    for report in community_reports:          # one map call per report
        for fact in report["facts"]:
            score = round(100 * len(q & set(terms(fact))) / len(q))
            if score > 0:
                points.append((score, report["id"], fact))
    points.sort(key=lambda p: -p[0])           # stable: ties keep report order
    unique = []
    for score, rid, fact in points:
        if fact not in [u[2] for u in unique]:
            unique.append((score, rid, fact))
    kept = fill([p[2] for p in unique], budget)
    return {"map_calls": len(community_reports),
            "map_words": sum(words(r["text"]) for r in community_reports),
            "points": unique, "context": kept}


def covered(graph, question, context_rows):
    """Evidence text units whose fact is in the context, as its sentence or its relationship."""
    text = " ".join(context_rows)
    found = []
    for chunk, sentence in question["evidence"].items():
        phrases = [r["phrase"] for r in graph["relationships"] if sentence in r["sources"]]
        if sentence in text or any(p in text for p in phrases):
            found.append(chunk)
    return found


def main(results="results", budget="60"):
    budget = int(budget)
    graph = json.loads(Path(results, "graph.json").read_text(encoding="utf-8"))
    levels = json.loads(Path(results, "communities.json").read_text(encoding="utf-8"))["hierarchy"]
    level_reports = [reports(graph, parts, i) for i, parts in enumerate(levels)]
    for r in level_reports[-1]:
        print(f"report {r['id']} ({words(r['text'])} words): {r['text']}")
    print(f"\ncontext budget {budget} words")
    for q in QUESTIONS:
        chunks = chunk_search(graph, q["text"], budget)
        local = local_search(graph, level_reports[-1], q["text"], budget)
        rows = local["community"] + local["local"] + local["text_units"]
        print(f"\n{q['id']}: {q['text']}")
        print(f"  chunk search  evidence {covered(graph, q, chunks)} of {list(q['evidence'])}")
        print(f"  local search  entities {local['entities']} evidence {covered(graph, q, rows)}")
        print(f"     words: reports {sum(map(words, local['community']))}, "
              f"entities+relations {sum(map(words, local['local']))}, "
              f"text units {sum(map(words, local['text_units']))}")
    g = global_search(level_reports[0], "Which banks lend to which companies?", budget)
    print(f"\nglobal search over {g['map_calls']} level-0 reports ({g['map_words']} words read in the map step)")
    for score, rid, fact in g["points"]:
        print(f"  {score:>3}  report {rid}  {fact}")
    print("reduce context:", g["context"])


if __name__ == "__main__":
    main(*sys.argv[1:])
