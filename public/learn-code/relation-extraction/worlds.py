"""Wordings, names and small generated worlds in which every right label is known."""
import random
from pathlib import Path

HERE = Path(__file__).parent
TYPES = {"founded": ("person", "company"), "works_for": ("person", "company"), "left": ("person", "company"),
         "born_in": ("person", "city"), "lives_in": ("person", "city"),
         "acquired": ("company", "company"), "based_in": ("company", "city")}
RELATIONS = list(TYPES)
TYPE_PAIRS = list(dict.fromkeys(TYPES.values()))
ALLOWED = {t: [r for r in RELATIONS if TYPES[r] == t] for t in TYPE_PAIRS}
SECOND = {"founded": ["works_for", "left"], "works_for": ["founded"], "left": ["founded"],
          "born_in": ["lives_in"], "lives_in": ["born_in"]}          # facts that can hold together
WRONG = {r: 0.35 if TYPES[r][0] == "person" else 0.20 for r in RELATIONS}   # set by us

NAMES = {   # train, dev and test share no first name, last name, company word or city
    "train": dict(first="Ada Benno Carla Dario Edda Femi Gita Hedda Iris Jonas Kira Leo".split(),
                  last="Marsh Tully Ortiz Lunde Okoro Pahl Weber Rossi Novak Haas Silva Frost".split(),
                  word="Cedar Northlight Halden Coral Sable Onyx Bracken Meadow".split(),
                  kind="Labs Steel Foods Motors Glass Tools Press Paper".split(),
                  city="Derby Lisbon Turin Rennes Siena Krakow Metz Utrecht Seville Dresden Bristol Verona Tampere Zagreb Lille Odense Gdynia Split Bologna Reims".split()),
    "dev": dict(first="Mina Nils Olive Pavel Quinn Rosa".split(), last="Adler Bohm Costa Dunn Engel Fors".split(),
                word="Pine Ruby Comet Fable Echo".split(), kind="Bikes Toys Boats Tiles".split(),
                city="Trieste Bruges Vaasa Poznan Cadiz Kassel Lund Dundee".split()),
    "test": dict(first="Selma Tariq Una Vasco Wanda Xaver Yusuf Zelda".split(),
                 last="Grau Hollis Ilves Jansen Kovac Lamb Meier Nyberg".split(),
                 word="Tundra Violet Walnut Saffron Indigo Jasper".split(), kind="Radio Shoes Clocks Lamps Yachts Maps".split(),
                 city="Parma Rostock Murcia Tromso Namur Perugia Kaunas Exeter Coimbra Uppsala Bergamo Plzen".split())}


def load_wordings(path=HERE / "wordings.txt"):
    rows, cell, types = [], None, None
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        if line.startswith("=="):
            _, cell, *types = line.split()
            types, n = tuple(types), 0
            continue
        looks, travels, text = None, None, line
        if cell == "none":
            looks, travels, text = (None if x == "-" else x for x in line.split(" ; ", 2))
        part = "train" if n < (24 if cell == "none" else 16) else "dev"
        rows.append(dict(part=part, cell=cell, types=types, text=text, looks=looks, travels=travels,
                         labels=() if cell == "none" else (cell,)))
        n += 1
    return rows


def all_names(part):
    n = NAMES[part]
    return {"person": [f"{a} {b}" for a in n["first"] for b in n["last"]],
            "company": [f"{a} {b}" for a in n["word"] for b in n["kind"]], "city": n["city"]}


def make_world(wordings, part, pairs, seed, companion_rate=0.10, scattered=False, related=0.40, in_list=0.70, two=0.15):
    """Rows: one sentence about one ordered pair, with its right labels and the facts the list holds for the pair.

    companion_rate: how often a sentence about an unrelated pair uses a companion wording.
    scattered: wrong sentences are drawn evenly from all none wordings; the rates are then not used.
    """
    rng, names = random.Random(seed), all_names(part)
    cells = {}
    for w in wordings:
        cells.setdefault((w["types"], w["cell"]), []).append(w)
    rows, seen = [], set()
    while len(seen) < pairs:
        types = rng.choice(TYPE_PAIRS)
        a, b = rng.choice(names[types[0]]), rng.choice(names[types[1]])
        if a == b or (a, b) in seen or (b, a) in seen:
            continue
        seen.add((a, b))
        facts = []
        if rng.random() < related:
            facts = [rng.choice(ALLOWED[types])]
            if facts[0] in SECOND and rng.random() < two:
                facts.append(rng.choice(SECOND[facts[0]]))
        listed = [r for r in facts if rng.random() < in_list]
        for _ in range(rng.choice((1, 2, 3, 4))):
            said = rng.choice(facts) if facts else None
            if said and rng.random() >= WRONG[said]:
                w = rng.choice(cells[types, said])
            else:
                pool = cells[types, "none"]
                if not scattered:
                    if said:
                        travels = [x for x in pool if x["travels"] in facts]
                        others = [x for x in pool if x["travels"] is None]
                        pool = travels if rng.random() < 0.80 else others
                    else:
                        want = rng.random() < companion_rate
                        pool = [x for x in pool if bool(x["travels"]) == want]
                w = rng.choice(pool)
            extra = {"{P}": rng.choice([x for x in names["person"] if x != a]),
                     "{C}": rng.choice([x for x in names["company"] if x not in (a, b)]),
                     "{L}": rng.choice([x for x in names["city"] if x != b])}
            row = dict(pair=len(seen), types=types, first=a, second=b, wording=w, extra=extra, swapped=False,
                       said=list(w["labels"]), listed=listed, facts=facts)
            rows.append(row)
            if types == ("company", "company"):
                rows.append(dict(row, pair=-len(seen), swapped=True, said=[], listed=[], facts=[]))
    return rows


def fill(text, first, second, extra=()):
    """Put names in; `first` and `second` may be marked names."""
    for slot, name in {"{A}": first, "{B}": second, **dict(extra)}.items():
        text = text.replace(slot, name)
    return text


def asked(row):
    """The ordered pair the item asks about: (first, second)."""
    return (row["second"], row["first"]) if row["swapped"] else (row["first"], row["second"])


def marked(row, hide_names=False):
    """@ * person * Ada Marsh @ founded # ^ company ^ Cedar Labs #: typed markers made of known characters."""
    first, second = row["types"] if hide_names else asked(row)
    a = f"@ * {row['types'][0]} * {first} @"
    b = f"# ^ {row['types'][1]} ^ {second} #"
    extra = {"{P}": "person", "{C}": "company", "{L}": "city"} if hide_names else row["extra"]
    return fill(row["wording"]["text"], *((b, a) if row["swapped"] else (a, b)), extra)
