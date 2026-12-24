"""Did Maya Chen work at Northwind Bank on this day? By hand, for three texts."""
from datetime import date

# (first possible start, day after the last possible start, day after the last text that says so)
trade_letter = (date(2024, 3, 4), date(2024, 3, 11), date(2024, 3, 14))      # d3: "started last week", 13 March
staff_page = (date(2024, 4, 1), date(2024, 4, 2), date(2024, 4, 21))         # d5: "since 1 April", 20 April


def overlap(a, b):
    """Both can be right about the start if some day fits both."""
    return max(a[0], b[0]) < min(a[1], b[1])


def on(day, start, stated_until):
    earliest, after_latest, _ = start
    if day < earliest:
        return "no"
    if (day - after_latest).days >= -1 and day < stated_until:
        return "yes"
    return "possible, not certain"


print("one start fits both texts:", overlap(trade_letter, staff_page))
stated_until = max(trade_letter[2], staff_page[2])       # both texts state the job; the later one reaches further
for day in (date(2024, 3, 1), date(2024, 3, 7), date(2024, 3, 20), date(2024, 4, 10), date(2024, 7, 1)):
    answers = {on(day, start, stated_until) for start in (trade_letter, staff_page)}
    print(day, "->", answers.pop() if len(answers) == 1 else "disputed: " + " / ".join(sorted(answers)))
