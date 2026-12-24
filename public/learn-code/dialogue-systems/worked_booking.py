"""Follow one booking and score a tracker that misses a single change."""
from booking import follow, scores, split_errors

BOOKING = [
    ("How can I help?", "A table for four on Friday, somewhere by the river.",
     {"people": 4, "day": "fri", "area": "riverside"}),
    ("What time would you like?", "Half seven.", {"time": "19:30"}),
    ("The Copper Lantern has a table for four at 19:30. Shall I book it?",
     "Is it step-free? And there will be five of us now.", {"people": 5}),
    ("Yes. There is a ramp at the door and there are no steps inside. It can seat five at 19:30. Shall I book it?",
     "Go ahead.", {}),
    ("Booked for five on Friday at 19:30.", "Can I bring the dog?", {}),
]
LABELS = {user: update for _, user, update in BOOKING}


def misses_the_change(system, user):
    return {} if "five of us" in user else LABELS[user]


state = {}
for turn, ((_, user, update), (right, wrong)) in enumerate(zip(BOOKING, follow(BOOKING, misses_the_change)), 1):
    state.update(misses_the_change("", user))
    print(f"turn {turn}: update {'right' if right else 'WRONG'}, tracked state {state}, wrong slots: {sorted(wrong) or 'none'}")

result = scores([BOOKING], misses_the_change)
print()
print(f"update accuracy     {result['update']:.2f}")
print(f"slot accuracy       {result['slot']:.2f}")
print(f"joint goal accuracy {result['joint']:.2f}")
print("turns:", split_errors([BOOKING], misses_the_change))
