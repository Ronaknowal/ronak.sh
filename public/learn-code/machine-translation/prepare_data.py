"""Load sentence pairs, look for damage, and split them without leaks.

  python prepare_data.py                      the 57 Spanish-English pairs in sample-pairs.tsv
  python prepare_data.py --blender FOLDER     your own copy of Blender's interface translations

Blender is optional. The page's large counts were measured on version 4.5; another version
gives other counts.
"""
import argparse, collections, csv, gettext, json, random, re
from pathlib import Path

HERE = Path(__file__).parent
LANGUAGES = ["ca", "es", "fr", "sk"]                       # Catalan, Spanish, French, Slovak
PLACEHOLDER = re.compile(r"%[-+0-9.]*[a-zA-Z]+|\{[^}]*\}")  # %d, %s, {name}
TITLE = re.compile(r"^\[[^\]]+\]\s*:\s*")                   # "[Some title]: " in front of the text
NUMBER = re.compile(r"(?<![\w.])\d+(?![\w.])")


def flags(source, target):
    """Cheap checks. A flag is a reason to look at a pair, not proof that it is wrong."""
    found = []
    if source == target:
        found.append("copied")
    if TITLE.match(source) and not TITLE.match(target):
        found.append("title")
    if sorted(NUMBER.findall(source)) != sorted(NUMBER.findall(target)):
        found.append("number")
    if sorted(PLACEHOLDER.findall(source)) != sorted(PLACEHOLDER.findall(target)):
        found.append("placeholder")
    if not 0.4 <= len(source) / len(target) <= 2.5:
        found.append("length")
    return found


def load_sample():
    with open(HERE / "sample-pairs.tsv", encoding="utf8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def find_catalogue(folder, language):
    found = sorted(Path(folder).glob(f"**/locale/{language}/LC_MESSAGES/blender.mo"))
    return found[0] if found else None


def load_blender(folder):
    """{language: {english: translation}} for messages that carry no context label."""
    tables = {}
    for language in LANGUAGES:
        with open(find_catalogue(folder, language), "rb") as f:
            catalogue = gettext.GNUTranslations(f)._catalog
        tables[language] = {k: v for k, v in catalogue.items()
                            if isinstance(k, str) and k and "\x04" not in k}
    return tables


def group_near_duplicates(texts, threshold=0.6):
    """Texts whose word 1-2-gram TF-IDF cosine reaches the threshold share a group."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    plain = [re.sub(r"\W+", " ", PLACEHOLDER.sub("P", t).lower()).strip() for t in texts]
    X = TfidfVectorizer(token_pattern=r"\S+", ngram_range=(1, 2), sublinear_tf=True).fit_transform(plain)
    close = (X @ X.T).tocoo()
    parent = list(range(len(texts)))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    keep = (close.data >= threshold) & (close.row < close.col)
    for a, b in zip(close.row[keep], close.col[keep]):
        parent[root(a)] = root(b)
    return [root(i) for i in range(len(texts))]


def split_blender(tables, n_test=600, n_dev=300):
    """One split of the ENGLISH messages, shared by every language."""
    def usable(en):
        return (3 <= len(en.split()) <= 25 and "\n" not in en and
                all(en in tables[l] and tables[l][en] != en and "\n" not in tables[l][en] for l in LANGUAGES))

    english = [en for en in tables["es"] if usable(en)]
    group = group_near_duplicates(english)
    members = collections.defaultdict(list)
    for i, g in enumerate(group):
        members[g].append(i)
    rng = random.Random(0)
    groups = [m for m in members.values() if len(m) <= 20]
    rng.shuffle(groups)
    test, dev = [], []
    for m in groups:                                  # one message per group is held out ...
        if len(test) < n_test: test.append(rng.choice(m))
        elif len(dev) < n_dev: dev.append(rng.choice(m))
        else: break
    held = {group[i] for i in test + dev}             # ... and its whole group leaves training
    train = [i for i in range(len(english)) if group[i] not in held]
    rng.shuffle(train)

    def row(i):
        en = english[i]
        return {"en": en, **{l: TITLE.sub("", tables[l][en]) for l in LANGUAGES}}

    print(f"{len(english):,} usable messages in {len(members):,} near-duplicate groups")
    return {name: [row(i) for i in ids] for name, ids in [("train", train), ("dev", dev), ("test", test)]}


def add_blender_option(parser):
    parser.add_argument("--blender", metavar="FOLDER", help="folder that contains Blender (optional)")


def blender_or_none(folder):
    if folder and all(find_catalogue(folder, l) for l in LANGUAGES):
        return folder
    if folder:
        print(f"Looked under {folder} for locale/<language>/LC_MESSAGES/blender.mo in "
              f"{', '.join(LANGUAGES)} and did not find all four.")
    return None


NO_BLENDER = ("Blender is optional. To use it, pass the folder it is installed in:\n"
              "  --blender \"C:/Program Files/Blender Foundation/Blender 4.5\"")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_blender_option(parser)
    args = parser.parse_args()
    folder = blender_or_none(args.blender)

    if not folder:
        print(NO_BLENDER + "\nUsing the 57 written pairs in sample-pairs.tsv.\n")
        rows = load_sample()
        print(f"{'flags':<20}{'planted fault':<24}pair")
        for r in rows:
            f = flags(r["spanish"], r["english"])
            if f or r["planted_fault"]:
                print(f"{', '.join(f) or 'none':<20}{r['planted_fault'] or '-':<24}{r['spanish']} | {r['english']}")
        faulty = [r for r in rows if r["planted_fault"]]
        caught = sum(bool(flags(r["spanish"], r["english"])) for r in faulty)
        alarms = sum(bool(flags(r["spanish"], r["english"])) for r in rows if not r["planted_fault"])
        print(f"\n{caught} of {len(faulty)} planted faults flagged; {alarms} sound pair flagged too")
        return

    tables = load_blender(folder)
    print("Messages of 3 to 25 English words. Each cell counts flagged pairs.")
    names = ["copied", "number", "length", "placeholder"]
    print(f"{'language':<10}{'pairs':>8}" + "".join(f"{n:>13}" for n in names) + f"{'title, all':>13}")
    for l in LANGUAGES:
        count, n = collections.Counter(), 0
        for en, text in tables[l].items():
            if 3 <= len(en.split()) <= 25:
                n += 1
                count.update(flags(text, en))
        titles = sum(bool(TITLE.match(t)) for t in tables[l].values())
        print(f"{l:<10}{n:>8,}" + "".join(f"{count[c]:>13}" for c in names) + f"{titles:>13,}")
    data = split_blender(tables)
    print({k: len(v) for k, v in data.items()})
    out = HERE / "blender-split.json"
    out.write_text(json.dumps(data, ensure_ascii=False), encoding="utf8")
    print(f"wrote {out.name}: for your own runs; it holds Blender's text, so do not republish it")


if __name__ == "__main__":
    main()
