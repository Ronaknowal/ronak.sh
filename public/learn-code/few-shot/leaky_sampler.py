"""Practice 4: a sampler with a leak, its test and its repair. Run: python -B leaky_sampler.py"""
import numpy as np
from cards import score
from glyphs import Episodes, make_glyphs, split_signs


def deal(world, rng, signs, cards, way, shot, query, repaired):
    """Rows of world.flat() for many cards. Row = sign * 20 + writer."""
    chosen, support, asked = [], [], []
    for _ in range(cards):
        five = rng.choice(signs, way, replace=False)
        if repaired:
            who = np.array([rng.permutation(20)[:shot + query] for _ in five])
            examples, queries = who[:, :shot], who[:, shot:]
        else:
            examples = np.array([rng.choice(20, shot, replace=False) for _ in five])
            queries = np.array([rng.choice(20, query, replace=False) for _ in five])
        chosen.append(five)
        support.append(five[:, None] * 20 + examples)
        asked.append(five[:, None] * 20 + queries)
    return Episodes(np.array(chosen), np.array(support), np.array(asked))


def repeated(cards):
    """Share of queries that are also an example on their own card."""
    same = cards.query[:, :, :, None] == cards.support[:, :, None, :]
    return same.any(-1).mean()


if __name__ == "__main__":
    world = make_glyphs(203)
    signs = split_signs(world)["test"]
    for repaired in (False, True):
        cards = deal(world, np.random.default_rng(4), signs, 600, 5, 5, 15, repaired)
        print("repaired" if repaired else "as found", f"- queries that are also examples: {repeated(cards):.3f}, "
              f"nearest example {score(world.flat(), cards, 'nearest').mean():.3f}, class mean {score(world.flat(), cards).mean():.3f}")
