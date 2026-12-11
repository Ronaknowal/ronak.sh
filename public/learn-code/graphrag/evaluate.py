"""Compare the retrievers on the five questions by evidence coverage and cost.

Coverage asks whether the hand-labelled evidence (a sentence, or the relationship
extracted from it) is inside the context a method builds. It measures retrieval, not
answers: no language model reads the contexts here.
"""
import json
import sys
from pathlib import Path

from agent_loop import run
from corpus import QUESTIONS
from graph_search import chunk_search, covered, global_search, local_search, reports
from retrieval import words

BUDGETS = range(20, 201, 10)


def smallest_budget(build, question, graph):
    """The smallest word budget at which a method's context holds all of the evidence."""
    for budget in BUDGETS:
        if len(covered(graph, question, build(budget))) == len(question["evidence"]):
            return budget
    return None


def main(results="results"):
    graph = json.loads(Path(results, "graph.json").read_text(encoding="utf-8"))
    levels = json.loads(Path(results, "communities.json").read_text(encoding="utf-8"))["hierarchy"]
    leaf = reports(graph, levels[-1], len(levels) - 1)
    root = reports(graph, levels[0], 0)
    rows = []
    print(f"{'question':<9} {'kind':<15} {'chunk':>6} {'local':>6} {'global':>6}   agent loop (4 steps)")
    for q in QUESTIONS:
        def chunks(b):
            return chunk_search(graph, q["text"], b)

        def local(b):
            ctx = local_search(graph, leaf, q["text"], b)
            return ctx["community"] + ctx["local"] + ctx["text_units"]

        def overall(b):
            return global_search(root, q["text"], b)["context"]

        need = [smallest_budget(f, q, graph) for f in (chunks, local, overall)]
        agent = run(q["text"], 4, True)
        found = covered(graph, q, [graph["chunks"][c] for c in agent["kept"]])
        note = (f"{len(found)}/{len(q['evidence'])} evidence, {len(agent['trace'])} steps, "
                f"answered {agent['answered']}")
        print(f"{q['id']:<9} {q['kind']:<15} " + " ".join(f"{n if n else '>200':>6}" for n in need)
              + f"   {note}")
        rows.append({"question": q["id"], "kind": q["kind"], "chunk": need[0], "local": need[1],
                     "global": need[2], "agent_evidence": len(found), "agent_steps": len(agent["trace"]),
                     "agent_answered": agent["answered"]})
    print("\nnumbers: smallest context, in words, that holds all the evidence (budgets 20 to 200, step 10)")
    print(f"global search first reads all {len(root)} level-0 reports "
          f"({sum(words(r['text']) for r in root)} words) in its map step")
    Path(results, "evaluation.json").write_text(json.dumps(rows, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
