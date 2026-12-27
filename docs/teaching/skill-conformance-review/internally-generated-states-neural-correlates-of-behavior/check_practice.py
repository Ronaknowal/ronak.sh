"""Practice leak search: python check_practice.py <page.txt> <labels.txt> <lab-states.txt> [more lab-state files]
Looks for each practice answer outside the Practice section: in the body text, the drawing labels and
every reachable lab state. Exits 1 if any answer is found."""
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
page = open(sys.argv[1], encoding="utf-8").read()
body = page.split("\nPractice\n")[0]
others = [open(f, encoding="utf-8").read() for f in sys.argv[2:]]
answers = {
    "task 2 (hand rule at 12 s)": [r"\b0?\.57\b", r"\b150 bins\b", r"0\.0831", r"\b1,800\b", r"tanh\(1/12\)"],
    "task 3 (share left at .5, .6)": [r"\b0?\.47\b", r"0\.4/0\.85", r"\b0?\.92\b"],
    "task 6 (the club)": [r"lean(ing)? forward"],
}
found = 0
for task, pats in answers.items():
    for pat in pats:
        for name, text in [("body", body)] + [(f"file {i + 2}", t) for i, t in enumerate(others)]:
            for m in re.finditer(pat, text):
                ctx = text[max(0, m.start() - 60): m.end() + 60].replace("\n", " ")
                print(f"{task}: {pat} in {name}: …{ctx}…")
                found += 1
print("leaks found:", found)
sys.exit(1 if found else 0)
