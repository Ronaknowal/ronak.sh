"""The second run of the lesson: 200 training layouts with 6 invoices each instead of 20 with 60, and 1,800 steps instead of 800.

    python many_layouts.py distances 0      train one input with one seed (5 to 10 minutes; writes many-distances-0.pt)

The network and its training loop are those of tagger.py, and the 6 validation layouts are those of the first run.
"""
import itertools, random, sys
import invoices
from invoices import FONTS, HEADINGS, LABELS, NEW_PIECES, PIECES, make_document

TRAIN_SEED_2, TEST_SEED_2 = 4390, 4391           # both written down before anything was drawn with them


def new_layouts(rng, keys, first_id, group):
    """One layout for each combination of pieces. Wordings and fonts are dealt out evenly within the group."""
    layouts, decks = [], {}

    def deal(name, options):
        if not decks.get(name):
            decks[name] = rng.sample(options, len(options))
        return decks[name].pop()
    for i, key in enumerate(keys):
        layout = dict(zip(PIECES, key))
        layout["words"] = {k: deal((k, "w"), v) for k, v in LABELS.items()}
        layout["heads"] = {k: deal((k, "h"), v) for k, v in HEADINGS.items()}
        turned = i % 2 == 1                      # every second layout turns the order of the head round
        layout["head_order"] = layouts[-1]["head_order"][::-1] if turned else rng.sample(["number", "date", "due", "order", "sent", "customer"], 6)
        layout.update(id=first_id + i, group=group, turned=turned, font=deal("font", FONTS), size=rng.choice([20, 22, 24]), gap=rng.choice([1.5, 1.7, 1.9]),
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


def second_layouts():
    """200 training layouts, 30 test layouts with a new combination of known pieces, 12 with a new piece.

    There are 256 combinations. The test takes 30 that no layout of the first run has; training takes 200 of the
    others, without those of the validation layouts.
    """
    old = [(l["group"], tuple(l[k] for k in PIECES)) for l in invoices.make_layouts()]
    every = list(itertools.product(*PIECES.values()))
    rng = random.Random(TEST_SEED_2)
    free = [k for k in every if k not in {key for _, key in old}]
    test = rng.sample(free, 30)
    tests = new_layouts(rng, test, 3000, "new combination") + new_layouts(rng, rng.sample(every, 12), 3100, "new piece")
    rng = random.Random(TRAIN_SEED_2)
    allowed = [k for k in every if k not in set(test) | {key for group, key in old if group == "validation"}]
    return new_layouts(rng, rng.sample(allowed, 200), 4000, "train"), tests


if __name__ == "__main__":
    import torch
    import tagger
    kind, seed = sys.argv[1], int(sys.argv[2])
    training, _ = second_layouts()
    documents = [make_document(l, i, "train") for l in training for i in range(6)]
    validation = [make_document(l, i, "validation") for l in invoices.make_layouts() if l["group"] == "validation" for i in range(40)]
    vocabulary = tagger.make_vocabulary(documents)
    model, history, step, seconds = tagger.train(kind, seed, documents, validation, vocabulary, steps=1800)
    for row in history:
        print("step %4d  training loss %.4f  validation loss %.4f" % row)
    print(f"kept the weights of step {step}, {seconds:.0f} s")
    torch.save({"kind": kind, "vocabulary": vocabulary, "state": model.state_dict()}, f"many-{kind}-{seed}.pt")
