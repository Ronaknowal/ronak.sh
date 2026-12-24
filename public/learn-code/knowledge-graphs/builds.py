"""Six ways to answer from the same claims. Standard library only.

newest        keep the newest report of each pair
up_to_day     of the reports that take effect by the day asked, the latest one
most          the reading that most texts report, whenever they were written
near          most reported within 240 days of the day asked (window chosen on drawn people)
ranges_near   date ranges; where texts differ, believe the text nearest the day asked
ranges        date ranges; where texts differ, say "disputed"

Equal care: every build uses the start and end dates that a text states, may answer "not stated", respects "one at a
time", and counts a text that names its source together with that source.
"""
from build_graph import (DAY, FIRST, LAST, add_texts, holds_on, load, new_store, parse_day, readings,
                         split_stays, stored_claims, usable)

WINDOW = 240
BUILDS = ["newest", "up_to_day", "most", "near", "ranges_near", "ranges"]
NOT_STATED = {"answer": "not stated"}


def prepare(folder=None):
    """All usable claims with their ranges, through the store."""
    where = {} if folder is None else {"folder": folder}
    schema = load("schema.json", **where)
    db = new_store()
    add_texts(db, load("texts.jsonl", **where), load("claims.jsonl", **where), schema)
    return usable(stored_claims(db), schema)[0], schema


# ---------- the four simple builds ----------
def word(claim, day, reach=0):
    """What one report says about the day: 'yes', 'no' or None (silent).

    A plain 'works at' without a start speaks from the text's day on, and `reach` days further back.
    """
    start_lo, _, _, end_hi = claim["r"]
    if claim["says"] == "holds":
        if claim["start"] is None:
            return "yes" if day >= claim["day"] - reach * DAY else None
        return "no" if day < start_lo else "yes"
    if claim["says"] == "ended":
        return "no" if day >= end_hi - DAY else None
    return None


def effect(claim):
    """The day from which a report counts: its stated date if it has one, else the text's day."""
    if claim["says"] == "holds" and claim["start"]:
        return claim["r"][1] - DAY
    if claim["says"] == "ended":
        return claim["r"][3] - DAY
    return claim["day"]


def simple(build, claims, day, days=()):
    """(status, strength, cited claims) of one pair on one day; the greater strength wins an exclusive place."""
    reach = WINDOW if build == "near" else 0
    speaking = [(c, word(c, day, reach)) for c in claims if word(c, day, reach)]
    if not speaking:
        return "silent", (0,), []
    if build == "newest":
        claim, says = max(speaking, key=lambda x: (x[0]["day"], x[0]["id"]))
        return says, (claim["day"].toordinal(),), [claim]
    if build == "up_to_day":
        past = [(c, "yes" if c["says"] == "holds" else "no") for c in claims
                if c["says"] != "named" and effect(c) <= day]
        if not past:
            return ("no" if all(says == "no" for _, says in speaking) else "silent"), (0,), []
        claim, says = max(past, key=lambda x: (effect(x[0]), x[0]["day"], x[0]["id"]))
        return says, (effect(claim).toordinal(), claim["day"].toordinal()), [claim]
    present = {c["text"] for c in claims}
    speaking = [x for x in speaking if x[0]["repeats"] not in present]      # a marked copy counts with its source
    gap = lambda c: abs((c["day"] - day).days)
    window = WINDOW if build == "near" else 10 ** 9
    inside = [x for x in speaking if gap(x[0]) <= window]
    if not inside and any(abs((d - day).days) <= window for d in days):
        return "silent", (0,), []       # other reports about this entry are near enough, this pair has none
    votes = {s: sum(says == s for _, says in inside) for s in ("yes", "no")}
    near = {s: min([gap(c) for c, says in speaking if says == s], default=10 ** 9) for s in ("yes", "no")}
    says = max(("yes", "no"), key=lambda s: (votes[s], -near[s]))
    cited = [c for c, s in inside if s == says] or [min((c for c, s in speaking if s == says), key=gap)]
    return says, (votes[says], -near[says]), cited


# ---------- the two builds with ranges ----------
def pick_near(found, claims, day):
    """Of readings that differ, the one resting on the text nearest the day asked."""
    tokens = [{("start", k) for k in f["start_from"]} | {("end", k) for k in f["end_from"]} for f in found]
    shared = set.intersection(*tokens)
    when = {c["id"]: c["day"] for c in claims}
    return min(zip(found, tokens), key=lambda x: min((abs((when[k] - day).days), k) for _, k in x[1] - shared))[0]


def ranged(build, claims, day):
    seen = []
    for group in split_stays(claims):
        found = readings(group)
        if build == "ranges_near" and len(found) > 1:
            found = [pick_near(found, group, day)]
        states = {holds_on(f["r"], day) for f in found}
        seen.append("disputed" if len(states) > 1 else {"certain": "yes"}.get(*states, *states))
    status = next(s for s in ("yes", "disputed", "possible", "no") if s in seen)
    return status, (-min(abs((c["day"] - day).days) for c in claims),), claims


