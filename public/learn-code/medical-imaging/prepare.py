"""Draws the patients of one group and stores them. Every second patient has a nodule.
python prepare.py <folder> train1|train2|train3|validation
python prepare.py <folder> test <first> <last>     patients first to last - 1, on every scanner; one file per scanner"""
import glob, os, pickle, sys
import numpy as np
from drawn_chest import draw
from scanners import CONDITIONS, read

GROUPS = {'train1': (100000, 60), 'train2': (110000, 60), 'train3': (120000, 60), 'validation': (200000, 60), 'test': (600000, 200)}      # 500000 to 500199: a first test, spoiled by tied scores and given up


def cases(folder, group, scanner='A'):
    """All patients of a group on one scanner, in order."""
    out = []
    for path in sorted(glob.glob(os.path.join(folder, f"{group}-{scanner.replace(' ', '-')}-[0-9]*.pkl"))):
        with open(path, 'rb') as f:
            out += pickle.load(f)
    assert [p['seed'] for p in out] == list(range(GROUPS[group][0], GROUPS[group][0] + len(out))) and out
    return out


if __name__ == '__main__':
    folder, group = sys.argv[1:3]; seed, count = GROUPS[group]; os.makedirs(folder, exist_ok=True)
    first, last = map(int, sys.argv[3:5]) if len(sys.argv) > 3 else (0, count)
    out = {name: [] for name in (CONDITIONS if group == 'test' else ['A'])}
    for i in range(first, last):
        p = draw(seed + i, i % 2 == 0)
        for name in out:
            hu, lung, truth, spacing = read(p, name)
            out[name].append(dict(seed=seed + i, balls=p['balls'], scan=(hu.astype('i2'), np.packbits(lung), np.packbits(truth), spacing)))
    for name, patients in out.items():
        path = os.path.join(folder, f"{group}-{name.replace(' ', '-')}-{first:03d}.pkl")
        with open(path + '.part', 'wb') as f:
            pickle.dump(patients, f)
        os.replace(path + '.part', path)
    print(group, last - first, 'patients', sum(len(p['balls']) for p in patients), 'nodules')
