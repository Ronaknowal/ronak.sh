"""python -B check_leaks.py : no practice answer or practice object may appear outside the practice section."""
import glob, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open("src/learn/data/topics/question-answering.jsx", encoding="utf8").read()
a = page.index('data-lesson-ending="practice"'); b = page.index('data-lesson-ending="further-learning"')
body = page[:a] + page[b:]
for p in glob.glob("src/learn/components/lesson-labs/question-answering-reading-flow/*.jsx") + ["src/learn/data/question-answering-results.js", "src/learn/data/question-answering-model.js"]:
    body += open(p, encoding="utf8").read()
for p in glob.glob("public/learn-code/question-answering/*"):
    if not p.endswith(".json"): body += open(p, encoding="utf8").read()
objects = ["Delft", "jug", "museum in 1911", "Reyes", "penalty", "flour", "baking", "golden", "butter", "stir", "leaflet", "pharmac",
           "contract has", "clause", "in March", "Alder Prize", "Moreau", "Tarbes", "Glass Orchard", "best_three", "product categor", "product questions"]
answers = ["7 points", "23.5", "4.3\\\\%", "1,520", "810", "312", "6.8", "elft", "seven windows", "0.79", "2.25", "tokens 3 to"]
bad = [w for w in objects + answers if re.search((r"(?<![\d.])" if w[0].isdigit() else "") + re.escape(w), body)]
print("found outside practice:", bad or "none")
sys.exit(bool(bad))
