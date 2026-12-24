"""Draw the notice, with the true text, box and order of every line.

    python page.py                 with a font that comes with matplotlib
    python page.py my-font.ttf     with your own
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

LEFT = ("Members borrowed 412 packets this year and returned 385.* The missing 27 are mostly beans. "
        "If you still have one, dry the seed and post it to Kole Marsh before 14 October.")
RIGHT = ("The library opens on Saturday from 9:30 to 12:15. We have room for 100 members, and the season fee is 6.50. "
         "Gifts so far come to 408.50. A copy of this notice is in the shed.")
TABLE = [("Crop", "Packets", "Fee"), ("Climbing beans", "14", "1.40"), ("Red kale", "6", "0.60"),
         ("Leeks", "4", "0.40"), ("Beetroot", "3", "0.30"), ("Total", "27", "2.70")]


def wrap(text, font, width):
    """Fill lines word by word."""
    lines = [""]
    for word in text.split():
        longer = (lines[-1] + " " + word).strip()
        if font.getlength(longer) <= width:
            lines[-1] = longer
        else:
            lines.append(word)
    return lines


def draw(font_file, width=1654, margin=110, gutter=70):
    """A page 1654 pixels wide: A4 at 200 pixels per inch."""
    picture = Image.new("L", (width, 2400), 255)
    pen, lines = ImageDraw.Draw(picture), []

    def put(x, y, text, size, block):
        font = ImageFont.truetype(font_file, size)
        pen.text((x, y), text, font=font, fill=20)
        lines.append({"text": text, "box": [round(v) for v in pen.textbbox((x, y), text, font=font)], "block": block})

    put(margin, 90, "Millbrook Seed Library", 64, "title")
    column, low = (width - 2 * margin - gutter) // 2, 0
    for block, text, x in (("left", LEFT, margin), ("right", RIGHT, margin + column + gutter)):
        for k, line in enumerate(wrap(text, ImageFont.truetype(font_file, 34), column)):
            put(x, 230 + 52 * k, line, 34, block)
            low = max(low, 230 + 52 * (k + 1))
    y = low + 60
    put(margin, y, "Packets still to be returned", 38, "heading")
    for row, cells in enumerate(TABLE):
        for x, cell in zip((margin, margin + 720, margin + 1150), cells):
            put(x, y + 80 + 62 * row, cell, 34, "table")
    y += 80 + 62 * len(TABLE) + 40
    put(margin, y, "* Counted on 3 September by two volunteers.", 26, "footnote")
    return picture.crop((0, 0, width, y + 110)), lines


if __name__ == "__main__":
    if len(sys.argv) > 1:
        font_file = sys.argv[1]
    else:
        import matplotlib
        font_file = os.path.join(matplotlib.get_data_path(), "fonts", "ttf", "DejaVuSerif.ttf")
    picture, lines = draw(font_file)
    picture.save("my-notice.png")
    with open("my-notice.json", "w") as file:
        json.dump({"dpi": 200, "size": list(picture.size), "lines": lines}, file, indent=0)
    print("my-notice.png", picture.size, " lines:", len(lines))
    for line in lines[:4]:
        print(line["block"], line["box"], line["text"])
