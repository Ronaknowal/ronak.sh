"""Checks for the dialogue systems lesson. Run from anywhere: python -B checks.py [folder with page.txt and states-*.txt]
1 page numbers against the programs' outputs; 2 practice answers recomputed; 3 links; 4 answers given away elsewhere."""
import glob, json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[4]
P = R / 'public/learn-code/dialogue-systems'
topic = (R / 'src/learn/data/topics/dialogue-systems.jsx').read_text(encoding='utf8')
figs = (R / 'src/learn/components/lesson-labs/dialogue-systems-reading-flow/DsFigures.jsx').read_text(encoding='utf8')
out = {f.name.split('.')[0]: f.read_text(encoding='utf8') for f in P.glob('*.stdout.txt')}
bad = []
def need(ok, what):
    if not ok: bad.append(what)
near = lambda a, b, d=.005: abs(a - b) <= d

# 1. page against outputs
t = out['tracker']
for page, src in [('0.083 to 0.187', '[+0.083, +0.187]'), ('−0.036 to 0.127', '[-0.036, +0.127]')]:
    need(page in topic and src in t, page)
splits = [list(map(int, m)) for m in re.findall(r"'right': (\d+), 'only new': (\d+), 'only carried': (\d+), 'both': (\d+)", t)]
need(all(sum(s) == 107 for s in splits), 'splits sum'); shares = [s[2] / (107 - s[0]) for s in splits]
need(near(min(shares), .55) and near(max(shares), .62), 'carried share')
for name, key in [('rules', 'rules'), ('trained', 'seed 0')]:
    row = re.search(r'^  ' + key + r'\s+(1: .*)$', t, re.M)[1]
    want = [list(map(int, m)) for m in re.findall(r': (\d+)/(\d+)', row)][:5]
    need(f'{name}: {json.dumps(want)}' in figs, 'joint ' + name)
c = out['confirm_policy']
for line in c.splitlines():
    m = re.match(r'\s+(?:tuned on a user who notices (\S+)|best possible)\s+(.*)', line)
    if m: need(all(f"'{v}'" in topic for v in m[2].split()), line)
    m = re.match(r'(0\.\d\d)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(.+)', line)
    if m: need(f"['{m[1]}', '{m[2]}', '{m[3]}', '{m[4]}', '{m[5]}', '{m[6].strip()}']" in topic, line)
f = out['follow_up_search']
print(f)

# the check on proposed updates: same output as saved, page proposal as in the program, and no crash or acceptance on junk
import itertools, subprocess
import json as _json
run = subprocess.run([sys.executable, '-B', str(P / 'checked_update.py')], capture_output=True, text=True, encoding='utf8').stdout
need(run.replace('\r', '') == out['checked_update'], 'checked_update output')
sys.path.insert(0, str(P)); sys.dont_write_bytecode = True
from checked_update import check, may_book
turn = 'Is it step-free? And there will be five of us now.'
shown = _json.loads(re.search(r'filename="proposed update">\{`(.*?)`\}', topic, re.S)[1])
code = (P / 'checked_update.py').read_text(encoding='utf8')
need(all(_json.dumps(c) in code for c in shown['changes']) and shown['approves_booking'] is False, 'page proposal')
need(check(shown, turn)[0] == {'people': 5}, 'page proposal result')
junk = [None, True, False, 0, 1, 5, 5.0, float('nan'), -1, '', '  ', '-', '?', '\n', 'five', 'thai', 'people', [], ['people'], {}, {'a': 1}, b'x', (1,), 'five of us']
tried = kept = 0
for slot, value, quote in itertools.product(junk, repeat=3):
    accepted, refused = check({'changes': [{'slot': slot, 'value': value, 'quote': quote}]}, turn)
    tried += 1; kept += bool(accepted)
    need(not accepted or (slot == 'people' and type(value) is int and quote in ('five', 'five of us')), f'junk {slot!r} {value!r} {quote!r}')
