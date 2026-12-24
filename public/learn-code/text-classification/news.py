"""AG News rows and the split of the Text Preprocessing lesson: no near-copy crosses it.

Needs that lesson's folder beside this one (agnews.py, near_duplicates.py, text_rules.py) and the
file pairs.npz that near_duplicates.py writes. TEXT_WORK names the folder that holds it.
The licence of the texts is unknown, so no program here prints or saves one.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.append(str(HERE.parent / "text-preprocessing"))
os.environ.setdefault("TEXT_WORK", str(HERE.parent / "text-preprocessing" / "work"))

from agnews import CLASSES, N_TRAIN, group_ids, interval, load_rows, split_rows  # noqa: E402,F401
from text_rules import RECIPES, repair  # noqa: E402,F401

OUT = Path(os.environ.get("CLASSIFY_WORK", HERE / "work"))
OUT.mkdir(exist_ok=True, parents=True)


def load():
    """All rows, their classes, their near-copy groups and the rows of pool, tune and compare."""
    text, label = load_rows()
    group = group_ids()
    return text, label, group, split_rows(group)


def save(name, **values):
    (OUT / f"{name}.json").write_text(json.dumps(values), encoding="utf-8")


def saved(name):
    return json.loads((OUT / f"{name}.json").read_text(encoding="utf-8"))
