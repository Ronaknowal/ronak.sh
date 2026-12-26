"""Mark the exam of the lost sound. NumPy only.   python lost.py FOLDER t 101 102 ...

`study.py FOLDER lost` hid one whole sound and two frames on each side and kept what each network holds in the middle of the hole.
Here a straight reader (ssl_eval.py) names the sound: learned on the tapes, penalty chosen on tray V, marked on the exam speakers.
Beside it a table: the likeliest sound between the two TRUE neighbours, counted on the tapes. No network has this answer key."""
import json, os, sys
import numpy as np
from ssl_eval import linear_probe


def table_guess(y, around, test_around):
    n = np.zeros((12, 12, 12)); np.add.at(n, (around[:, 0], around[:, 1], y), 1); n += 1e-3 * np.bincount(y, minlength=12)
    return n[test_around[:, 0], test_around[:, 1]].argmax(1)


if __name__ == '__main__':
    folder, exam, worlds = sys.argv[1], sys.argv[2], sys.argv[3:]
    for w in worlds:
        d = np.load(os.path.join(folder, f'lost_w{w}_{exam}.npz')); y = d[exam + '_y']; out = {}
        for arm in [k[2:] for k in d if k.startswith('a_') and k not in ('a_y', 'a_around', 'a_who')]:
            out[arm] = round(float((linear_probe(d['a_' + arm], d['a_y'], d[f'{exam}_{arm}'], d['v_' + arm], d['v_y']) == y).mean()), 4)
        out['neighbours known'] = round(float((table_guess(d['a_y'], d['a_around'], d[exam + '_around']) == y).mean()), 4)
        line = dict(world=int(w), exam=exam, holes=len(y), right=out); print(line, flush=True)
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs', 'lost.jsonl'), 'a') as f: f.write(json.dumps(line) + '\n')
