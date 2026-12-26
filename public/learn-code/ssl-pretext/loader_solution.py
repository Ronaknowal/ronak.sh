"""Practice 4, the answer: the faulty loader, the repaired one, and two other ways, each trained on blank paper."""
import prints
from loader import as_jpeg, exam_on_blank_paper, load

WAYS = {"as given": load, "turn, then save (the repair)": lambda p, k: as_jpeg(prints.turn(p, k)),
        "save, then turn": lambda p, k: prints.turn(as_jpeg(p), k), "never save": prints.turn}
for name, way in WAYS.items():
    print(f"{name:<30}", *(f"{exam_on_blank_paper(way, seed=s):.3f}" for s in (0, 1)), flush=True)
