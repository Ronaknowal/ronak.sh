"""How often must a translator see more than the message? Needs your own copy of Blender.

Blender marks some messages with the place where they are used, so one English message can have
several human translations. A translator that sees only the message must give one answer for all.
"""
import argparse, collections, gettext
from prepare_data import NO_BLENDER, add_blender_option, blender_or_none, find_catalogue

NAMES = {"es": "Spanish", "fr": "French", "sk": "Slovak"}


def uses(folder, language):
    """{english message: {place: translation}}"""
    with open(find_catalogue(folder, language), "rb") as f:
        catalogue = gettext.GNUTranslations(f)._catalog
    table = collections.defaultdict(dict)
    for key, text in catalogue.items():
        if isinstance(key, str) and key:
            place, _, message = key.rpartition("\x04")
            table[message][place] = text
    return table


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    add_blender_option(parser)
    folder = blender_or_none(parser.parse_args().blender)
    if not folder:
        print(NO_BLENDER + "\nThe counts measured with Blender 4.5 are in results-context.txt.")
        return
    for language, name in NAMES.items():
        table = uses(folder, language)
        several = [places for places in table.values() if len(places) > 1]
        total = sum(map(len, several))
        # the best single answer per message is the one people chose most often
        most = sum(max(collections.Counter(places.values()).values()) for places in several)
        print(f"{name}: {len(several):,} messages in several places, {total:,} uses, one answer each matches at most {most:,}")
        print("  New:", ", ".join(f"{word} {n}" for word, n in collections.Counter(table["New"].values()).most_common()))


if __name__ == "__main__":
    main()
