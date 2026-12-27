"""Practice 3 of the lesson: stimulations that mix two senses, worlds 3501 to 3510, base condition.
Each new pair is one cell of its sense and one of the next sense; the look-up averages the two senses' past responses.
Prints practice_mixed.stdout.txt.
Usage (from this folder): OMP_NUM_THREADS=1 python practice_mixed.py"""
import os, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from connectome_sim import run

rows = [run(s, 'base', mixed=True) for s in range(3501, 3511)]
for arm in ['map + rates', 'look-up', 'training average', 'blend', 'bare map']:
    c = np.median([r['res'][arm][0] for r in rows]); a = np.median([r['res'][arm][1] for r in rows])
    print(f'{arm:18s} correlation {c:.3f}  rise area {a:.3f}')
d = np.array([r['res']['look-up'][1] - r['res']['map + rates'][1] for r in rows])
print('look-up minus map + rates, rise area: mean %+.3f, positive in %d of 10' % (d.mean(), (d > 0).sum()))
