"""Make invented invoices: content, layout, words with boxes, and the true record.

    python invoices.py          draws the lesson's invoice: invoice.png and invoice.json

Every firm, person, number and amount is made up.
"""
import functools, json, os, random
from PIL import Image, ImageDraw, ImageFont
import matplotlib

W, H = 1240, 1754                       # A4 at 150 pixels per inch
TRAIN_SEED, TEST_SEED = 5, 2612            # the second one was written down before anything was drawn with it
FIELDS = ["number", "date", "due", "subtotal", "tax", "total"]
COLUMNS = ["description", "quantity", "price", "amount"]
FONTS = ["DejaVuSans.ttf", "DejaVuSerif.ttf", "STIXGeneral.ttf", "DejaVuSansMono.ttf"]

# The wordings of every label. All of them occur in the training layouts.
LABELS = {
    "number": ["Invoice no.", "Invoice number", "Invoice"], "date": ["Invoice date", "Date", "Issued"],
    "due": ["Due date", "Payment due", "Pay by"], "order": ["Order no.", "Your order", "Order number"],
    "sent": ["Delivered", "Delivery date", "Sent on"], "customer": ["Customer no.", "Your account", "Customer number"], "subtotal": ["Subtotal", "Net", "Goods total"],
    "tax": ["Tax", "VAT", "Sales tax"], "delivery": ["Delivery", "Postage", "Carriage"],
    "total": ["Total", "Invoice total", "Grand total"], "balance": ["Previous balance", "Brought forward", "Earlier balance"],
    "to_pay": ["Amount due", "Balance due", "Please pay"],
}
HEADINGS = {"description": ["Item", "Description"], "quantity": ["Quantity", "Qty"], "price": ["Unit price", "Each"], "amount": ["Amount", "Line total"]}
COLUMN_ORDERS = [["description", "quantity", "price", "amount"], ["quantity", "description", "price", "amount"],
                 ["description", "price", "quantity", "amount"], ["description", "quantity", "amount", "price"]]
SUM_ORDERS = [["subtotal", "tax", "delivery", "total", "balance", "to_pay"], ["balance", "subtotal", "tax", "delivery", "total", "to_pay"],
              ["total", "tax", "delivery", "subtotal", "balance", "to_pay"], ["total", "subtotal", "tax", "delivery", "balance", "to_pay"]]
PIECES = {"head_side": ["right", "below"], "head_place": ["left", "right"], "sum_side": ["right", "below"], "sum_place": ["left", "right"],
          "sum_order": [0, 1, 2, 3], "columns": [0, 1, 2, 3]}
NEW_PIECES = ["totals above the table", "value above its label", "totals in two columns"]


def make_layouts():
    """20 training, 6 validation and 36 test layouts: 24 new combinations and 12 with a new piece."""
    rng, layouts, used = random.Random(TRAIN_SEED), [], set()
    groups = ["train"] * 20 + ["validation"] * 6 + ["new combination"] * 24 + ["new piece"] * 12
    decks = {}

    def deal(name, options):            # every option turns up equally often within a group
        if not decks.get(name):
            decks[name] = rng.sample(options, len(options))
        return decks[name].pop()
    for i, group in enumerate(groups):
        if i == 20:
            rng = random.Random(TEST_SEED)
        while True:
            layout = {k: deal((group, k), v) for k, v in PIECES.items()}
            key = tuple(layout.values())
            if key not in used:
                break
        used.add(key)
        layout["words"] = {k: deal((group, k, "w"), v) for k, v in LABELS.items()}
        layout["heads"] = {k: deal((group, k, "h"), v) for k, v in HEADINGS.items()}
        # Every second layout of a group turns the order round, so that no field is usually first or last.
        turned = layouts and layouts[-1]["group"] == group and not layouts[-1]["turned"]
        layout["head_order"] = layouts[-1]["head_order"][::-1] if turned else rng.sample(["number", "date", "due", "order", "sent", "customer"], 6)
        layout["turned"] = bool(turned)
        layout.update(id=i, group=group, font=deal((group, "font"), FONTS), size=rng.choice([20, 22, 24]), gap=rng.choice([1.5, 1.7, 1.9]),
                      margin=rng.choice([80, 100, 120]), span=rng.choice([300, 360, 420]), dates=rng.choice(["iso", "slash", "dot"]),
                      code=rng.choice(["{}", "A-{}", "{}/26"]), rate=rng.random() < 0.5, piece=None)
        if group == "new piece":
            layout["piece"] = NEW_PIECES[i % 3]
            if layout["piece"] != NEW_PIECES[0]:
                layout["sum_side"] = "right" if layout["piece"] == NEW_PIECES[2] else "below"
            if layout["piece"] == NEW_PIECES[1]:
                layout["head_side"] = "below"
        layouts.append(layout)
    return layouts


