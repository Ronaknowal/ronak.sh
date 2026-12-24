"""Checks. Run:  python test_graph.py"""
import random
from datetime import date, timedelta

from build_graph import (DAY, FIRST, LAST, Unreadable, add_texts, holds_on, load, new_store, parse_day, ranges, read_phrase,
                         readings, relink, remove_text, split_stays, stored_claims, usable)
from builds import BUILDS, ask, evidence, prepare

D = date.fromisoformat
schema, texts, raw = load("schema.json"), load("texts.jsonl"), load("claims.jsonl")
claims, _ = prepare()


def refuses(call, *args, error=Unreadable):
    try:
        call(*args)
    except error:
        return True
    raise AssertionError(f"accepted {args!r}")


def phrases():
    t = D("2024-03-13")
    cases = [("in", "2019", t, "start", "2019-01-01", "2020-01-01"), ("since", "2019", t, "start", "2019-01-01", "2020-01-01"),
             ("since", "2024-04-01", t, "start", "2024-04-01", "2024-04-02"), ("in", "2023-12", t, "start", "2023-12-01", "2024-01-01"),
             ("last week", None, t, "start", "2024-03-04", "2024-03-11"), ("last week", None, D("2024-03-11"), "start", "2024-03-04", "2024-03-11"),
             ("last month", None, D("2025-01-31"), "start", "2024-12-01", "2025-01-01"),
             ("until", "2024-03", t, "end", "2024-03-02", "2024-04-02"), ("until", "2024-03-01", t, "end", "2024-03-01", "2024-03-03"),
             ("moved last week", None, D("2024-06-11"), "end", "2024-06-03", "2024-06-10")]
    for form, when, day, kind, low, high in cases:
        assert read_phrase(form, when, day) == (kind, D(low), D(high)), (form, when)
    assert read_phrase("former", None, t) == ("end", FIRST, t + DAY)
    for bad in ("", None, 2019, "19", "2024-13", "2024-02-30", "2024-3-1", "spring", "2024-03-01; DROP TABLE claim", "0000", "9999",
                "٢٠٢٤", ["2024"], True):
        refuses(read_phrase, "in", bad, t)
    for form in ("", None, "recently", "IN", 3, ["in"]):
        refuses(read_phrase, form, "2024", t)
    refuses(read_phrase, "last week", None, None)
    refuses(read_phrase, "former", None, None)
    refuses(read_phrase, "last week", "2024", t)
    one = lambda says, s=None, e=None, day=t: ranges({"says": says, "start": s, "end": e}, day)
    phrase = lambda f, w=None: {"form": f, "when": w}
    refuses(one, "holds", phrase("in", "2025"))                              # starts after the text
    refuses(one, "ended", phrase("in", "2024"), phrase("until", "2023"))     # ends before it starts
    refuses(one, "holds", None, None, None)                                  # plain present, no text date
    refuses(one, "ended")
    refuses(one, "rumoured")
    refuses(one, "holds", phrase("until", "2023"))                           # an end phrase in the start slot
    assert one("holds", phrase("in", "2024"))[1] == t + DAY                  # cut at the text's day


def brute(r, day):
    """Try every start and end that a small range allows."""
    states = {a <= day < b for a in span(r[0], r[1]) for b in span(r[2], r[3]) if a < b}
    return "certain" if states == {True} else "no" if states == {False} else "possible"


def span(a, b):
    return [a + k * DAY for k in range((b - a).days)]


def day_rule():
    rng, base = random.Random(5), D("2024-01-01")
    for _ in range(400):
        a, c = rng.randrange(8), rng.randrange(8)
        r = tuple(base + k * DAY for k in (a, a + rng.randint(1, 6), a + c + 1, a + c + 1 + rng.randint(1, 6)))
        if r[1] > r[2]:            # the stored ranges of one reading always allow every start with some end
            continue
        for k in range(-2, 26):
            assert holds_on(r, base + k * DAY) == brute(r, base + k * DAY), (r, k)


def opening():
    bank = lambda day, build="ranges": ask(build, claims, schema, {"kind": "yesno", "first": "chen-data", "relation": "works_for",
                                                                    "second": "northwind", "day": day})[0]["answer"]
    assert [bank(d) for d in ("2024-03-01", "2024-03-20", "2024-04-01", "2024-04-20", "2024-04-21", "2025-09-01", "2025-09-02")] == \
        ["no", "disputed", "yes", "yes", "not stated", "not stated", "no"]
    early = [c for c in claims if c["day"] <= D("2024-04-20")]
    assert ask("ranges", early, schema, {"kind": "yesno", "first": "chen-data", "relation": "works_for", "second": "northwind",
                                          "day": "2030-01-01"})[0]["answer"] == "not stated"     # silence ends nothing


