"""Generate src/learn/data/conditioning-stability-examples.js from the lesson's complete programs.

Each program lives in scripts/conditioning-stability-programmes/<id>.py; programmes.json gives
their order, title and the question shown before each one. Every program is formatted with
black (the AST must not change), executed, and stored with its captured output.
Run from the application root with `python -B`.
"""
import ast
import contextlib
import io
import json
import sys
from pathlib import Path

import black

sys.dont_write_bytecode = True
PROGRAMMES = Path("scripts/conditioning-stability-programmes")
OUTPUT = Path("src/learn/data/conditioning-stability-examples.js")


def main():
    output = []
    for entry in json.loads((PROGRAMMES / "programmes.json").read_text(encoding="utf-8")):
        key = entry["id"]
        code = (PROGRAMMES / f"{key}.py").read_text(encoding="utf-8")
        formatted = black.format_str(code.strip() + "\n", mode=black.FileMode())
        assert ast.dump(ast.parse(code)) == ast.dump(ast.parse(formatted))
        stream = io.StringIO()
        with contextlib.redirect_stdout(stream):
            exec(compile(formatted, f"conditioning-{key}.py", "exec"), {"__name__": "__main__"})
        output.append({"id": key, "title": entry["title"], "question": entry["question"],
                       "code": formatted, "expected": stream.getvalue().rstrip()})
    OUTPUT.write_text("export const conditioningStabilityExamples = " + json.dumps(output, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8", newline="\n")
    print(f"Executed and captured {len(output)} complete programs: {OUTPUT}")


if __name__ == "__main__":
    main()
