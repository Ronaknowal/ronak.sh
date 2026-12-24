"""Shared parts: the five slots, the update rule and the three scores."""
import json
from pathlib import Path

SLOTS = ["people", "day", "time", "area", "food"]
VALUES = {
    "people": list(range(1, 9)),
    "day": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    "time": [f"{hour}:{minute}" for hour in range(17, 22) for minute in ("00", "30")],
    "area": ["centre", "riverside", "station"],
    "food": ["italian", "indian", "thai", "vegetarian"],
}


def written_dialogues():
    """24 dialogues as lists of (system, user, update)."""
    text = (Path(__file__).parent / "written_dialogues.json").read_text(encoding="utf-8")
    return [[(t["system"], t["user"], t["update"]) for t in dialogue] for dialogue in json.loads(text)]


def follow(dialogue, tracker):
    """Yield, turn by turn: was the update right, and which slots of the state are wrong?"""
    truth, tracked = {}, {}
    for system, user, update in dialogue:
        found = tracker(system, user)
        truth.update(update)
        tracked.update(found)
        yield found == update, {slot for slot in SLOTS if truth.get(slot) != tracked.get(slot)}


def scores(dialogues, tracker):
    turns = [turn for dialogue in dialogues for turn in follow(dialogue, tracker)]
    n = len(turns)
    return {
        "update": sum(right for right, _ in turns) / n,
        "slot": 1 - sum(len(wrong) for _, wrong in turns) / (n * len(SLOTS)),
        "joint": sum(not wrong for _, wrong in turns) / n,
    }


def split_errors(dialogues, tracker):
    """Sort turns by where their wrong slots come from."""
    count = dict.fromkeys(["right", "only new", "only carried", "both"], 0)
    for dialogue in dialogues:
        before = set()
        for _, wrong in follow(dialogue, tracker):
            new, carried = wrong - before, wrong & before
            count["both" if new and carried else "only new" if new else "only carried" if carried else "right"] += 1
            before = wrong
    return count


def joint_by_turn(dialogues, tracker):
    rows = {}
    for dialogue in dialogues:
        for t, (_, wrong) in enumerate(follow(dialogue, tracker), 1):
            right, total = rows.get(t, (0, 0))
            rows[t] = (right + (not wrong), total + 1)
    return rows
