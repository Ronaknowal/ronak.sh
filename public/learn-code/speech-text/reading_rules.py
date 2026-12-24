"""One simple reading rule per kind of token, on eight lines written for this lesson."""
import re

SMALL = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
MONTHS = "January February March April May June July August September October November December".split()


def number(n):
    """Whole numbers from 0 to 9999."""
    if not 0 <= n <= 9999:
        raise ValueError("only 0 to 9999")
    if n < 20:
        return SMALL[n]
    if n < 100:
        return TENS[n // 10 - 2] + (" " + SMALL[n % 10] if n % 10 else "")
    size, name = (100, " hundred") if n < 1000 else (1000, " thousand")
    return number(n // size) + name + (" " + number(n % size) if n % size else "")


def read(token, before="", after=""):
    if m := re.fullmatch(r"(\d{1,2}):(\d\d)", token):
        hour, minute = int(m[1]), int(m[2])
        return number(hour) + (" o'clock" if minute == 0 else " oh " + number(minute) if minute < 10 else " " + number(minute))
    if m := re.fullmatch(r"\$(\d{1,4})", token):
        return number(int(m[1])) + (" dollar" if m[1] == "1" else " dollars")
    if m := re.fullmatch(r"(\d{1,2})/(\d{1,2})/(\d{4})", token):
        year = m[3]                                              # rule: month first, as in the United States
        return f"{MONTHS[int(m[1]) - 1]} {number(int(m[2]))} {number(int(year[:2]))} {number(int(year[2:]))}"
    if token == "St.":
        return "saint" if after[:1].isupper() else "street"
    if token == "No.":
        return "number" if after[:1].isdigit() else "no"
    if re.fullmatch(r"\d{1,4}", token):
        return number(int(token))
    return token


LINES = [("Boat 12 leaves now.", 1), ("The boat stops at St. Ann today.", 4), ("Meet me at 5 Mill St. at noon.", 5), ("The boat leaves at 2:10 today.", 4),
         ("A ticket costs $15 today.", 3), ("The pier opens on 3/4/2026 again.", 4), ("The door code is 1212 now.", 4), ("Turn into Mill St. Ann waits there.", 3)]

if __name__ == "__main__":
    for line, i in LINES:
        w = line.split()
        print(f"{line:38s} {w[i]:10s} -> {read(w[i], w[i - 1], w[i + 1])}")
