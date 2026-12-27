"""Gather the outputs of the runs into two files: results.json (every saved number, by part) and
runs.stdout.txt (every printed line, by part), then remove the part files.
Run after e1_brakes.py, e2_songs.py, e3_timing.py (five parts) and e4_nod.py: python -B gather.py"""
import json, os

parts = ['e1_brakes', 'e2_songs', 'e3_section', 'e3_rate', 'e3_drift', 'e3_echoes', 'e3_balance', 'e4_nod']
results, printed = {}, []
for p in parts:
    results[p] = json.load(open(f'{p}.json', encoding='utf-8'))
    printed.append(f'===== {p}\n' + open(f'{p}.stdout.txt', encoding='utf-8').read().rstrip('\n') + '\n')
json.dump(results, open('results.json', 'w', encoding='utf-8'), separators=(',', ':'))
open('runs.stdout.txt', 'w', encoding='utf-8').write('\n'.join(printed))
for p in parts:
    os.remove(f'{p}.json'); os.remove(f'{p}.stdout.txt')
print('results.json and runs.stdout.txt written from', len(parts), 'parts')
