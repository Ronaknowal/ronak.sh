"""python rivals_on_towns.py   (PyTorch on the processor, seconds)
The three written rules on the very towns of the final networks: towns 31 to 40, the same regulars
and the same reading program (town.py), fresh evenings. rivals.py does the same in NumPy on towns of
its own; this program checks that the rules do as well on the networks' towns.
The limit for "similar enough" is the one rivals.py chose on town 21."""
import json, os, torch
from net import L, N
from town import Towns

torch.set_num_threads(1)
HERE = os.path.dirname(os.path.abspath(__file__))
LIMIT = json.load(open(os.path.join(HERE, "runs", "rivals.json")))["limit"]
EVENINGS = 1024


def unit(v):
    return v / v.norm(dim=-1, keepdim=True)


arms = [dict(p=0.5, C=4096, c=0.0, a=0.0, seed=s) for s in range(31, 41)]
towns = Towns(arms, "cpu", 77)
M, C = len(arms), 4096
faces_by_heart = towns.mu.reshape(M, C, -1)
book = unit(sum(towns.look(faces_by_heart) for _ in range(4)) / 4)      # what four looks at every regular leave behind
usual = towns.use.reshape(M, C)

right = {}
for name, (faces, drinks, answer) in towns.tests(EVENINGS).items():
    asked = unit(faces[:, :, -1])                                         # the guest at the counter
    from_book = usual.gather(1, (asked @ book.transpose(1, 2)).argmax(-1))
    if faces.shape[2] == 1:                                               # empty list: nothing to copy
        said = dict(copy=None, book=from_book, both=from_book)
    else:
        alike = torch.einsum("mbnd,mbd->mbn", unit(faces[:, :, :-1]), asked)
        best = alike.max(-1)
        copied = drinks[:, :, :-1].gather(2, best.indices[..., None])[..., 0]
        said = dict(copy=copied, book=from_book, both=torch.where(best.values > LIMIT, copied, from_book))
    for reading, column in (("tonight", 0), ("habit", 1)) if name == "changed" else ((name, 0),):
        for rule, guess in said.items():
            right.setdefault(rule, {})[reading] = [1 / L] * M if guess is None else (guess == answer[..., column]).float().mean(1).tolist()

json.dump(dict(limit=LIMIT, evenings=EVENINGS, towns=[a["seed"] for a in arms], right=right), open(os.path.join(HERE, "runs", "rivals-on-towns.json"), "w"))
print(f"limit {LIMIT}; ten towns, {EVENINGS} evenings for each reading; average (lowest town to highest town)")
for rule in ("copy", "book", "both"):
    print(f"{rule:4}", "   ".join(f"{reading} {sum(v) / M:.3f} ({min(v):.3f} to {max(v):.3f})" for reading, v in right[rule].items()))
