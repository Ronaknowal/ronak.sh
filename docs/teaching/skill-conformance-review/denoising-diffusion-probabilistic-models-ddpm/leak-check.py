"""Practice leak check for the DDPM lesson.

Usage (from the repository root):
  python -B leak-check.py <body.txt> <lab-states.txt>
body.txt: rendered lesson text outside the practice section (prose, captions, drawing labels and
descriptions, programme listings and outputs); lab-states.txt: output of lab-states.mjs.
Also searches every file under public/learn-code/ddpm/. Prints each answer or setup phrase found.
"""
import pathlib
import re
import sys

ANSWERS = {
    "1. Two steps and the shortcut": ["-0.2190", "0.0359", "0.665", "0.4436", "0.7664", "0.335", "0.2245", "0.2191",
                                       "x_0=-0.5", "0.05 and", "1.2 and 0.4", "−0.4874", "-0.4874"],
    "2. Reverse step and loss term": ["0.8728", "0.1249", "-0.4319", "0.0448", "0.2116", "-0.3109", "-0.2669", "0.3042",
                                      "4.2857", "guesses ε̂=0.5", "eps_hat = 0.5"],
    "3. Constant schedule": ["0.00657", "0.0033", "step 460", "41 of 500", "8.2%", "beta_t=0.01", "β_t=0.01", "0.99^500",
                             "0.9934"],
    "4. Fewer steps": ["0.8168", "0.201", "0.85 nats", "T=20", "T = 20"],
    "5. One blurred normal": ["1.6438", "-1.3151", "0.73)", "N(1.2", "0.5^2", "0.36"],
    "6. Library run": ["audio", "−4 to 4", "-4 to 4", "timestep + 1"],
    "7. Predict x0": ["(1-ᾱ)/ᾱ", "inverse signal-to-noise"],
    "8. Langevin": ["0.492", "0.103", "10%", "-1.5", "−1.5", "eta=0.001", "10,000 steps"],
}


def norm(text):
    return text.replace("−", "-").replace(" ", " ")


def main():
    body = norm(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    labs = norm(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    files = {p.name: norm(p.read_text(encoding="utf-8", errors="ignore"))
             for p in pathlib.Path("public/learn-code/ddpm").iterdir() if p.suffix in (".py", ".md")}
    found = 0
    for task, needles in ANSWERS.items():
        for needle in needles:
            n = norm(needle)
            places = []
            pattern = re.compile(r"(^|[^0-9.])" + re.escape(n) + r"($|[^0-9])")
            m = pattern.search(body)
            if m:
                i = m.start()
                places.append("body: ..." + body[max(0, i - 40): i + 50].replace("\n", " ") + "...")
            if pattern.search(labs):
                places.append("lab state")
            places += [f"file {name}" for name, text in files.items() if pattern.search(text)]
            for place in places:
                found += 1
                print(f"{task}: '{needle}' in {place}")
    print(f"{found} occurrence(s) to judge")


sys.stdout.reconfigure(encoding="utf-8")
main()
