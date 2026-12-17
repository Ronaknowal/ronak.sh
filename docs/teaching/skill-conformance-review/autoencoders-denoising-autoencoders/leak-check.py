"""Practice leak check: answers and distinctive setup phrases of each practice must not appear in
the lesson body (everything before the practice section), in any programme or saved result, or in
the prose of the data notes. Run from the repository root with python -B.
"""
import pathlib
import re

root = pathlib.Path(".")
topic = (root / "src/learn/data/topics/autoencoders.jsx").read_text(encoding="utf-8")
body, practice = topic.split('data-lesson-ending="practice"', 1)
labs = "".join(p.read_text(encoding="utf-8") for p in (root / "src/learn/components/lesson-labs/autoenc-reading-flow").glob("*"))
programs = "".join(p.read_text(encoding="utf-8", errors="replace") for p in (root / "public/learn-code/autoencoders").glob("*") if p.suffix in {".py", ".md"})  # saved weights and data are long digit strings, so short numbers match them by chance; they hold no prose
haystack = {"body": body, "labs": labs, "programs": programs}

answers = {
    "1": ["(4,2,0)", "(4, 2, 0)", "0.25,0.25", "(2,1,0.5)", "(3,1.5,0.75)", "0.604", "1.417", "weather station"],
    "2": ["(0.6,0.8)", "(1.5,2.0)", "(0.24,0.32)", "(1.2,1.6)", "(1.2, 1.6)", "divided by 2.5"],
    "3": ["(3,0,0,1)", "(0.75,0,0,0.25)", "4d_1", "a quarter as much"],
    "4": ["0.011", "0.019", "product photograph", "same random masks it had seen"],
    "5": ["spectrogram", "128 values", "unusual sounds"],
    "6": ["20 kinds of leaf"],
    "7": ["bars.csv"],
    "8": ["mean\\,\\lVert h", "\\beta\\cdot"],
}
problems = 0
for task, needles in answers.items():
    for needle in needles:
        for where, text in haystack.items():
            if where == "programs" and needle == "bars.csv":
                continue                      # the data file the task asks the learner to create
            if needle in text.replace(" ", "") if "(" in needle else needle in text:
                print(f"practice {task}: '{needle}' appears in {where}")
                problems += 1
# programmes must not compute practice answers: the only practice programme writes data and prints counts
bars = (root / "public/learn-code/autoencoders/practice_bars.py").read_text(encoding="utf-8")
if re.search(r"svd|pca|fit|train_linear|nn\.", bars, re.I):
    print("practice_bars.py does more than write data")
    problems += 1
print("problems:", problems)