ENDS = {"train": ["ford", "mere", "wick", "holt"], "validation": ["stow", "beck"], "test": ["combe", "thorpe", "garth", "leigh"]}
STARTS = {"train": ["Al", "Bren", "Cor", "Dun", "Es", "Fen", "Gar", "Hol"], "validation": ["Ing", "Jor", "Kel"], "test": ["Lan", "Mar", "Nor", "Os", "Pel", "Quin", "Ros"]}
TRADES = {"train": ["Paper", "Timber", "Tools", "Glass"], "validation": ["Metals", "Rope"], "test": ["Canvas", "Lamps", "Tiles"]}
KINDS = {"train": "round flat small large plain heavy light double single narrow".split(), "validation": "wide short curved".split(), "test": "folded hollow square thick smooth ribbed".split()}
GOODS = {"train": "hinges brackets screws panels boards nails washers handles bolts shelves frames hooks sheets trays clips pegs jars rails posts knobs".split(),
         "validation": "cords pulleys rings pins wedges straps".split(), "test": "tubes lids blocks rods bowls mats caps springs rollers discs crates plugs".split()}
MATERIAL = {"train": "steel oak brass pine copper felt".split(), "validation": "zinc ash".split(), "test": "walnut tin rubber cork".split()}


@functools.lru_cache(None)
def load_font(name, size):
    return ImageFont.truetype(os.path.join(matplotlib.get_data_path(), "fonts", "ttf", name), size)


@functools.lru_cache(None)
def extent(name, size, word):
    return load_font(name, size).getbbox(word), load_font(name, size).getlength(word + " ")


def money(cents):
    return f"{cents // 100:,}.{cents % 100:02d}"


def day(rng, style, month):
    d, m = rng.randint(1, 28), month
    return {"iso": f"2026-{m:02d}-{d:02d}", "slash": f"{d:02d}/{m:02d}/2026", "dot": f"{d:02d}.{m:02d}.2026"}[style]


def make_content(rng, layout, split, misprint=False):
    """What one invoice says. An entry is left out when it has no label; a blank one has a label and no value."""
    pick = lambda table: rng.choice(table[split])
    rows = []
    for _ in range(rng.randint(1, 6)):
        text = [pick(KINDS), pick(MATERIAL), pick(GOODS)][rng.choice([0, 0, 1, 2]):]
        if rng.random() < 0.2:
            text += ["with", pick(MATERIAL), pick(GOODS)]          # long: printed on two lines
        quantity, price = rng.randint(1, 20), rng.randint(10, 1800) * 5
        rows.append({"description": " ".join(text), "quantity": quantity, "price": price, "amount": quantity * price})
    out = {"supplier": f"{pick(STARTS)}{pick(ENDS)} {pick(TRADES)}", "customer": f"{pick(STARTS)}{pick(ENDS)} {pick(TRADES)}", "rows": rows}
    subtotal = sum(r["amount"] for r in rows)
    rate = rng.choice([5, 10, 20])
    tax = round(subtotal * rate / 100) if rng.random() < 0.9 else None
    delivery = rng.randint(6, 60) * 50 if rng.random() < 0.1 else None
    total = subtotal + (tax or 0) + (delivery or 0)
    balance = rng.randint(100, 40000) if rng.random() < 0.5 else None
    due_total = total + (balance or 0)
    if misprint:                                                   # one printed digit of the total is wrong
        digits = list(str(total)); i = rng.randrange(len(digits))
        digits[i] = rng.choice([d for d in "123456789" if d != digits[i]]); total = int("".join(digits))
    code = lambda: layout["code"].format(rng.randint(10000, 99999))
    month, u = rng.randint(1, 9), rng.random()
    values = {"number": code(), "date": day(rng, layout["dates"], month + 1), "due": day(rng, layout["dates"], month + 2), "order": code() if rng.random() < 0.95 else None, "customer": code() if rng.random() < 0.95 else None,
              "sent": day(rng, layout["dates"], month + rng.choice([0, 3])) if rng.random() < 0.95 else None}
    order = list(layout["head_order"])
    out["state"] = "absent" if u < 0.25 else "blank" if u < 0.35 else "given"
    if out["state"] == "absent":
        values["due"] = None
    if out["state"] == "blank":
        values["due"] = ""
        if values["sent"] and rng.random() < 0.7:                  # another date stands right after the empty label
            order.remove("sent"); order.insert(order.index("due") + 1, "sent")
    out["head"] = [(k, values[k]) for k in order if values[k] is not None]
    sums = {"subtotal": subtotal, "tax": tax, "delivery": delivery, "total": total, "balance": balance, "to_pay": None if balance is None else due_total}
    out["sums"] = [(k, money(sums[k])) for k in SUM_ORDERS[layout["sum_order"]] if sums[k] is not None]
    out.update(rate=rate, has_delivery=delivery is not None, has_balance=balance is not None, misprint=misprint)
    return out


