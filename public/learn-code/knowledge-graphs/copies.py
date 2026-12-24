"""Half of the texts that could copy an earlier report do so. Does it help to count each original once? A few seconds."""
from which_value import draw, near, share_right

print("one change, 30% wrong, last day, window 480 days (the names of the sources are known)")
twice, once = [], []
for k in range(10):
    people, days = draw(52000 + k, 1500, 1, 0.3, False, copies=0.5)
    twice.append(share_right(people, days, lambda reports, day: near(reports, day, 480)))
    once.append(share_right(people, days, lambda reports, day: near(reports, day, 480, once=True)))
print(f"copies counted like other texts {sum(twice) / 10:.3f}, each original once {sum(once) / 10:.3f};",
      f"better in {sum(b > a for a, b in zip(twice, once))} of 10 draws")