def stays():
    def make(i, day, says, s=None, e=None):
        c = {"id": i, "text": i, "says": says, "start": s, "end": e, "day": D(day), "repeats": None}
        return {**c, "r": ranges(c, c["day"])}
    p = lambda f, w=None: {"form": f, "when": w}
    back = [make("a", "2020-05-01", "holds"), make("b", "2021-05-01", "ended", None, p("until", "2020")),
            make("c", "2023-05-01", "holds", p("since", "2022"))]
    assert [len(x) for x in split_stays(back)] == [2, 1]
    clash = [make("a", "2020-05-01", "ended", None, p("former")), make("b", "2021-05-01", "holds")]
    assert len(split_stays(clash)) == 1 and len(readings(clash)) == 2         # ended, yet stated later: disputed, not a return


def store():
    def dump(db):
        return [db.execute(f"SELECT * FROM {t} ORDER BY 1, 2, 3" if t != "fact_claim" else "SELECT * FROM fact_claim ORDER BY 1, 2")
                .fetchall() for t in ("source", "claim", "link", "fact", "fact_claim")]
    def fresh(tx=texts, cl=raw):
        db = new_store()
        add_texts(db, tx, cl, schema)
        return db
    first = dump(fresh())
    rng = random.Random(3)
    for _ in range(5):
        assert dump(fresh(rng.sample(texts, len(texts)), rng.sample(raw, len(raw)))) == first     # order does not matter
    db = fresh()
    add_texts(db, texts, raw, schema)
    assert dump(db) == first                                                                       # twice changes nothing
    for t in texts:                                                                                # out, and only its claims
        db = fresh()
        remove_text(db, t["id"], schema)
        assert dump(db) == dump(fresh([x for x in texts if x["id"] != t["id"]], [c for c in raw if c["text"] != t["id"]]))
    db = fresh()
    c = next(c["id"] for c in raw if c["text"] == "d6")
    relink(db, c, "first", "chen-data", schema)
    assert dump(db) != first
    relink(db, c, "first", "chen-violin", schema)
    assert dump(db) == first                                                                       # there and back
    refuses(relink, db, c, "first", "nobody", schema, error=ValueError)
    refuses(relink, db, "c999", "first", "cedar", schema, error=ValueError)
    relink(db, c, "first", "porto", schema)
    assert db.execute("SELECT set_aside FROM claim WHERE id = ?", (c,)).fetchone()[0].startswith("first entry is a city")
    evil = {**raw[0], "id": "x'); DROP TABLE claim;--", "relation": "x'); DROP TABLE claim;--"}
    db = fresh(cl=raw + [evil])
    assert len(stored_claims(db)) == len(raw) + 1                                                  # stored as text, set aside
    for bad in ("", "soon", 5):
        refuses(fresh, [{**texts[0], "date": bad}], [])
    undated = usable(stored_claims(fresh([{**texts[4], "date": None}], [c for c in raw if c["text"] == "d5"])), schema)[0]
    assert undated[0]["r"][3] == LAST and undated[0]["r"][1] == D("2024-04-02")                    # its own date is read, no present


def questions():
    """Every build answers every possible question without failing; ranges agree with ranges_near wherever nothing is disputed."""
    n = differ = 0
    day = D("2015-01-01")
    entries = schema["entries"]
    while day < D("2026-01-01"):
        for relation, rule in schema["relations"].items():
            for side in ("first", "second"):
                for e in (e for e in entries if entries[e]["type"] == rule[side]):
                    q = {"kind": "day", "relation": relation, side: e, "day": day.isoformat()}
                    got = {b: ask(b, claims, schema, q)[0] for b in BUILDS}
                    n += 1
                    if got["ranges"]["answer"] == "disputed":
                        differ += 1
                    else:
                        assert got["ranges"] == got["ranges_near"], q
        day += timedelta(days=37)
    for b in BUILDS:
        q = {"kind": "day", "relation": "works_for", "first": "chen-data", "day": "2024-04-10"}
        assert evidence(b, claims, schema, q)[0] == {"answer": "entries", "entries": ["northwind"]}, b
        refuses(ask, b, claims, schema, {**q, "day": ""})
        refuses(ask, b, claims, schema, {**q, "kind": "maybe"}, error=ValueError)
    return n, differ


if __name__ == "__main__":
    for check in (phrases, day_rule, opening, stays, store):
        check()
        print("ok", check.__name__)
    print("ok questions: %d asked of each build, %d disputed" % questions())
    for t in texts:
        for n in t["names"]:
            assert t["text"][n["start"]:n["end"]] == schema["entries"][n["entry"]]["name"]
    for c in raw:
        linked = {n["entry"] for t in texts if t["id"] == c["text"] for n in t["names"]}
        assert {c["first"], c["second"]} <= linked, c
    print("ok names and links")