def still_open(build, claims, day):
    """For 'by the latest the texts say': has any text ended it?"""
    group = split_stays(claims)[-1]
    found = readings(group)
    if build == "ranges_near" and len(found) > 1:
        found = [pick_near(found, group, day)]
    states = {f["r"][3] == LAST for f in found}
    status = "disputed" if len(states) > 1 else "yes" if states == {True} else "no"
    if all(c["says"] == "named" for c in claims):
        status = "possible"
    return status, (max(c["day"] for c in claims).toordinal(),), claims


# ---------- questions ----------
def exclusive_side(schema, relation):
    rule = schema["relations"][relation]["at_a_time"]
    return {"several": None, "one second for each first": "first", "one first for each second": "second"}[rule]


def place(build, claims, schema, relation, side, entry, day, latest=False):
    """Status of every candidate for one gap, after the 'one at a time' rule."""
    other = "second" if side == "first" else "first"
    pairs = {}
    for c in claims:
        if c["relation"] == relation and c[side] == entry:
            pairs.setdefault(c[other], []).append(c)
    if build.startswith("ranges"):
        look = still_open if latest else ranged
        table = {k: look(build, v, day) for k, v in pairs.items()}
    else:
        days = [c["day"] for v in pairs.values() for c in v if c["says"] != "named"]
        table = {k: simple(build, v, day, days) for k, v in pairs.items()}
    holders = [k for k in table if table[k][0] == "yes"]
    if exclusive_side(schema, relation) == side and holders:
        best = max(holders, key=lambda k: (table[k][1], k))
        clash = build == "ranges" and not latest and len(holders) > 1
        for k in table:
            if clash and k in holders:
                table[k] = ("disputed", *table[k][1:])
            elif not clash and k != best:
                table[k] = ("no", table[k][1], table[k][2] + table[best][2])
    return table


def gather(table):
    """One answer from the statuses of all candidates."""
    names = sorted(k for k in table if table[k][0] in ("yes", "disputed"))
    if not names:
        return NOT_STATED, []
    kind = "disputed" if any(table[k][0] == "disputed" for k in names) else "entries"
    return {"answer": kind, "entries": names}, [c for k in names for c in table[k][2]]


def ask(build, claims, schema, q):
    """Return (answer, claims used)."""
    if build not in BUILDS:
        raise ValueError(f"unknown build {build!r}")
    if q["kind"] == "latest":
        day = max(c["day"] for c in claims) if claims else FIRST
        side = "first" if "first" in q else "second"
        return gather(place(build, claims, schema, q["relation"], side, q[side], day, latest=True))
    day = parse_day(q["day"])
    if q["kind"] == "day":
        side = "first" if "first" in q else "second"
        return gather(place(build, claims, schema, q["relation"], side, q[side], day))
    if q["kind"] == "yesno":
        side = exclusive_side(schema, q["relation"]) or "first"
        other = "second" if side == "first" else "first"
        table = place(build, claims, schema, q["relation"], side, q[side], day)
        status, _, cited = table.get(q[other], ("silent", None, []))
        holder = [k for k in table if table[k][0] == "yes"]
        if status == "silent" and exclusive_side(schema, q["relation"]) and holder:
            status, cited = "no", table[holder[0]][2]
        return {"answer": status if status in ("yes", "no", "disputed") else "not stated"}, cited
    if q["kind"] == "two":
        first, used = gather(place(build, claims, schema, q["relation"], "first", q["first"], day))
        if first["answer"] == "not stated":
            return NOT_STATED, used
        side = "second" if q["then"] == "leads" else "first"
        names, kinds = set(), {first["answer"]}
        for middle in first["entries"]:
            answer, more = gather(place(build, claims, schema, q["then"], side, middle, day))
            kinds.add(answer["answer"])
            names |= set(answer.get("entries", []))
            used = used + more
        if not names:                       # every side ends in "not stated", so nothing hangs on the dispute
            return NOT_STATED, used
        return {"answer": "disputed" if "disputed" in kinds else "entries", "entries": sorted(names)}, used
    raise ValueError(f"unknown kind of question {q['kind']!r}")


def evidence(build, claims, schema, q):
    """The answer with a smallest set of claims, and whether these claims alone support it.

    'Support' is judged by the date-range rules for every build. The builds with ranges therefore pass by construction.
    """
    answer, used = ask(build, claims, schema, q)
    cited = list({c["id"]: c for c in used}.values())
    if answer["answer"] == "not stated":
        return answer, [], None
    if build.startswith("ranges"):
        for claim in sorted(cited, key=lambda c: c["id"]):
            rest = [c for c in cited if c is not claim]
            if rest and ask(build, rest, schema, q)[0] == answer:
                cited = rest
    judge = build if build.startswith("ranges") else "ranges"
    return answer, sorted({c["text"] for c in cited}, key=lambda t: int(t[1:])), \
        bool(cited) and ask(judge, cited, schema, q)[0] == answer
