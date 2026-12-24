"""Why were some test conversations grouped badly? Written after the scores were known; it changes no score."""
import json
from pathlib import Path
import numpy as np
from diarize import Talk, true_speech, write_out
from der import score
from vectors import CACHE, Trained, recording

cut = json.loads((Path(__file__).parent / "cuts.json").read_text())["cut"]["network 0"]
network, wrong = Trained(CACHE / "network-many-0.pt"), {"one voice": [], "two voices": []}
for q in range(36):
    table, truth = recording(7501, q)
    talk = Talk(network, table, true_speech(truth, len(table)))
    label = talk.label(height=cut)
    names = sorted({v for *_, v in truth})
    active = np.zeros((len(names), len(table)), bool)
    for a, b, v in truth:
        active[names.index(v), round(a * 100):round(b * 100)] = True
    owner = {int(o): names.index(int(t)) for t, o in score(truth, talk.output(height=cut))["names"].items()}
    alone = [[] for _ in names]
    for (a, b, _), g, x in zip(talk.cut, label, talk.vectors):
        time = active[:, a:b].sum(1)
        two = np.sort(time)[-2] >= 20                  # a second voice for 0.2 s or more
        wrong["two voices" if two else "one voice"].append(owner.get(int(g)) != time.argmax())
        if not two:
            alone[time.argmax()].append(x)
    if q in (6, 17, 25):
        c = [np.mean(x, 0) / np.linalg.norm(np.mean(x, 0)) for x in alone]
        pairs = [(float(c[i] @ c[j]), i, j) for i in range(len(c)) for j in range(i)]
        print(f"recording {q}: {label.max() + 1} groups for {len(names)} voices; two most alike voices have cosine {max(pairs)[0]:.2f}")
print(f"pieces join a group down to a mean cosine of {1 - cut:.2f}")
for kind, x in wrong.items():
    print(f"pieces with {kind}: {len(x)}, in a wrong group {100 * np.mean(x):.0f}%")