for j in junk:
    need(all(check(p, turn)[0] == {} for p in (j, {'changes': j}, {'changes': [j]}, {'changes': [j, j]})), f'malformed {j!r}')
    need(not may_book({}, {}, j, lambda s: True) and may_book({}, {}, {'approves_booking': j}, lambda s: True) == (j is True), f'approval {j!r}')
print(tried, 'odd changes tried,', kept, 'accepted (all a whole number of people with a real quote)')
prompt = re.search(r'filename="prompt for turn 3">\{`(.*?)`\}', topic, re.S)[1]
talk = re.findall(r"\['(system|user)', '(.*?)'\]", topic[topic.index('<Talk turns'):topic.index('<ThreadsFigure')])
need(all(f'{who.capitalize()}: {text}' in prompt for who, text in talk[:6]), 'prompt shows the conversation')

# 2. practice
wrong = {2: 1, 3: 1, 4: 2, 5: 1, 6: 1}
need(near(4 / 6, .67) and near(1 - sum(wrong.values()) / 24, .75) and near((6 - len(wrong)) / 6, .17), 'practice 1')
q = .07
need([round(x, 2) for x in (q * 50, .3 + q * (.4 * 3 + .6 * 50), 1 + 3 * q, 2.6)] == [3.5, 2.48, 1.21, 2.6], 'practice 2')
need(near(1 - 1 / 47, .979, .0005) and near(.05 * 50, 2.5) and near(1 + .05 * 3, 1.15) and near(.3 + .05 * 31.2, 1.86), 'practice 2b')
need(near(.8 ** 4, .41) and near(.9 ** 8, .43) and near(.95 ** 8, .66), 'powers')
need(near(sum(.95 ** k for k in range(1, 9)) / 8, .80) and near(.3 / .35, .86), 'average and level')
sys.path.insert(0, str(P)); import confirm_policy as model
plain = model.move_costs
for H, want in ((4, .841), (1.7, .820), (1.5, .775)):
    model.move_costs = lambda *a, H=H, **k: {**plain(*a, **k), 'hand over': H}
    need(near(model.settle(.7)[0], want, .0005), f'practice 5 {H}')

# 3. links
published = set((lambda d: d.get('topics', d))(json.loads((R / 'src/learn/data/lesson-manifest.json').read_text(encoding='utf8'))))
for m in re.finditer(r"href=\{topic\('([\w-]+)'(?:, '#[\w-]+')?\)\}>.*?</a>( \(planned\))?", topic):
    need((m[1] in published) != bool(m[2]), 'link ' + m[0][-90:])

# 4. answers elsewhere
if len(sys.argv) > 1:
    d = Path(sys.argv[1]); page = (d / 'page.txt').read_text(encoding='utf8'); body = page[:page.index('1. Read a tracker’s log')]
    places = {'body': body, **{Path(x).name: Path(x).read_text(encoding='utf8') for x in glob.glob(str(d / 'states-*.txt'))},
              **{x.name: x.read_text(encoding='utf8') for x in P.iterdir() if x.is_file()}, 'figures': figs}
    for key in ['0.17', '4/6', '1/6', '2.48', '1.21', '0.979', '1/47', '1.15', '1.86', '0.41', '0.820', '0.775', 'hand over', 'Lindqvist', 'Osei', 'chest', '10:40']:
        for name, text in places.items():
            hits = [text[max(0, m.start() - 35):m.end() + 25].replace('\n', ' ') for m in re.finditer(r'(?<![\d.])' + re.escape(key) + r'(?![\d])', text)]
            if hits: print('SEEN', key, name, len(hits), hits[:1])
    for word in ['recorded', 'retained', 'canonical', 'historical', 'fixture', 'witness', 'receipt', 'freeze', 'supplied', 'revised', 'previous lesson', 'next lesson']:
        if word in page.lower(): print('WORD', word)
print('FAILED' if bad else 'all numbers, practice results and links agree', bad)
