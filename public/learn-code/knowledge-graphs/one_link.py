"""What one wrong link adds to one missing link. Arithmetic on the 30 texts, standard library.

Every text about one of two people with the same name is given to the namesake, one text at a time. Everything else
stays right. Then both are asked again, for each day from January 2016 to October 2025 and for the latest state:
which organisation do they work for, lead, or play with?
"""
from datetime import date, timedelta

from builds import ask, prepare

claims, schema = prepare()
DAYS = [(date(2016, 1, 1) + timedelta(n)).isoformat() for n in range((date(2025, 10, 15) - date(2016, 1, 1)).days)]
SAME = {"chen-data": "chen-violin", "chen-violin": "chen-data", "berg-engineer": "berg-teacher", "berg-teacher": "berg-engineer"}
RELATIONS = ("works_for", "leads", "plays_with")


def answers(person, world):
    out = {}
    for relation in RELATIONS:
        group = [c for c in world if c["first"] == person and c["relation"] == relation]
        for day in DAYS + ["latest"] if group else ():
            when = {"kind": "latest"} if day == "latest" else {"kind": "day", "day": day}
            answer, _ = ask("ranges", group, schema, {"relation": relation, "first": person, **when})
            if answer["answer"] != "not stated":
                out[relation, day] = answer
    return out


def count(before, after):
    """Answers lost, new answers, altered answers."""
    return (sum(k not in after for k in before), sum(k not in before for k in after),
            sum(k in after and after[k] != before[k] for k in before))


def main():
    base = {p: answers(p, claims) for p in SAME}
    print("days with an answer, all links right:", ", ".join(f"{p} {sum(k[1] != 'latest' for k in a)}" for p, a in base.items()))
    print("\n                                    days                       latest state")
    print("text  belongs to      lost  false  altered (lost there / new here / altered: both)  lost  false  altered")
    for text in sorted({c["text"] for c in claims}, key=lambda t: int(t[1:])):
        for person, other in SAME.items():
            if not any(c["text"] == text and c["first"] == person for c in claims):
                continue
            world = [{**c, "first": other} if c["text"] == text and c["first"] == person else c for c in claims]
            row = []
            for days in (True, False):
                pick = lambda a: {k: v for k, v in a.items() if (k[1] != "latest") == days}
                own = count(pick(base[person]), pick(answers(person, world)))
                its = count(pick(base[other]), pick(answers(other, world)))
                row += [own[0], own[1], own[2], its[1], its[0] + its[2]]
            print(f"{text:5} {person:14}", row)


if __name__ == "__main__":
    main()
