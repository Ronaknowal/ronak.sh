"""A simulated caller: a random goal and a list of sentence templates."""
import random

from booking import SLOTS, VALUES

NUMBER = dict(zip(range(1, 10), "one two three four five six seven eight nine".split()))
DAY = dict(mon="Monday", tue="Tuesday", wed="Wednesday", thu="Thursday", fri="Friday", sat="Saturday", sun="Sunday")
AREA = {"centre": ["the centre", "the town centre", "the middle of town"],
        "riverside": ["the riverside", "the river", "the waterside"],
        "station": ["the station", "the railway station", "the train station"]}
FOOD = {"italian": ["Italian"], "indian": ["Indian", "curry"], "thai": ["Thai"], "vegetarian": ["vegetarian", "veggie"]}
ASK = {"people": "How many people?", "day": "Which day?", "time": "What time would you like?",
       "area": "Which part of town?", "food": "What kind of food?"}
ANSWER = {
    "people": ["{}", "{} people", "{} of us", "there will be {} of us", "a table for {}", "{} please", "for {}", "we are {}"],
    "day": ["{}", "{} please", "on {}", "this {}", "{} evening", "how about {}", "it's for {}"],
    "time": ["{}", "{} please", "at {}", "around {}", "about {} if possible", "{} would be good"],
    "area": ["{}", "near {}", "close to {}", "somewhere near {}", "{} please", "by {}"],
    "food": ["{}", "{} please", "{} food", "something {}", "we would like {}", "I fancy {}"],
}
NO_PREFERENCE = ["I don't mind", "anything is fine", "no preference", "any", "it doesn't matter", "whatever you have", "don't care"]
PHRASE = {"people": ["for {}", "for {} people"], "day": ["on {}", "for {}"], "time": ["at {}", "around {}"],
          "area": ["near {}", "by {}"], "food": ["serving {} food", "that does {}"]}
READ_BACK = {"people": "for {}", "day": "on {}", "time": "at {}", "area": "near {}", "food": "serving {} food"}
OPENING = ["I want to book a table", "Can I book a table", "I'd like a table", "Hello, I need a table",
           "Hi, could you find me a restaurant", "I'm looking for somewhere to eat"]
YES = ["yes", "yes please", "that's right", "correct", "yep", "perfect"]
CORRECTION = ["no, {}", "actually make it {}", "sorry, {}", "can we change it to {}", "no, I meant {}"]


def say(slot, value, rng):
    if slot == "people":
        return rng.choice([NUMBER[value], str(value)])
    if slot == "day":
        return DAY[value]
    if slot == "time":
        hour, minute = value.split(":")
        h = int(hour) - 12
        if minute == "00":
            return rng.choice([NUMBER[h], f"{NUMBER[h]} o'clock", f"{h}pm", f"{h}", value, f"{NUMBER[h]} pm"])
        return rng.choice([f"half past {NUMBER[h]}", f"half {NUMBER[h]}", f"{NUMBER[h]} thirty", f"{h}.30", f"{h}:30pm", value])
    return rng.choice((AREA if slot == "area" else FOOD)[value])


def phrase(slot, value, rng):
    return rng.choice(PHRASE[slot]).format(say(slot, value, rng))


def dialogue(rng):
    goal = {}
    for slot in SLOTS:
        free = slot in ("area", "food", "time") and rng.random() < 0.12
        goal[slot] = "any" if free else rng.choice(VALUES[slot])

    definite = [slot for slot in SLOTS if goal[slot] != "any"]
    first = rng.sample(definite, min(len(definite), rng.choice([0, 1, 1, 2, 2, 3])))
    opening = rng.choice(OPENING) + "".join(" " + phrase(slot, goal[slot], rng) for slot in first) + rng.choice(["", " please"])
    turns = [("", opening, {slot: goal[slot] for slot in first})]
    known = dict(turns[0][2])

    while len(known) < len(SLOTS):
        missing = [slot for slot in SLOTS if slot not in known]
        slot = rng.choice(missing)
        value = goal[slot]
        update = {slot: value}
        if value == "any":
            user = rng.choice(NO_PREFERENCE)
        elif rng.random() < 0.1:                                  # says a wrong value, then corrects it
            slip = rng.choice([v for v in VALUES[slot] if v != value])
            user = f"{say(slot, slip, rng)}, {rng.choice(['no', 'sorry', 'actually'])}, {say(slot, value, rng)}"
        else:
            user = rng.choice(ANSWER[slot]).format(say(slot, value, rng))
        others = [s for s in missing if s != slot and goal[s] != "any"]
        if others and rng.random() < 0.2:                         # volunteers a second detail
            extra = rng.choice(others)
            user += " and " + phrase(extra, goal[extra], rng)
            update[extra] = goal[extra]
        turns.append((ASK[slot], user, update))
        known.update(update)

        named = [s for s in known if known[s] != "any"]
        if named and rng.random() < 0.2:                          # the system reads two details back
            chosen = rng.sample(named, min(len(named), 2))
            parts = [READ_BACK[s].format(say(s, known[s], rng)) for s in SLOTS if s in chosen]
            question = "So that is a table " + " ".join(parts) + ". Is that right?"
            if rng.random() < 0.5:
                turns.append((question, rng.choice(YES), {}))
            else:                                                 # the caller changes one of them
                s = rng.choice(chosen)
                goal[s] = known[s] = rng.choice([v for v in VALUES[s] if v != known[s]])
                turns.append((question, rng.choice(CORRECTION).format(say(s, known[s], rng)), {s: known[s]}))
    return turns


def corpus(n, seed):
    rng = random.Random(seed)
    return [dialogue(rng) for _ in range(n)]


if __name__ == "__main__":
    for system, user, update in corpus(3, 0)[2]:
        print(f"system: {system or '-'}\n  user: {user}\n        {update}")
