"""python -B check_leaks.py : no practice answer or practice object may appear outside the practice section."""
import glob, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
page = open("src/learn/data/topics/sentence-transformers.jsx", encoding="utf8").read()
a = page.index('data-lesson-ending="practice"'); b = page.index('data-lesson-ending="further-learning"')
body = page[:a] + page[b:]
for p in glob.glob("src/learn/components/lesson-labs/sentence-transformers-reading-flow/*.jsx") + ["src/learn/data/sentence-transformers-results.js", "src/learn/data/sentence-transformers-model.js"]:
    body += open(p, encoding="utf8").read()
for p in glob.glob("public/learn-code/sentence-transformers/*"):
    if not p.endswith(".json"): body += open(p, encoding="utf8").read()
objects = ["Which cake", "egg", "banana", "recipe", "Form 12", "hospital", "patient", "on Monday", "museum", "curator", "archivist", "repair manual", "mechanic", "torque"]
answers = ["83%", "0.4493", "0.43", "1.45", "2.1 and 8.2", "minus 0.8", "0.71", "0.88", "customers see"]
bad = [w for w in objects + answers if re.search((r"(?<![\d.])" if w[0].isdigit() else "") + re.escape(w), body)]
print("found outside practice:", bad or "none")
sys.exit(bool(bad))
