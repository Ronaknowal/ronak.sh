"""Practice leak check: search each practice task's answers and setup phrases in the rendered
body (practice section removed), every drawing label, every reachable lab state (readout and
drawing text over the full control grid) and every shipped programme and output file.

Usage: python -B leak-check.py <check-*.json from the browser sweep>
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
CODE = ROOT / "public" / "learn-code" / "streaming-sse"

PRACTICE = {
    "1 hand parse": ['{"a":', ' 1}', 'id: 12', ':ok', 'last event ID "12"', 'type "tool"'],
    "2 emoji": ['🙂', 'f0 9f 99 82', '🙂 ok'],
    "3 bursts": ['680 ms', '1,455', '1455', '425 ms', '2,048', '2048', '2,108', '124 bytes', '132 bytes', '1,755'],
    "4 agent": ['75 s', '50 s into', 'every 20 s', 'every 60 s'],
    "5 two logs": ['4,048', '92 events', '92 ×', '2.94 s', '3.62 s', '44 bytes'],
    "6 reconnect": ['c1:4', 'over 2 connections', '16 token events'],
    "7 arrival log": ['455 ms', '30.6', '245 / 8', '42, 93'],
    "8 grace": ['32,000', '6,400', '160 streams', '200 tokens'],
    "9 transport": ['pair-programming', 'corrections'],
}


def main(path):
    data = json.load(open(path, encoding="utf-8"))
    sources = {"body": data["bodyText"], "drawings": data["labText"]}
    for lab in data["labs"]:
        sources[lab["id"] + " states"] = "\n".join(lab["readouts"])
    for f in sorted(CODE.iterdir()):
        sources[f.name] = f.read_text(encoding="utf-8")
    hits = []
    for task, phrases in PRACTICE.items():
        for phrase in phrases:
            for name, text in sources.items():
                if phrase in text:
                    i = text.index(phrase)
                    hits.append((task, phrase, name, text[max(0, i - 50):i + 50].replace("\n", " ")))
    for h in hits:
        print(" | ".join(h))
    print(json.dumps({"tasks": len(PRACTICE), "phrases": sum(map(len, PRACTICE.values())),
                      "sources": len(sources), "hits": len(hits)}))


if __name__ == "__main__":
    main(sys.argv[1])
