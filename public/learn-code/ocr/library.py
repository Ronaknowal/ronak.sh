"""Read the notice with Tesseract: words, boxes, confidences, and the checks a person would make.

Tesseract is a separate program (https://tesseract-ocr.github.io). With --easyocr the notice is also
read by EasyOCR, if it is installed and its weights are already on this computer.
"""
import csv, io, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def tesseract(picture, mode=3, dpi=200, language="eng"):
    """Words with boxes [x1, y1, x2, y2] in edge coordinates and a confidence from 0 to 100."""
    done = subprocess.run(["tesseract", picture, "stdout", "-l", language, "--psm", str(mode), "--dpi", str(dpi), "tsv"],
                          capture_output=True, check=True, env={**os.environ, "OMP_THREAD_LIMIT": "1"})
    rows = csv.DictReader(io.StringIO(done.stdout.decode("utf-8")), delimiter="\t", quoting=csv.QUOTE_NONE)
    words = []
    for row in rows:
        if row["level"] == "5" and row["text"].strip():
            x, y, w, h = (int(row[k]) for k in ("left", "top", "width", "height"))
            words.append({"text": row["text"], "box": [x, y, x + w, y + h], "confidence": float(row["conf"])})
    return words


def inside(word, box):
    x, y = (word["box"][0] + word["box"][2]) / 2, (word["box"][1] + word["box"][3]) / 2
    return box[0] <= x <= box[2] and box[1] <= y <= box[3]


if __name__ == "__main__":
    picture = os.path.join(HERE, "notice.png")
    truth = json.load(open(os.path.join(HERE, "notice.json")))["lines"]
    if not shutil.which("tesseract"):
        sys.exit("Tesseract is not installed, or not on the path.")
    print(subprocess.run(["tesseract", "--version"], capture_output=True, text=True).stdout.splitlines()[0])
    words = tesseract(picture)
    print(len(words), "words. The first ones, in the order Tesseract gives them:")
    print(" ", " ".join(w["text"] for w in words[3:16]))

    by_line = [" ".join(w["text"] for w in words if inside(w, line["box"])) for line in truth]
    print("lines whose words are all right, when grouped by the true boxes:", sum(a == b["text"] for a, b in zip(by_line, truth)), "of", len(truth))
    print("least certain words:", ", ".join(f"{w['text']} {w['confidence']:.0f}" for w in sorted(words, key=lambda w: w["confidence"])[:4]))

    title = truth[0]["box"]
    mine = [w["box"] for w in words if inside(w, title)]
    print("title, true box", title, " from Tesseract", [min(b[0] for b in mine), min(b[1] for b in mine), max(b[2] for b in mine), max(b[3] for b in mine)])

    column = [text for text, line in zip(by_line, truth) if line["block"] == "table" and line["box"][0] > 1200][1:]
    good = all(re.fullmatch(r"\d+\.\d\d", text) for text in column)
    cents = [round(float(text) * 100) for text in column] if good else []
    print("fees", column, "- all amounts well formed:", good, "- rows add up to the total:", good and sum(cents[:-1]) == cents[-1])

    if "--easyocr" in sys.argv:
        import easyocr
        reader = easyocr.Reader(["en"], gpu=False, download_enabled=False, verbose=False)
        found = reader.readtext(picture)
        print("\nEasyOCR", easyocr.__version__, "-", len(found), "regions, each with four corners:")
        for corners, text, confidence in found[:6]:
            print(" ", [[int(v) for v in point] for point in corners], repr(text), round(float(confidence), 2))
