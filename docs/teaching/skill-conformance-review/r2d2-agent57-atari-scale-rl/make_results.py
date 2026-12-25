"""Builds src/learn/data/atari-scale-results.js from the program outputs.

python -B make_results.py [folder with A-main-*.json and B-main-*.json]     run from the repository root
With a folder it first collects the finished runs into public/learn-code/atari-scale/runs.json.
It stops if the averages of the paper's Table 1 cannot be recomputed from scores.csv.
"""
import collections, glob, json, os, subprocess, sys
import numpy as np
P = 'public/learn-code/atari-scale'
sys.dont_write_bytecode = True
sys.path.insert(0, P)
if len(sys.argv) > 1:
    arms, nets = {}, []
    for arm in ('zero', 'lead2', 'lead4', 'stored', 'stored_lead2', 'whole'):
        parts = sorted((json.load(open(f)) for f in glob.glob(f'{sys.argv[1]}/A-main-{arm}-*.json')), key=lambda r: r['first_run'])
        if parts:
            assert len({p['step_size'] for p in parts}) == 1
            arms[arm] = dict(step_size=parts[0]['step_size'], first_runs=[p['first_run'] for p in parts], updates=parts[0]['updates'],
                             untrained=sum((p['untrained'] for p in parts), []), checks=np.concatenate([p['checks'] for p in parts], 1).tolist())
    second = []
    for arm in ('stored', 'stored_lead2'):
        for size in ('0.003', '0.01'):
            parts = [json.load(open(f'{sys.argv[1]}/A-second-{arm}-{size}-{first}.json')) for first in (5100, 5200)]
            second.append(dict(arm=arm, step_size=float(size), first_runs=[p['first_run'] for p in parts], untrained=sum((p['untrained'] for p in parts), []),
                               checks=np.concatenate([p['checks'] for p in parts], 1).tolist()))
    for bonus in (0.03, 0.3):
        for arm in ('one', 'one_scaled', 'two'):
            for f in glob.glob(f'{sys.argv[1]}/B-main-{arm}-{bonus}.json'):
                r = json.load(open(f)); r.pop('cpu_seconds', None); nets.append(r)
    json.dump({'archive': arms, 'archive_second': second, 'networks': nets}, open(f'{P}/runs.json', 'w'))
subprocess.run([sys.executable, '-B', f'{P}/scores.py'], check=True, stdout=subprocess.DEVNULL)   # recomputes Table 1
import scores
a, m = scores.normalised('agent57'), scores.normalised('muzero')
games = [dict(game=g, agent57=round(float(x), 4), muzero=round(float(y), 4)) for g, x, y in zip(scores.games, a, m)]
import nights
walks = {k: nights.walks[nights.run(k, 0)[0]].tolist() for k in ('tonight', 'lifetime', 'product')}
runs = {'archive': {}, 'networks': []}
if os.path.exists(f'{P}/runs.json'):
    d = json.load(open(f'{P}/runs.json'))
    runs['archive'] = {k: np.round(np.mean(v['checks'], 0), 4).tolist() for k, v in d['archive'].items()}
    runs['networks'] = [dict(bonus=r['bonus'], arm=r['arm'], share=np.round(r['best_moves'], 4).tolist()) for r in d['networks']]
j = lambda x: json.dumps(x, separators=(',', ':'), ensure_ascii=False)
with open('src/learn/data/atari-scale-results.js', 'w', encoding='utf8', newline='\n') as f:
    f.write('/* Built by docs/teaching/skill-conformance-review/r2d2-agent57-atari-scale-rl/make_results.py. Do not edit. */\n')
    f.write('/* % of human (100) above random play (0). Source of the scores: see public/learn-code/atari-scale/scores.csv. */\n')
    f.write('export const GAMES = ' + j(games) + ';\n/* rooms of 60 nights, run 0 of nights.py */\nexport const WALKS = ' + j(walks) + ';\n/* one number per training run */\nexport const RUNS = ' + j(runs) + ';\n')
