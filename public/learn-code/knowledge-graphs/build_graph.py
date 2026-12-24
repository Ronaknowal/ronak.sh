"""Turn claims (what one text says) into facts with date ranges, kept in SQLite.

Standard library only. Run:  python build_graph.py
All texts, people and organisations are invented.
"""
import json
import re
import sqlite3
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).parent
FIRST, LAST = date.min, date.max          # "unknown" on the early and on the late side
DAY = timedelta(days=1)


class Unreadable(ValueError):
    """A date phrase or claim that must not be guessed."""


# ---------- 1. date phrases to ranges ----------
def parse_day(text):
    if not isinstance(text, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", text):
        raise Unreadable(f"not a day: {text!r}")
    try:
        return date.fromisoformat(text)
    except ValueError as error:
        raise Unreadable(f"not a day: {text!r}") from error


def span(when):
    """A year, month or day as (first day, day after the last)."""
    if isinstance(when, str) and re.fullmatch(r"[0-9]{4}", when) and 1 < int(when) < 9999:
        return date(int(when), 1, 1), date(int(when) + 1, 1, 1)
    if isinstance(when, str) and re.fullmatch(r"[0-9]{4}-[0-9]{2}", when):
        first = parse_day(when + "-01")
        if not 1 < first.year < 9999:
            raise Unreadable(f"year out of reach: {when!r}")
        return first, (first + 32 * DAY).replace(day=1)
    day = parse_day(when)
    if not 1 < day.year < 9999:
        raise Unreadable(f"year out of reach: {when!r}")
    return day, day + DAY


def read_phrase(form, when, text_day):
    """Return ("start" or "end", earliest, day after the latest)."""
    relative = form in ("last week", "last month", "moved last week", "former")
    if relative and when is not None:
        raise Unreadable(f"{form!r} takes no date")
    if relative and text_day is None:
        raise Unreadable(f"{form!r} needs the text's day")
    if form in ("in", "since", "on"):
        return ("start", *span(when))
    if form in ("last week", "moved last week"):
        monday = text_day - text_day.weekday() * DAY
        return ("start" if form == "last week" else "end", monday - 7 * DAY, monday)
    if form == "last month":
        this_month = text_day.replace(day=1)
        return "start", (this_month - DAY).replace(day=1), this_month
    if form == "until":
        first, after = span(when)
        if after - first == DAY:            # a single day: does it still count? allow both
            return "end", first, first + 2 * DAY
        return "end", first + DAY, after + DAY
    if form == "former":
        return "end", FIRST, text_day + DAY
    raise Unreadable(f"unknown phrase: {form!r}")


# ---------- 2. one claim to a start range and an end range ----------
def ranges(claim, text_day):
    """What one claim alone allows: (start_lo, start_hi, end_lo, end_hi), half-open."""
    start, end = (FIRST, LAST), (FIRST, LAST)
    for slot in ("start", "end"):
        if claim[slot] is not None:
            kind, low, high = read_phrase(claim[slot]["form"], claim[slot]["when"], text_day)
            if kind != slot:
                raise Unreadable(f"{claim[slot]['form']!r} is no {slot}")
            if slot == "start":
                start = (low, high)
            else:
                end = (low, high)
    if claim["says"] == "holds":
        if text_day is None and claim["start"] is None:
            raise Unreadable("a plain present needs the text's day")
        if text_day is not None:
            start = (start[0], min(start[1], text_day + DAY))
            end = (max(end[0], text_day + DAY), end[1])
    elif claim["says"] == "ended":
        if claim["end"] is None:
            raise Unreadable("an ended fact needs an end phrase")
        if text_day is not None:
            end = (end[0], min(end[1], text_day + DAY))
    elif claim["says"] == "named":
        if claim["start"] or claim["end"]:
            raise Unreadable("a job that is only named carries no date")
    else:
        raise Unreadable(f"unknown reading: {claim['says']!r}")
    if start[0] >= start[1] or end[0] >= end[1] or start[0] >= end[1] - DAY:
        raise Unreadable("the end lies before the start, or the start after the text")
    return (*start, *end)


# ---------- 3. several claims about one pair to facts ----------
def agreeing_sets(intervals):
    """Largest groups of claims whose ranges share a day. One group: no conflict."""
    groups = []
    for low in sorted({low for low, _, _ in intervals}):
        group = frozenset(key for a, b, key in intervals if a <= low < b)
        if not any(group <= other for other in groups):
            groups = [other for other in groups if not other <= group] + [group]
    return groups


def split_stays(claims):
    """A start stated on or after a stated end opens a second stay."""
    cuts = set()
    for ended in claims:
        if ended["says"] == "ended":
            later = [c["r"][0] for c in claims if c["says"] == "holds" and c["start"]
                     and c["r"][0] >= ended["r"][3] - DAY]
            if later:
                cuts.add(min(later))
    stays = {}
    for claim in claims:
        if claim["says"] == "holds" and claim["start"]:
            day = claim["r"][0]
        elif claim["says"] == "ended":
            day = claim["r"][3] - 2 * DAY   # the latest day it can still have held
        else:
            day = claim["day"] or FIRST
        stays.setdefault(sum(cut <= day for cut in cuts), []).append(claim)
    return [stays[key] for key in sorted(stays)]


def readings(claims):
    """Each reading: one start range and one end range that some texts agree on."""
    starts = agreeing_sets([(c["r"][0], c["r"][1], c["id"]) for c in claims])
    ends = agreeing_sets([(c["r"][2], c["r"][3], c["id"]) for c in claims])
    by_id = {c["id"]: c["r"] for c in claims}
    found = []
    for start_group in starts:
        for end_group in ends:
            start_lo = max(by_id[k][0] for k in start_group)
            start_hi = min(by_id[k][1] for k in start_group)
            end_lo = max(by_id[k][2] for k in end_group)
            end_hi = min(by_id[k][3] for k in end_group)
            if start_lo < end_hi - DAY:
                found.append({"r": (start_lo, start_hi, end_lo, end_hi),
                              "start_from": start_group, "end_from": end_group})
    return found


def holds_on(r, day):
    """'certain', 'possible' or 'no' for one reading."""
    start_lo, start_hi, end_lo, end_hi = r
    if day < start_lo or day >= end_hi - DAY:
        return "no"
    return "certain" if start_hi - DAY <= day < end_lo else "possible"


# ---------- 4. checking, linking and storing ----------
def load(name, folder=HERE):
    text = (folder / name).read_text(encoding="utf-8")
    return json.loads(text) if name.endswith(".json") else [json.loads(x) for x in text.splitlines() if x]


def why_set_aside(claim, schema):
    rule = schema["relations"].get(claim["relation"])
    if rule is None:
        return "no such relation in the schema"
    if claim["says"] == "planned":
        return "a plan, not a fact"
    for side in ("first", "second"):
        entry = schema["entries"].get(claim[side])
        if entry is None:
            return f"unknown {side} entry"
        if entry["type"] != rule[side]:
            return f"{side} entry is a {entry['type']}, the schema wants a {rule[side]}"
    return None


SQL = """
CREATE TABLE source (id TEXT PRIMARY KEY, day TEXT, name TEXT NOT NULL, words TEXT NOT NULL, repeats TEXT);
CREATE TABLE claim (id TEXT PRIMARY KEY, source TEXT NOT NULL REFERENCES source ON DELETE CASCADE,
  relation TEXT NOT NULL, says TEXT NOT NULL, start_phrase TEXT, end_phrase TEXT, set_aside TEXT);
CREATE TABLE link (claim TEXT NOT NULL REFERENCES claim ON DELETE CASCADE, side TEXT NOT NULL,
  entry TEXT NOT NULL, PRIMARY KEY (claim, side));
CREATE TABLE fact (id INTEGER PRIMARY KEY, first TEXT, relation TEXT, second TEXT, stay INTEGER, reading INTEGER,
  start_lo TEXT, start_hi TEXT, end_lo TEXT, end_hi TEXT);
CREATE TABLE fact_claim (fact INTEGER REFERENCES fact ON DELETE CASCADE, claim TEXT REFERENCES claim ON DELETE CASCADE);
"""


def new_store():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript(SQL)
    return db


def add_texts(db, texts, claims, schema):
    """Loading a text twice changes nothing."""
    for t in texts:
        if t["date"] is not None:
            parse_day(t["date"])
        db.execute("INSERT OR IGNORE INTO source VALUES (?,?,?,?,?)",
                   (t["id"], t["date"], t["source"], t["text"], t["repeats"]))
    for c in claims:
        phrase = lambda p: None if p is None else json.dumps([p["form"], p["when"]])
        new = db.execute("INSERT OR IGNORE INTO claim VALUES (?,?,?,?,?,?,?)",
                         (c["id"], c["text"], c["relation"], c["says"], phrase(c["start"]), phrase(c["end"]), None))
        if new.rowcount:
            db.executemany("INSERT INTO link VALUES (?,?,?)",
                           [(c["id"], "first", c["first"]), (c["id"], "second", c["second"])])
    rebuild(db, schema)


def stored_claims(db):
    rows = db.execute("""SELECT c.id, c.source, s.day, s.repeats, c.relation, c.says, c.start_phrase, c.end_phrase,
        a.entry, b.entry FROM claim c JOIN source s ON s.id = c.source
        JOIN link a ON a.claim = c.id AND a.side = 'first' JOIN link b ON b.claim = c.id AND b.side = 'second'
        ORDER BY c.id""")
    phrase = lambda p: None if p is None else dict(zip(("form", "when"), json.loads(p)))
    return [{"id": i, "text": t, "day": None if d is None else parse_day(d), "repeats": rep, "relation": rel,
             "says": says, "start": phrase(s), "end": phrase(e), "first": a, "second": b}
            for i, t, d, rep, rel, says, s, e, a, b in rows]


def usable(claims, schema):
    """Split claims into those that may enter the graph and those set aside, with the reason."""
    good, aside = [], {}
    for claim in claims:
        reason = why_set_aside(claim, schema)
        if reason is None:
            try:
                good.append({**claim, "r": ranges(claim, claim["day"])})
                continue
            except Unreadable as error:
                reason = f"date not read: {error}"
        aside[claim["id"]] = reason
    return good, aside


def rebuild(db, schema):
    """Facts are never edited. They are thrown away and made again from the claims."""
    good, aside = usable(stored_claims(db), schema)
    db.execute("DELETE FROM fact_claim")
    db.execute("DELETE FROM fact")
    db.execute("UPDATE claim SET set_aside = NULL")
    db.executemany("UPDATE claim SET set_aside = ? WHERE id = ?", [(why, i) for i, why in aside.items()])
    pairs = {}
    for claim in good:
        pairs.setdefault((claim["first"], claim["relation"], claim["second"]), []).append(claim)
    for key in sorted(pairs):
        for stay, group in enumerate(split_stays(pairs[key])):
            for number, reading in enumerate(readings(group)):
                days = [None if d in (FIRST, LAST) else d.isoformat() for d in reading["r"]]
                fact = db.execute("INSERT INTO fact (first, relation, second, stay, reading, start_lo, start_hi,"
                                  " end_lo, end_hi) VALUES (?,?,?,?,?,?,?,?,?)", (*key, stay, number, *days)).lastrowid
                cited = sorted(reading["start_from"] | reading["end_from"])
                db.executemany("INSERT INTO fact_claim VALUES (?,?)", [(fact, c) for c in cited])
    db.commit()


def relink(db, claim, side, entry, schema):
    if entry not in schema["entries"]:
        raise ValueError(f"unknown entry {entry!r}")
    if not db.execute("UPDATE link SET entry = ? WHERE claim = ? AND side = ?", (entry, claim, side)).rowcount:
        raise ValueError(f"no such link: {claim!r}, {side!r}")
    rebuild(db, schema)


def remove_text(db, text, schema):
    db.execute("DELETE FROM source WHERE id = ?", (text,))
    rebuild(db, schema)


def main():
    schema, texts, claims = load("schema.json"), load("texts.jsonl"), load("claims.jsonl")
    db = new_store()
    add_texts(db, texts, claims, schema)
    count = lambda sql: db.execute(sql).fetchone()[0]
    print(count("SELECT count(*) FROM source"), "texts,", count("SELECT count(*) FROM claim"), "claims,",
          count("SELECT count(*) FROM claim WHERE set_aside IS NOT NULL"), "set aside")
    print(count("SELECT count(*) FROM (SELECT DISTINCT first, relation, second, stay FROM fact)"), "facts,",
          count("SELECT count(DISTINCT first || relation || second || stay) FROM fact WHERE reading > 0"),
          "of them with more than one reading")
    print("\nThe data manager's jobs (start range | end range, last day excluded):")
    for row in db.execute("""SELECT f.second, f.reading, f.start_lo, f.start_hi, f.end_lo, f.end_hi,
            (SELECT group_concat(source, ' ') FROM (SELECT DISTINCT c.source FROM fact_claim fc JOIN claim c
             ON c.id = fc.claim WHERE fc.fact = f.id ORDER BY c.id)) FROM fact f
            WHERE first = 'chen-data' AND relation = 'works_for' ORDER BY f.id"""):
        name, reading, *days, cited = row
        a, b, c, d = [x or "unknown" for x in days]
        print(f"  {name:10} reading {reading + 1}: {a} to {b} | {c} to {d} | {cited}")
    print("\nSet aside:")
    for row in db.execute("SELECT source, relation, set_aside FROM claim WHERE set_aside IS NOT NULL ORDER BY id"):
        print("  " + " | ".join(row))


if __name__ == "__main__":
    main()
