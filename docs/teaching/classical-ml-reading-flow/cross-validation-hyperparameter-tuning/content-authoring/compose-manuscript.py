"""Compose the sections and insert each programme with its output."""
from pathlib import Path
import hashlib
import json
import re

OWNER = Path(__file__).resolve().parent


def bind(path):
    data = path.read_bytes()
    return {"path": path.relative_to(OWNER).as_posix(), "bytes": len(data),
            "sha256": hashlib.sha256(data).hexdigest()}


def programme(match):
    filename = match.group(1)
    source = OWNER / "programmes" / filename
    output = source.with_name(filename + ".stdout.txt")
    code = source.read_bytes().decode("utf8").rstrip("\n")
    shown = output.read_bytes().decode("utf8")
    shown = shown.replace("\r\n", "\n").rstrip("\n")
    stderr = source.with_name(filename + ".stderr.txt")
    if stderr.exists() and stderr.stat().st_size:
        raise ValueError(f"{filename} wrote to stderr; print warnings in its output instead.")
    return (f"<!-- Programme: programmes/{filename} -->\n\n"
            f"Save as `{filename}`.\n\n```python\n{code}\n```\n\n"
            f"Output:\n\n```text\n{shown}\n```\n")


def main():
    sections = sorted((OWNER / "sections").glob("[0-9][0-9]-*.md"))
    if len(sections) != 11:
        raise ValueError("All eleven sections must exist before composition.")
    opening = (OWNER / "opening.md").read_bytes().decode("utf8")
    text = opening + "\n\n" + "\n\n".join(path.read_bytes().decode("utf8") for path in sections)
    text = re.sub(r"<!-- Programme: ([\w.]+\.py) -->", programme, text)
    leftover = text.replace("<!-- Programme: programmes/", "")
    if "<!-- Programme" in leftover or "TODO" in text or "TBD" in text:
        raise ValueError("Unresolved authoring text remains in the manuscript.")
    destination = OWNER / "lesson.md"
    destination.write_bytes(text.encode("utf8"))
    record = {"schema": "classical21-whole-manuscript-composition/v2",
              "status": "revision 4 with author corrections to the independent content review; reviewer recheck required",
              "sources": [bind(path) for path in [OWNER / "opening.md", *sections]],
              "programme_bindings": [bind(path) for path in sorted((OWNER / "programmes").iterdir()) if path.is_file()],
              "lesson": bind(destination)}
    (OWNER / "composition.json").write_bytes((json.dumps(record, indent=2) + "\n").encode("utf8"))
    print(json.dumps(record["lesson"]))


if __name__ == "__main__":
    main()
