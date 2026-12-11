"""An iterative retrieval loop driven by a fixed, scripted policy.

Agentic RAG lets a model decide what to retrieve next. Here every decision is a
written rule, so the loop is reproducible and each step can be inspected:

  decompose the question into sub-questions (templates)
  repeat until answered or out of steps:
      retrieve the best unseen text unit for the current sub-question
      grade it: correct / ambiguous / incorrect   (a rule-based evaluator, as in CRAG)
      correct   -> record the answer and move to the next sub-question
      ambiguous -> keep the text as evidence and retrieve again
      incorrect -> discard it and retrieve again
"""
import re
import sys

from corpus import CHUNKS, QUESTIONS
from extract_graph import extract
from retrieval import TfIdf, terms, words

# Each template: question pattern -> sub-questions (query, predicate, which argument is known).
# "?" in a query is filled with the previous sub-question's answer.
TEMPLATES = [
    (r"^Who founded the company that (.+) acquired\?$",
     [("{0} acquired", "acquired", "source"), ("founded ?", "founded", "target")]),
    (r"^Which bank lends to the company that acquired (.+)\?$",
     [("acquired {0}", "acquired", "target"), ("lends to ?", "lends_to", "target")]),
    (r"^Who is the CEO of (.+)\?$", [("CEO of {0}", "ceo_of", "target")]),
    (r"^Who checks the accounts of (.+)\?$", [("accounts of {0} checked", "checks", "target")]),
]


def decompose(question):
    for pattern, steps in TEMPLATES:
        m = re.match(pattern, question)
        if m:
            return [(q.format(*m.groups()), pred, known) for q, pred, known in steps], m.group(1)
    return [(question, None, None)], None


def grade(chunk_id, known_entity, predicate, side, query, check_entity=True):
    """Return (verdict, answer). Correct needs an extracted relationship that answers the step.

    With check_entity=False the grader accepts any relationship of the right kind, even
    one about a different entity: the unchecked loop used for comparison.
    """
    mentions, triples = extract({chunk_id: CHUNKS[chunk_id]})
    for source, pred, target, _, _ in triples:
        if pred == predicate and (not check_entity
                                  or (source if side == "source" else target) == known_entity):
            return "correct", target if side == "source" else source
    named = {name for name, _, _ in mentions}
    keywords = set(terms(query)) - set(terms(known_entity or ""))
    if known_entity in named and keywords & set(terms(CHUNKS[chunk_id])):
        return "ambiguous", None
    return "incorrect", None


def run(question, max_steps=4, stop_when_answered=True, check_entity=True):
    plan, entity = decompose(question)
    index = TfIdf(CHUNKS)
    trace, kept, seen, answers = [], [], set(), []
    step = 0
    while step < max_steps:
        done = len(answers) == len(plan)
        if done and stop_when_answered:
            break
        current = min(len(answers), len(plan) - 1)
        query, predicate, side = plan[current]
        known = answers[current - 1] if current > 0 else entity
        if current > 0:
            query = query.replace("?", known)
        chunk = next(c for c, _ in index.rank(query) if c not in seen)
        seen.add(chunk)
        verdict, answer = grade(chunk, known, predicate, side, query, check_entity)
        step += 1
        if verdict in ("correct", "ambiguous"):
            kept.append(chunk)
        if verdict == "correct" and not done:
            answers.append(answer)
        trace.append({"step": step, "query": query, "chunk": chunk, "verdict": verdict, "answer": answer})
    return {"plan": [p[0] for p in plan], "trace": trace, "answers": answers,
            "answered": len(answers) == len(plan), "kept": kept,
            "context_words": sum(words(CHUNKS[c]) for c in kept),
            "read_words": sum(words(CHUNKS[t["chunk"]]) for t in trace)}


def main(max_steps="4"):
    for q in QUESTIONS:
        if q["kind"] == "aggregation":
            continue
        for stop, check in ((True, True), (False, True), (True, False)):
            r = run(q["text"], int(max_steps), stop, check)
            label = ("stop when answered" if stop else "use every step") +                 ("" if check else ", entity not checked")
            print(f"\n{q['text']}  [{label}, at most {max_steps} steps]")
            for t in r["trace"]:
                print(f"  {t['step']}. {t['query']!r:<28} -> {t['chunk']} {t['verdict']:<9} {t['answer'] or ''}")
            print(f"  answers {r['answers']}  answered {r['answered']}  kept {r['kept']} "
                  f"({r['context_words']} words); graded {r['read_words']} words")


if __name__ == "__main__":
    main(*sys.argv[1:])
