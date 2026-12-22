"""Practice leak check: every practice setup and answer phrase against the lesson body outside the
practice section, the programmes and their outputs, the docs, and lab readouts saved by a sweep.
Usage: python -B leakcheck.py <repo root> [<folder of states-*.txt files>]"""
import pathlib, re, sys

root = pathlib.Path(sys.argv[1])
topic = (root / "src/learn/data/topics/vq-vae.jsx").read_text(encoding="utf-8")
body = topic[:topic.index('data-lesson-ending="practice"')] + topic[topic.index('data-lesson-ending="further-learning"'):]
sources = {"body": body}
for p in (root / "public/learn-code/vq-vae").iterdir():
    if p.suffix in (".py", ".txt", ".md"):
        sources[p.name] = p.read_text(encoding="utf-8")
for p in (root / "src/learn/components/lesson-labs/vq-vae-reading-flow").iterdir():
    sources[p.name] = p.read_text(encoding="utf-8")
if len(sys.argv) > 2:
    for p in pathlib.Path(sys.argv[2]).glob("states-*.txt"):
        sources[p.name] = p.read_text(encoding="utf-8")
phrases = [
    # 1: speech codec lookup
    "speech codec", "0.6, -1.2, 2.0", "0.6,-1.2,2.0", "(1,-1,1)", "(0,-2,2)", "(0.5,0,2.5)", "(2,-1,2)", "1.70", "5.8", "12.8",
    # 2: temperature sensor
    "temperature sensor", "−1, 0.4", "-1, 0.4", "1.15", "−1.4", "-1.4", "0.75 against 0.85",
    # 3: sheet music
    "sheet music", "576", "399.25", "1599.25", "1407.94", "207.94", "191.31",
    # 4: tokenizer log
    "1,024 rows of 256", "980 rows", "perplexity of row use 37", "5.2 bits",
    # 5: weather stations
    "weather station", "120, 60", "0.898", "2.45", "1.30 bits",
    # 6: bird calls
    "bird call", "5,000 recordings", "32 indices",
    # 7: conditional prior
    "0.456", "0.443", "37.5%", "34.7%", "40.3%", "0.413", "conditional prior",
]
hits = 0
for ph in phrases:
    for name, text in sources.items():
        for m in re.finditer(re.escape(ph), text):
            ctx = text[max(0, m.start() - 50): m.end() + 50].replace("\n", " ")
            print(f"[{ph}] in {name}: …{ctx}…")
            hits += 1
print("hits:", hits)