def set_page(content, layout):
    """Place the words. Returns a list of {text, box, tag, row}; tag is a field, a column or None."""
    size = layout["size"]
    font = load_font(layout["font"], size)
    step, m, words = round(size * layout["gap"]), layout["margin"], []

    def put(text, x, y, tag=None, row=None, right=False):
        if right:
            x -= font.getlength(text)
        for word in text.split():
            box, advance = extent(layout["font"], size, word)
            words.append({"text": word, "box": [round(x + box[0]), round(y + box[1]), round(x + box[2]), round(y + box[3])], "tag": tag, "row": row})
            x += advance

    def pairs(entries, x, y, side, width, right_values):
        """Labels with their values beside, below or above them. Returns the next free y."""
        names = [layout["words"][k] + (f" ({content['rate']}%)" if k == "tax" and layout["rate"] else "") for k, _ in entries]
        tags = [k if k in FIELDS else None for k, _ in entries]
        if side == "right":
            for name, tag, (_, value) in zip(names, tags, entries):
                put(name, x, y)
                put(value, x + width if right_values else x + width - 160, y, tag, right=right_values)
                y += step
            return y
        column = 34 + max(font.getlength(text) for (_, value), name in zip(entries, names) for text in (name, value))
        each = max(1, int((width + 34) // column))
        for start in range(0, len(entries), each):
            part = list(zip(names, tags, entries))[start:start + each]
            for i, (name, tag, (_, value)) in enumerate(part):
                up = side == "above"
                put(name, x + i * column, y + (size * 1.3 if up else 0))
                put(value, x + i * column, y + (0 if up else size * 1.3), tag)
            y += round(size * 2.9)
        return y

    put(content["supplier"], m, 70); put(content.get("street", "14 Mill Lane"), m, 70 + step); put("INVOICE", W - m, 70, right=True)
    wide = 520 if layout["head_side"] == "right" else 620
    head_x, name_x = (m, W - m - 330) if layout["head_place"] == "left" else (W - m - wide, m)
    top = 70 + 3 * step
    put("To", name_x, top); put(content["customer"], name_x, top + step)
    side = layout["head_side"]
    y = pairs(content["head"], head_x, top, "above" if side == "below" and layout["piece"] == NEW_PIECES[1] else side, wide - 80, False)
    y = max(y, top + 3 * step) + step

    def summary(y):
        entries, piece = content["sums"], layout["piece"]
        if piece == NEW_PIECES[2]:
            half = (len(entries) + 1) // 2
            return max(pairs(entries[:half], m, y, "right", 420, True), pairs(entries[half:], W - m - 420, y, "right", 420, True))
        if layout["sum_side"] == "right":
            x = m if layout["sum_place"] == "left" else W - m - layout["span"] - 160
            return pairs(entries, x, y, "right", layout["span"] + 160, True)
        return pairs(entries, m if layout["sum_place"] == "left" else m + 60, y, "above" if piece == NEW_PIECES[1] else "below", W - 2 * m - 60, False)

    if layout["piece"] == NEW_PIECES[0]:
        y = summary(y) + step
    order = COLUMN_ORDERS[layout["columns"]]
    widths = {"description": 400, "quantity": 130, "price": 190, "amount": 190}
    share, x, place = (W - 2 * m) / sum(widths.values()), m, {}
    for c in order:
        place[c] = x if c == "description" else x + widths[c] * share - 20
        x += widths[c] * share
    for c in order:
        put(layout["heads"][c], place[c], y, right=c != "description")
    y += step
    for r, row in enumerate(content["rows"]):
        parts = row["description"].split(" with ")
        put(parts[0], place["description"], y, "description", r)
        for c, text in (("quantity", str(row["quantity"])), ("price", money(row["price"])), ("amount", money(row["amount"]))):
            put(text, place[c], y, c, r, right=True)
        if len(parts) > 1:
            y += round(size * 1.25)
            put("with " + parts[1], place["description"], y, "description", r)
        y += step
    y += step // 2
    if layout["piece"] != NEW_PIECES[0]:
        y = summary(y)
    put(content.get("foot", "Thank you. Invented example, not a real invoice."), m, y + step)
    return words


def reading_order(words):
    """Row by row: a word joins the row whose first word's middle lies within its own height."""
    rows = []
    for w in sorted(words, key=lambda w: (w["box"][1] + w["box"][3], w["box"][0])):
        middle = (w["box"][1] + w["box"][3]) / 2
        if rows and abs(middle - rows[-1][0]) < 0.6 * max(8, rows[-1][1]):
            rows[-1][2].append(w)
        else:
            rows.append((middle, w["box"][3] - w["box"][1], [w]))
    return [w for _, _, row in rows for w in sorted(row, key=lambda w: w["box"][0])]


def make_document(layout, number, split, misprint=False):
    rng = random.Random(f"{layout['id']}-{number}-{split}-{misprint}" + ("" if split == "train" else f"-{TEST_SEED}"))
    source = split if split in ("train", "validation") else "test"
    content = make_content(rng, layout, source, misprint)
    words = reading_order(set_page(content, layout))
    record = {f: next((w["text"] for w in words if w["tag"] == f), "") for f in FIELDS}
    items = [{c: " ".join(w["text"] for w in words if w["row"] == r and w["tag"] == c) for c in COLUMNS} for r in range(len(content["rows"]))]
    return {"id": f"{layout['id']}-{number}" + ("m" if misprint else ""), "layout": layout["id"], "words": words, "record": record, "items": items,
            "state": content["state"], "delivery": content["has_delivery"], "balance": content["has_balance"], "misprint": misprint}


def draw(words, layout):
    picture = Image.new("L", (W, H), 255); pen = ImageDraw.Draw(picture)
    font = load_font(layout["font"], layout["size"])
    for w in words:
        left, top, _, _ = font.getbbox(w["text"])
        pen.text((w["box"][0] - left, w["box"][1] - top), w["text"], font=font, fill=15)
    return picture


STORY = {"supplier": "Tilsby Print Works", "customer": "Millbrook Seed Library", "rate": 10, "foot": "Invented example, not a real invoice.",
         "rows": [{"description": "Seed packets, printed", "quantity": 4, "price": 1250, "amount": 5000}, {"description": "Catalogue, folded", "quantity": 2, "price": 3000, "amount": 6000},
                  {"description": "Labels", "quantity": 10, "price": 125, "amount": 1250}],
         "head": [("number", "20417"), ("date", "2026-10-05"), ("due", ""), ("sent", "2026-10-02")],
         "sums": [("subtotal", "122.50"), ("tax", "12.25"), ("total", "134.75"), ("balance", "45.25"), ("to_pay", "180.00")]}
STORY_LAYOUT = {"font": "DejaVuSans.ttf", "size": 26, "gap": 1.7, "margin": 90, "span": 300, "head_side": "right", "head_place": "right", "sum_side": "right", "sum_place": "right", "columns": 0, "piece": None, "rate": True,
                "words": {k: v[0] for k, v in LABELS.items()}, "heads": {k: v[0] for k, v in HEADINGS.items()}}

if __name__ == "__main__":
    words = reading_order(set_page(STORY, STORY_LAYOUT))
    bottom = max(w["box"][3] for w in words) + 60
    draw(words, STORY_LAYOUT).crop((0, 0, W, bottom)).save("invoice.png", optimize=True)
    record = {f: next((w["text"] for w in words if w["tag"] == f), "") for f in FIELDS}
    json.dump({"size": [W, bottom], "words": words, "record": record}, open("invoice.json", "w"), indent=0)
    print(len(words), "words;", record)
