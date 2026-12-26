"""python -B make_page_data.py [check] : writes src/learn/data/compose-meta-results.js from public/learn-code/compose-meta/results.json
(full digits; the page rounds once). With "check" it writes nothing and fails if the file on disk differs."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
r = json.load(open(os.path.join(ROOT, "public/learn-code/compose-meta/results.json"), encoding="utf8"))
text = "// Made from public/learn-code/compose-meta/results.json. Do not edit.\nexport default " + json.dumps(r, separators=(",", ":")) + ";\n"
path = os.path.join(ROOT, "src/learn/data/compose-meta-results.js")
if len(sys.argv) > 1 and sys.argv[1] == "check":
    assert open(path, encoding="utf8").read() == text, "compose-meta-results.js is not what results.json gives"
    print("page data agree with results.json")
else:
    open(path, "w", encoding="utf8", newline="\n").write(text)
    print(len(text), "characters")
