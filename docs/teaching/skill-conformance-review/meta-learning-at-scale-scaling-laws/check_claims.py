"""python -B check_claims.py : every number and comparison the page prints, against the raw scores.

What it does, in order:

 1. builds the data module again from runs/results.json and compares it with the file on disk;
 2. checks the saved recomputations against the programs (arm D's rules are computed again here);
 3. renders the page with render_page.mjs (no browser) and reads its text, tables, keys and drawings;
 4. for every sentence that carries a number or a comparison: the sentence stands on the page as
    written here, with its numbers derived from the raw scores, and every condition holds;
 5. every table on the page is built again from the raw scores and compared cell by cell;
 6. every "at most / within / under / never / only when" is registered with its sentence and checked
    on the unrounded values, with no tolerance;
 7. every digit in the page's prose lies inside a checked sentence, and every decimal in a drawing
    or a key is checked;
 8. every state of the two data labs is derived again from the raw scores, and the lab's JavaScript
    rules are compared with the Python ones;
 9. the printed program output is what the program prints, and the shipped files carry no local path.

Changes nothing: the only file it writes is one temporary script in the system's temporary folder.
Runs on a plain Windows console.
"""
import contextlib
import html
import io
import json
import os
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from itertools import combinations

sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
CODE = os.path.join(ROOT, 'public', 'learn-code', 'meta-scale')
sys.path.insert(0, CODE)
sys.path.insert(0, HERE)

import numpy as np
import tables as T
import run_scaling as RS
import fit_power_law as FIT
import make_results as MR

ALONE, LIMIT = 'readings alone', 'readings alone, best penalty'
FORMULA = ('the pull', 'the careful pull', 'the list rule', 'two pulls')
T95 = {2: 12.706, 3: 4.303, 4: 3.182, 5: 2.776, 6: 2.571, 8: 2.365, 12: 2.201, 20: 2.093, 40: 2.023}
done = 0


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def ti(d):
    """Mean and 95 % t interval of paired differences."""
    d = np.asarray(d, dtype=float)
    h = T95[len(d)] * d.std(ddof=1) / np.sqrt(len(d))
    return float(d.mean()), float(d.mean() - h), float(d.mean() + h)


# ---- the page's own way of printing a number, written again
def fx(v, d=2):
    v = 0.0 if abs(v) < 0.5 * 10 ** -d else v
    return ('%.*f' % (d, v)).replace('-', '\u2212')


def sg(v, d=2):
    return ('+' if v >= 0.5 * 10 ** -d else '') + fx(v, d)


cm = lambda v: fx(v, 2) + ' cm'
cm1 = lambda v: fx(v, 1) + ' cm'
band = lambda c: '%s cm [%s, %s]' % (sg(c[0]), sg(c[1]), sg(c[2]))
thousands = lambda n: format(int(n), ',')

# =============================================================== 1. the data
raw = json.loads(read(os.path.join(CODE, 'runs', 'results.json')))
module_path = os.path.join(ROOT, 'src', 'learn', 'data', 'meta-scale-results.js')
assert MR.text(MR.build()) == read(module_path), \
    'the data module on disk is not what make_results.py builds from runs/results.json'
done += 1

A, B = raw['variety two clouds'], raw['variety one cloud']
VS = sorted(int(V) for V in A)
N = len(A['256'][ALONE])
arr = lambda cell, rule: np.array(cell[rule], dtype=float)
vm = lambda V, rule, W=A: float(np.mean(W[str(V)][rule]))
alone3, limit3 = vm(256, ALONE), vm(256, LIMIT)
ceil3, nocorr3 = vm(256, 'the ceiling'), vm(256, 'no correction')
settings = raw['settings']
BUDGET = settings['budget']
trade = T.Trade()
for W in (A, B):                       # one exam per notebook: the floors do not depend on the kinds
    for V in W:
        assert np.allclose(W[V][ALONE], W['256'][ALONE]) and np.allclose(W[V][LIMIT], W['256'][LIMIT])
        assert set(W[V]['penalty chosen (not a score)']) == {0.1}
        # the limit is the best of the nine penalties, so it is never worse than the plain form
        assert (arr(W[V], LIMIT) <= arr(W[V], ALONE) + 1e-9).all()


def lost(V, rule, against, W=A):
    return arr(W[str(V)], rule) > arr(W[str(V)], against)


def one_sort(V):
    return np.array(A[str(V)]['all one sort'], dtype=bool)


def crossing(rows, rule, against):
    for V in sorted(rows, key=int):
        if ti(arr(rows[V], rule) - arr(rows[V], against))[2] < 0:
            return int(V)
    return None


# =============================================== 2. the saved recomputations
# the crossing rows reproduce the intervals of the first run, and the K = 3 rows are the variety sweep
cross = raw['crossings against the limit']
for label, cell in cross.items():
    for V, row in cell['rows'].items():
        assert set(row['penalty chosen (not a score)']) == {0.1}
        for rule in ('the careful pull', 'the list rule'):
            assert np.allclose(ti(arr(row, rule) - arr(row, ALONE)), raw['crossings'][label]['detail'][V][rule])
    for rule in ('the careful pull', 'the list rule'):
        assert crossing(cell['rows'], rule, ALONE) == raw['crossings'][label]['crossing'][rule]
        assert crossing(cell['rows'], rule, LIMIT) == cell['crossing'][rule]
for label, W in (('two clouds, K = 3', A), ('one cloud, K = 3', B)):
    for V, row in cross[label]['rows'].items():
        for rule in row:
            assert np.allclose(row[rule], W[V][rule]), (label, V, rule)
# arms B and C stand on notebooks the tables axis also scored; arm D is computed again here
arm_rules = raw['reader arm rules']
for key, source in (('B|16|16|3', raw['tables axis']['full variety']['16']),
                    ('B|64|64|3', raw['tables axis']['full variety']['64']),
                    ('C|8|64|3', raw['tables axis']['eight kinds']['64'])):
    for rule in arm_rules[key]:
        assert np.allclose(arm_rules[key][rule], source[rule][:5]), (key, rule)
for key, (V, n_tables, K) in (('D|768|768|1', (768, 768, 1)), ('D|64|64|12', (64, 64, 12))):
    for i in range(settings['notebooks_small']):
        w = RS.make_world(RS.SEED0 + i, trade, n_tables, V, K, n_exam=settings['exam'])
        for rule, value in RS.closed_rules(w, trade, K).items():
            assert abs(arm_rules[key][rule][i] - value) < 1e-9, (key, rule, i)
# the longer bill holds the first run's grid, and its best buys are the cheapest affordable cells
bill = raw['money']['longer bill']
grid = bill['grid']
for key, value in raw['money']['one bill grid'].items():
    assert abs(grid[key] - value) < 1e-12
assert bill['readings'] == RS.bill_readings() and bill['sizes'] == list(RS.BILL_SIZES)
FUTURES, SIZES = bill['futures'], bill['sizes']


def affordable(future):
    return sorted((v, int(k.split(',')[0]), int(k.split(',')[1])) for k, v in grid.items()
                  if int(k.split(',')[0]) * future + 6 * int(k.split(',')[1]) <= BUDGET)


best_buy = {}
for future in FUTURES:
    options = affordable(future)
    assert [list(o) for o in options[:3]] == bill['best_buy'][str(future)]
    miss, k, n_tables = options[0]
    assert k == (BUDGET - 6 * n_tables) // future        # the best split spends what the bill allows
    none = [o for o in options if o[2] == 0][0]
    some = [o for o in options if o[2] > 0][0]
    best_buy[future] = dict(miss=miss, k=k, tables=n_tables, none=none, some=some)
done += 4

# the bill notebook by notebook: every saved score is computed again here, the no-notebook cell is the most
# readings the bill affords, the notebook cell is the best split that keeps one, and the means are the grid's
by_book = raw['money']['bill notebook by notebook']
assert sorted(by_book, key=int) == [str(f) for f in FUTURES if BUDGET // f >= 2]
paired = {}
for future_, v in by_book.items():
    future = int(future_)
    k0, b = BUDGET // future, best_buy[future]
    assert v['readings, no notebook'] == k0 == b['none'][1]
    assert (v['readings, notebook'], v['past tables']) == (b['some'][1], b['some'][2])
    assert len(v['notebook']) == len(v[ALONE]) == len(v[LIMIT]) == 12
    for i in range(12):
        e = RS.make_world(RS.SEED0 + i, trade, 1, 1, k0, n_exam=settings['exam'])
        assert abs(v[ALONE][i] - T.typical_miss(T.readings_alone(e['s']), e['truth'])) < 1e-9
        lim, pen = RS.best_penalty(e['s'], e['truth'])
        assert abs(v[LIMIT][i] - lim) < 1e-9 and v['penalty chosen (not a score)'][i] == pen
        assert v[LIMIT][i] <= v[ALONE][i] + 1e-12
    assert abs(np.mean(v[ALONE]) - grid['%d,0' % k0]) < 1e-9
    assert abs(np.mean(v['notebook']) - b['some'][0]) < 1e-9
    book = np.array(v['notebook'])
    paired[future] = dict(alone=float(np.mean(v[ALONE])), limit=float(np.mean(v[LIMIT])),
                          minus_alone=ti(book - np.array(v[ALONE])), minus_limit=ti(book - np.array(v[LIMIT])),
                          worse_alone=int((book > np.array(v[ALONE])).sum()), n=len(book))
done += 1

# the cells in which a width-8 reader was trained, with the rules on the same notebooks
readers = {}
for row in raw['readers']:
    readers.setdefault((row['arm'], row['V'], row['tables'], row['K'], row['width']), []).append(row)
cells = []
for (arm, V, n_tables, K, width), rows in readers.items():
    if width != 8 or arm not in 'ABCD':
        continue
    assert [r['seed'] for r in rows] == list(range(100, 100 + len(rows)))
    reader = np.array([r['miss'] for r in rows])
    source = A[str(V)] if arm == 'A' else arm_rules['%s|%d|%d|%d' % (arm, V, n_tables, K)]
    rules = {rule: dict(mean=float(np.mean(source[rule][:len(rows)])),
                        diff=ti(np.array(source[rule][:len(rows)]) - reader)) for rule in FORMULA}
    best = min(FORMULA, key=lambda r: rules[r]['mean'])
    lo, hi = rules[best]['diff'][1:]
    cells.append(dict(arm=arm, kinds=V, tables=n_tables, K=K, n=len(rows), reader=float(reader.mean()),
                      rules=rules, best=best, ceiling=float(np.mean(source['the ceiling'][:len(rows)])),
                      verdict='the reader' if lo > 0 else 'the rule' if hi < 0 else 'not settled'))
cells.sort(key=lambda c: ('ABCD'.index(c['arm']), c['K'], c['tables'], c['kinds']))
cell = lambda arm, V, n_tables, K: [c for c in cells if (c['arm'], c['kinds'], c['tables'], c['K']) == (arm, V, n_tables, K)][0]
n_rule = sum(c['verdict'] == 'the rule' for c in cells)
n_reader = sum(c['verdict'] == 'the reader' for c in cells)
at256, at8, at2, one_reading = cell('A', 256, 256, 3), cell('A', 8, 256, 3), cell('A', 2, 256, 3), cell('D', 768, 768, 1)


# =============================================================== 3. the page
class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children = tag, dict(attrs), parent, []

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()

    def find(self, test):
        return [n for n in self.walk() if test(n)]

    def text(self, skip=lambda n: False):
        out = []
        for child in self.children:
            if isinstance(child, str):
                out.append(child)
            elif not skip(child):
                inner = child.text(skip)
                out.append('^' + inner if child.tag == 'sup' else '_' + inner if child.tag == 'sub' else inner)
                if child.tag in BLOCKS:
                    out.append('\n')
        return ''.join(out)


BLOCKS = {'p', 'div', 'li', 'h2', 'h3', 'tr', 'td', 'th', 'caption', 'summary', 'details', 'section', 'figure', 'ul', 'table', 'pre'}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = self.here = Node('root', [], None)

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.here)
        self.here.children.append(node)
        if tag not in ('input', 'br', 'img', 'hr'):
            self.here = node

    def handle_startendtag(self, tag, attrs):
        self.here.children.append(Node(tag, attrs, self.here))

    def handle_endtag(self, tag):
        if tag not in ('input', 'br', 'img', 'hr'):
            assert self.here.tag == tag, (self.here.tag, tag)
            self.here = self.here.parent

    def handle_data(self, data):
        self.here.children.append(data)


out = subprocess.run(['node', os.path.join(HERE, 'render_page.mjs')], capture_output=True, text=True,
                     encoding='utf-8', cwd=ROOT, timeout=300)
assert out.returncode == 0, out.stderr[-600:]
rendered = json.loads(out.stdout)
tree = Tree()
tree.feed(rendered['html'])
page = tree.root
squash = lambda s: re.sub(r'\s+', ' ', s).strip()
cls = lambda n, name: name in n.attrs.get('class', '').split()

svgs = page.find(lambda n: n.tag == 'svg' and n.attrs.get('role') == 'img')
keys = page.find(lambda n: n.tag == 'ul' and cls(n, 'mscale-key'))
page_tables = page.find(lambda n: n.tag == 'div' and cls(n, 'mscale-table'))
outputs = page.find(lambda n: cls(n, 'lesson-code'))
apart = lambda n: (n.tag in ('svg', 'label', 'button', 'output') or cls(n, 'mscale-key') or cls(n, 'mscale-table')
                   or cls(n, 'lesson-code') or cls(n, 'lesson-code-source') or cls(n, 'flow-choice'))
flat = squash(page.text(apart))                       # the prose: paragraphs, headings, readouts, practice
outside_answers = squash(page.text(lambda n: apart(n) or n.tag == 'details'))
covered = [False] * len(flat)
bounds = []


def says(text, *truth):
    """The sentence stands on the page as written here, and every condition holds."""
    global done
    assert text in flat, 'not on the page: ' + text
    for t in truth:
        assert t, 'not true: ' + text
    start = flat.find(text)
    while start >= 0:
        covered[start:start + len(text)] = [True] * len(text)
        start = flat.find(text, start + 1)
    done += 1


def bound(text, *truth):
    """A sentence with "at most", "within", "under", "never" or "only when": its conditions are tested
    on the unrounded values, and the sentence is entered in the list the scan below reads."""
    says(text, *truth)
    bounds.append(text)


def table(caption_start, headings, rows, caption=None):
    """A table of the page, built again here and compared cell by cell."""
    global done
    found = [t for t in page_tables if squash(t.find(lambda n: n.tag == 'caption')[0].text()).startswith(caption_start)]
    assert len(found) == 1, 'table not found: ' + caption_start
    if caption:
        assert squash(found[0].find(lambda n: n.tag == 'caption')[0].text()) == caption, 'caption differs: ' + caption
    head = [squash(th.text()) for th in found[0].find(lambda n: n.tag == 'thead')[0].find(lambda n: n.tag == 'th')]
    assert head == headings, (head, headings)
    body = [[squash(c.text()) for c in tr.find(lambda n: n.tag in ('td', 'th'))]
            for tr in found[0].find(lambda n: n.tag == 'tbody')[0].find(lambda n: n.tag == 'tr')]
    assert len(body) == len(rows), (caption_start, len(body), len(rows))
    for got, want in zip(body, rows):
        assert got == [str(x) for x in want], (caption_start, got, want)
    page_tables.remove(found[0])
    done += 1


# =========================================================== 4. the sentences
# ---- the opening
says('Those rules were ahead of the network in %d of the %d cells we trained, and the network was ahead in %d.'
     % (n_rule, len(cells), n_reader), n_rule + n_reader == len(cells), n_rule == 11, n_reader == 1)
says('Sections 1 to 8 and 10 to 11 are the first reading')
says('And with only %d tasks still to come, the best use of the money kept no past tasks at all, only readings on each '
     'new task, read alone; at %d to come a notebook was no better than that.' % (FUTURES[0], FUTURES[1]),
     best_buy[FUTURES[0]]['tables'] == 0, best_buy[FUTURES[1]]['tables'] == 0,
     best_buy[FUTURES[1]]['some'][0] >= best_buy[FUTURES[1]]['none'][0])
says('Section 6 ends with a deeper part on what theory requires, and section 9 is a deeper part')
says('She also has a notebook of 256 tables she has worked on before. This evening she can spend %s readings '
     '— about twenty-six hours of her time' % thousands(BUDGET), RS.TABLES_MAIN == 256, round(BUDGET / 60) == 26)

# ---- 1
for heading in ('1. Three ways to spend an evening', '2. Two floors and a ceiling',
                '3. Only one of the three purchases moves the ceiling', '4. Buying more past tables',
                '5. Tables are not kinds', '6. What the crossing is known to do', '7. Buying a bigger program',
                '8. The three at equal money', '9. Deeper: fitting a curve, and testing it out of range',
                '10. Can variety be invented?', '11. Why one world is not a law, and the answer'):
    says(heading)
says('a notch x between 1 and 6', list(T.NOTCHES) == [1, 2, 3, 4, 5, 6])
says('around 58 centimetres with a spread of 5', trade.mu_pace == 58, trade.sd_pace == 5)
says('so the set is about +60 or \u221260 centimetres, with a spread of 6', trade.nap == 60, trade.sd_nap == 6)
says('add noise with a spread of 20 centimetres', trade.sigma == 20)
drawn_bolts = {label: T.Trade(one_cloud=single).draw_bolts(25, np.random.default_rng(MR.BOLT_SEED))
               for label, single in (('two clouds', False), ('one cloud', True))}
says('The drawing shows 24 bolts as the first program draws them, six of them in her notebook.')
says('A past table in the notebook costs six readings: three she lets a rule look at and three it has to forecast',
     2 * RS.K_MAIN == 6)
says('section 8 finds the best split')

# ---- 2
says('Four numbers fix that, all at three readings on the new table.', RS.K_MAIN == 3)
table('What she can do with no past at all', ['Rule', 'What it is told', 'Typical miss'], [
    ['no correction', 'the notebook\u2019s average line, and nothing about this table', cm(nocorr3)],
    ['readings alone', 'this table\u2019s three readings, and nothing about the past', cm(alone3)],
    ['readings alone, with a penalty', 'the same three readings, with a small penalty (0.1) on the two numbers it fits. '
     'The penalty is the best of nine, picked with the exam in hand, which she could not do: a limit on what '
     'readings alone can reach, not a rule she could run tonight', cm(limit3)],
    ['the ceiling', 'the whole trade range: nobody in the story has this', cm(ceil3)]],
    caption='What she can do with no past at all, and the lowest anyone could reach. %d notebooks, %s new tables each.'
    % (N, thousands(settings['exam'])))
assert len(RS.PENALTIES) == 9 and 0.1 in RS.PENALTIES and N == settings['notebooks_closed'] == 40
says('lies between a floor and the ceiling: %s if the floor is plain readings alone, and %s if readings alone is '
     'given its best form.' % (cm1(alone3 - ceil3), cm1(limit3 - ceil3)))
follows = {int(k): v for k, v in raw['money']['exam follows'].items()}
says('and a penalty only makes an answer exist: at %s it is worse than the \u201cno correction\u201d row above.'
     % cm(follows[1][LIMIT]), ALONE not in follows[1], follows[1][LIMIT] > nocorr3)

# ---- 3
says('At two readings the ceiling is %s and at twelve it is %s.' % (cm(follows[2]['the ceiling']), cm(follows[12]['the ceiling'])))
triples = []
for c in combinations(range(1, 7), 3):
    xs = np.array(c, dtype=float)
    gram = np.array([[xs @ xs, xs.sum()], [xs.sum(), 3.0]])
    triples.append((T.expected_miss(np.linalg.inv(gram) * trade.sigma ** 2), list(c)))
drawn = float(np.sqrt(np.mean([m ** 2 for m, _ in triples])))
(best_miss, best_set), (worst_miss, worst_set) = min(triples), max(triples)
saved = raw['notches']['3']
assert abs(saved['drawn_alone'] - drawn) < 1e-9 and abs(saved['best']['alone'] - best_miss) < 1e-9
says('Three notches drawn at random leave plain readings alone at %s and the ceiling at %s. Pushing at notches 1, 5, 6 '
     'instead \u2014 the two ends and one near the top \u2014 takes readings alone to %s and the ceiling to %s. '
     'The worst three, 4, 5, 6, cost %s' % (cm(drawn), cm(saved['ceiling_drawn']), cm(best_miss),
                                            cm(saved['ceiling_best']), cm(worst_miss)),
     best_set == [1, 5, 6], worst_set == [4, 5, 6])
says('the two ceilings are averages over 40,000 simulated tables', 'trade.draw_bolts(40000, rng)' in read(os.path.join(CODE, 'run_scaling.py')))
best_formula_256 = min(FORMULA, key=lambda r: vm(256, r))
says('Choosing the notches takes %s off readings alone, where the best rule with a notebook takes %s off it at drawn '
     'notches; and it lowers the ceiling by %s' % (cm1(drawn - best_miss), cm1(alone3 - vm(256, best_formula_256)),
                                                    cm1(saved['ceiling_drawn'] - saved['ceiling_best'])),
     best_formula_256 == 'two pulls')

# ---- 4
axis = raw['tables axis']
line = lambda label, n: float(np.mean(axis[label][str(n)]['the list rule']))
says('From 8 to 256 past tables the list rule goes from %s to %s when every table is a new kind, and only to %s when '
     'eight kinds stand behind them. With eight kinds, the last 192 tables (from 64 to 256) are worth %s; with the 256 '
     'tables held still, going from 8 kinds to 64 is worth %s.'
     % (cm(line('full variety', 8)), cm(line('full variety', 256)), cm(line('eight kinds', 256)),
        cm(line('eight kinds', 64) - line('eight kinds', 256)), cm(vm(8, 'the list rule') - vm(64, 'the list rule'))),
     abs(line('full variety', 8) - line('eight kinds', 8)) < 1e-12)     # "they start at the same point"
pooled = {V: vm(V, 'one answer for all') for V in VS}
says('Readings alone is the flat line at %s, with its limit at %s below it' % (cm(alone3), cm(limit3)))
says('is off the top of the drawing at %s, about three times as far out as plain readings alone. Across the numbers of '
     'kinds it runs from %s at 256 kinds to %s at two.' % (cm(pooled[256]), cm(pooled[256]), cm(pooled[2])),
     2.5 < pooled[256] / alone3 < 3.5, min(pooled.values()) == pooled[256], max(pooled.values()) == pooled[2])
says('With six readings on each past table, one at each notch, the heap\'s line is exactly the notebook\'s average '
     'line, so here it is the same rule as \u201cno correction\u201d.',
     all(np.allclose(A[V]['one answer for all'], A[V]['no correction']) for V in A))

# ---- 5
says('Hold the money exactly still \u2014 256 past tables, six readings each')
careful = {V: arr(A[str(V)], 'the careful pull') for V in VS}
n_plain = {V: int(lost(V, 'the careful pull', ALONE).sum()) for V in VS}
n_limit = {V: int(lost(V, 'the careful pull', LIMIT).sum()) for V in VS}
d_limit = {V: ti(careful[V] - arr(A[str(V)], LIMIT)) for V in VS}
d_plain = {V: ti(careful[V] - arr(A[str(V)], ALONE)) for V in VS}
table('The careful pull at few kinds', [
    'kinds in the notebook', 'careful pull, average', 'notebooks of 40 that lost to plain readings alone',
    'notebooks of 40 that lost to the limit', 'careful pull minus the limit, 95% interval'],
    [[V, cm(careful[V].mean()), n_plain[V], n_limit[V], band(d_limit[V])] for V in (2, 3, 4, 5, 6, 8)],
    caption='The careful pull at few kinds, against readings alone in both forms. 40 notebooks at each number of kinds; '
    'plain readings alone %s, the limit %s.' % (cm(alone3), cm(limit3)))
says('even at two kinds the careful pull beat plain readings alone in %d of %d notebooks.' % (N - n_plain[2], N))
says('Against the limit the careful pull lost in %d of %d notebooks at two kinds and in %d of %d at three, and at both '
     'sizes its average is settled as worse, with the whole interval above zero.' % (n_limit[2], N, n_limit[3], N),
     d_limit[2][1] > 0, d_limit[3][1] > 0)
says('At four kinds it is ahead of both forms on average, %s, and lost to either in the same %d notebooks; against the '
     'limit that lead is not settled, because the interval holds zero. From five kinds up it is settled as better '
     'than both.' % (cm(careful[4].mean()), n_plain[4]),
     careful[4].mean() < limit3 < alone3, (lost(4, 'the careful pull', ALONE) == lost(4, 'the careful pull', LIMIT)).all(),
     d_limit[4][1] < 0 < d_limit[4][2], all(d_limit[V][2] < 0 and d_plain[V][2] < 0 for V in VS if V >= 5),
     crossing(cross['two clouds, K = 3']['rows'], 'the careful pull', LIMIT) == 5)
flag4, lose4 = one_sort(4), lost(4, 'the careful pull', ALONE)
says('Of the %d notebooks, %d had all their bolts laid the same way round. The careful pull lost to plain readings alone '
     'in %d of those %d and in %d of the other %d, and the count against the limit is the same. Four bolts chosen at '
     'random are all laid the same way 1 time in 8, and %d of these %d notebooks were.'
     % (N, flag4.sum(), lose4[flag4].sum(), flag4.sum(), lose4[~flag4].sum(), (~flag4).sum(), flag4.sum(), N),
     2.0 ** (1 - 4) == 1 / 8, trade.p_up == 0.5)
says('At four kinds the gamble is a coin, and it is lost when a whole sort of cloth is missing from the notebook.',
     lose4[flag4].all(), not lose4[~flag4].any())
few = [V for V in VS if one_sort(V).any()]
mixed_lost = sum(int(lost(V, 'the careful pull', ALONE)[~one_sort(V)].sum()) for V in few)
mixed_all = sum(int((~one_sort(V)).sum()) for V in few)
bound('A missing sort does not always lose: at two kinds %d of the %d one-sort notebooks lost to plain readings alone, '
      'and at three kinds %d of %d.'
      % (lost(2, 'the careful pull', ALONE)[one_sort(2)].sum(), one_sort(2).sum(),
         lost(3, 'the careful pull', ALONE)[one_sort(3)].sum(), one_sort(3).sum()),
      not lost(2, 'the careful pull', ALONE)[one_sort(2)].all(), not lost(3, 'the careful pull', ALONE)[one_sort(3)].all())
bound('with a notebook that held both sorts the careful pull never lost to plain readings alone, in %d of %d such '
      'notebooks from two to six kinds.' % (mixed_lost, mixed_all),
      few == [2, 3, 4, 5, 6], mixed_lost == 0,
      all(not lost(V, 'the careful pull', ALONE)[~one_sort(V)].any() for V in VS))
bound('It lost to plain readings alone only when a whole sort was missing.',
      all(not lost(V, 'the careful pull', ALONE)[~one_sort(V)].any() for V in VS))
says('Against the limit even that is not so: at two kinds %d of the %d notebooks with both sorts lost to it, and at '
     'three kinds %d of %d.' % (lost(2, 'the careful pull', LIMIT)[~one_sort(2)].sum(), (~one_sort(2)).sum(),
                                 lost(3, 'the careful pull', LIMIT)[~one_sort(3)].sum(), (~one_sort(3)).sum()))
says('look like a tidy trade whose set is about +60, and nothing in those rows says that a \u221260 sort exists')
says('fifty-fold and more for three bolts or fewer',
     'widen = (1 + 1.0 / v) * ((v - 1) / (v - 3) if v > 3 else 50.0)' in read(os.path.join(CODE, 'tables.py')))
bound('At two kinds it averages %s where the plain pull averages %s; from eight kinds up the two averages are within '
      '0.1 cm of each other.' % (cm(careful[2].mean()), cm(vm(2, 'the pull'))),
      max(abs(vm(V, 'the pull') - vm(V, 'the careful pull')) for V in VS if V >= 8) <= 0.1)

# ---- 6
names = {'two clouds, K = 2': 'two clouds, 2 readings', 'two clouds, K = 3': 'two clouds, 3 readings',
         'two clouds, K = 6': 'two clouds, 6 readings', 'two clouds, K = 12': 'two clouds, 12 readings',
         'one cloud, K = 3': 'one cloud, 3 readings'}
show = lambda v: 'none in the list' if v is None else str(v)
crossings = {label: {form: {rule: crossing(c['rows'], rule, against) for rule in ('the careful pull', 'the list rule')}
                     for form, against in (('plain', ALONE), ('limit', LIMIT))} for label, c in cross.items()}
table('The smallest number of kinds, among those tried', [
    'world, and readings on the new table', 'past tables', 'numbers of kinds tried',
    'careful pull, against plain readings alone', 'list rule, against plain readings alone',
    'careful pull, against the limit', 'list rule, against the limit'],
    [[names[label], cross[label]['tables'], ', '.join(str(V) for V in sorted(map(int, cross[label]['rows']))),
      show(crossings[label]['plain']['the careful pull']), show(crossings[label]['plain']['the list rule']),
      show(crossings[label]['limit']['the careful pull']), show(crossings[label]['limit']['the list rule'])]
     for label in names],
    caption='The smallest number of kinds, among those tried, whose whole 95% interval lies below readings alone. '
    '40 notebooks a row; the bill is held at 1,536 readings, so more readings a table means fewer past tables.')
assert all(2 * c['K'] * c['tables'] == BUDGET for c in cross.values())
plain_all = [v for c in crossings.values() for v in c['plain'].values()]
limit_all = [v for c in crossings.values() for v in c['limit'].values() if v is not None]
says('Against plain readings alone the crossings run from %d to %d: a factor of %d inside one invented world. Against '
     'the limit they run from %d to %d, and in the one-cloud world the list rule never crosses it within the kinds tried.'
     % (min(plain_all), max(plain_all), max(plain_all) // min(plain_all), min(limit_all), max(limit_all)),
     None not in plain_all, max(plain_all) % min(plain_all) == 0,
     crossings['one cloud, K = 3']['limit']['the list rule'] is None,
     [v for c in crossings.values() for v in c['limit'].values()].count(None) == 1)
says('In every column of the two-cloud rows, the crossings at six and twelve readings are higher than those at two and three',
     all(min(crossings['two clouds, K = %d' % K][form][rule] for K in (6, 12))
         > max(crossings['two clouds, K = %d' % K][form][rule] for K in (2, 3))
         for form in ('plain', 'limit') for rule in ('the careful pull', 'the list rule')))
# published numbers: the sentences stand as they were read; changing a figure breaks the match
says('below about 2^6 tasks the network tracked the best rule for that list, and that between 2^14 and 2^15 tasks its '
     'behaviour changed')
says('Their dimension series \u2014 roughly 2^14, 2^15 and 2^16 at 8, 16 and 32 unknowns \u2014 used a larger model')
says('and needed at least 2^13 tasks to reach the third')
says('T source tasks with n_1 examples each, used to learn a shared representation of dimension k in an input of '
     'dimension d, then n_2 examples on a new task')
says('\u03c3\u00b2 ( k d log(\u03ba n_1) / (c n_1T) + (k + log(1/\u03b4)) / n_2 ).')
says('The first depends on n_1 and T mostly through their product')
says('(2k \u2264 min of d and T), it needs each source task to carry many more than \u03c1\u2074(d + log(T/\u03b4)) examples')
fixed_exam = {int(k): v for k, v in raw['money']['exam fixed at three'].items()}
pulls = [v['the pull'] for v in fixed_exam.values()]
lists2 = [v['the list rule'] for k, v in fixed_exam.items() if k >= 2]
says('which is what the pull does in section 8, where it runs only from %s to %s across every split of the notebook. '
     % (cm(min(pulls)), cm(max(pulls))))
says('which is the ceiling of section 3')

# ---- 7
size = {w: np.array([r['miss'] for r in readers[('E', 256, 256, 3, w)]]) for w in ('linear', 2, 64)}
weights = {w: readers[('E', 256, 256, 3, w)][0]['weights'] for w in size}
first, rest = ti(size['linear'] - size[2]), ti(size[2] - size[64])
says('a learned straight-line rule with %d weights \u2014 reaches %s. Giving it a hidden layer of two units, %d weights, '
     'takes it to %s: a step of %s on the same %d notebooks. Going on to %d weights buys %s more: real, and small.'
     % (weights['linear'], cm(size['linear'].mean()), weights[2], cm(size[2].mean()), band(first), len(size[2]),
        weights[64], band(rest)),
     first[1] > 0, rest[1] > 0, rest[2] < 0.5, first[0] > 10 * rest[0])
says('It reaches %s against a ceiling of %s. The %d-weight reader reaches %s.'
     % (cm(vm(256, 'two pulls')), cm(ceil3), weights[64], cm(size[64].mean())))
says('Here is every cell in which a reader of width 8 was trained.')
table('Every cell in which a width-8 reader was trained', [
    'the notebook', 'readings on the new table', 'notebooks', 'the reader', 'best rule with a formula, same notebooks',
    'that rule minus the reader, 95% interval', 'ahead'],
    [['%d tables from %d kinds' % (c['tables'], c['kinds']), c['K'], c['n'], cm(c['reader']),
      '%s, %s' % (c['best'], cm(c['rules'][c['best']]['mean'])), band(c['rules'][c['best']]['diff']), c['verdict']]
     for c in cells],
    caption='Every cell in which a width-8 reader was trained, within 6,000 training steps, with the best of the four '
    'rules that have a formula (the pull, the careful pull, the list rule, two pulls) on the same notebooks. "Ahead" '
    'needs the whole 95% interval on one side of zero.')
assert settings['steps'] == 6000 and settings['width'] == 8
d256 = {rule: at256['rules'][rule]['diff'] for rule in FORMULA}
says('A rule with a formula is ahead in %d of the %d cells. At 256 kinds the reader beats the pull and the careful pull '
     '(%s), is level with the list rule (%s, an interval that holds zero, so not settled), and loses to two pulls (%s).'
     % (n_rule, len(cells), band(d256['the careful pull']), band(d256['the list rule']), band(d256['two pulls'])),
     d256['the pull'][1] > 0, d256['the careful pull'][1] > 0, d256['the list rule'][1] < 0 < d256['the list rule'][2],
     d256['two pulls'][2] < 0)
big = [c for c in cells if c['arm'] == 'A' and c['kinds'] >= 16]
gaps = [c['rules'][rule]['diff'] for c in big for rule in ('the pull', 'the careful pull')]
says('The pull and the careful pull on their own lose to the reader from 16 kinds up, by %s to %s.'
     % (cm1(min(g[0] for g in gaps)), cm1(max(g[0] for g in gaps))), len(big) == 4, all(g[1] > 0 for g in gaps),
     not all(at8['rules'][rule]['diff'][1] > 0 for rule in ('the pull', 'the careful pull')))
gaps8 = [at8['rules'][rule]['diff'] for rule in FORMULA]
says('At eight kinds the reader is worse than every rule with a formula, by %s to %s.'
     % (cm1(min(-g[0] for g in gaps8)), cm1(max(-g[0] for g in gaps8))), all(g[2] < 0 for g in gaps8))
d1 = one_reading['rules']['the list rule']['diff']
says('And in %d cell the reader is ahead: one reading on the new table, with %d past tables. There it reaches %s against '
     'the list rule\'s %s on the same %d notebooks, %s, with the ceiling at %s.'
     % (n_reader, one_reading['tables'], cm(one_reading['reader']), cm(one_reading['rules']['the list rule']['mean']),
        one_reading['n'], band(d1), cm(one_reading['ceiling'])),
     one_reading['verdict'] == 'the reader', one_reading['best'] == 'the list rule', d1[1] > 0,
     [c for c in cells if c['verdict'] == 'the reader'] == [one_reading])
says('two pulls, the best of them at three readings, falls to %s there. That is %d notebooks'
     % (cm(one_reading['rules']['two pulls']['mean']), one_reading['n']), best_formula_256 == 'two pulls')
long_rows = readers[('L', 256, 256, 3, 8)]
short = {r['seed']: r['miss'] for r in readers[('A', 256, 256, 3, 8)]}
bound('Every reader number on this page is \u201cwithin %s training steps\u201d' % thousands(settings['steps']),
      'steps=4 * STEPS' in read(os.path.join(CODE, 'run_scaling.py')))
says('Two notebooks at 256 kinds were trained 4 times as long: they reached %s and %s against %s and %s, so longer '
     'training bought nothing there.' % (cm(long_rows[0]['miss']), cm(long_rows[1]['miss']),
                                         cm(short[long_rows[0]['seed']]), cm(short[long_rows[1]['seed']])),
     len(long_rows) == 2, all(r['miss'] >= short[r['seed']] for r in long_rows))

# ---- 8
says('With the %s readings split so that the new table gets the same number of pushes' % thousands(BUDGET))
best_follow = {K: min(v['the pull'], v['the list rule'], v['two pulls']) for K, v in follows.items()}
table('The same 1,536 readings', [
    'readings each', 'past tables', 'plain readings alone', 'readings alone, the limit', 'the pull', 'the list rule',
    'two pulls', 'the ceiling'],
    [[K, v['past tables'], cm(v[ALONE]) if ALONE in v else 'impossible', cm(v[LIMIT]), cm(v['the pull']),
      cm(v['the list rule']), cm(v['two pulls']), cm(v['the ceiling'])] for K, v in sorted(follows.items())],
    caption='The same 1,536 readings, split between past tables and readings each; the new table gets the same number '
    'of readings. 40 notebooks. The limit is readings alone with the best of nine penalties in each notebook, picked with '
    'the exam in hand: 0.1 in '
    'every notebook from two readings up.')
assert all(abs(v['penalty chosen (not a score)'] - 0.1) < 1e-12 for K, v in follows.items() if K >= 2)
assert all(2 * K * v['past tables'] == BUDGET for K, v in follows.items())
says('At two readings a table the best notebook rule is %s ahead of plain readings alone and %s ahead of the limit; at '
     'twelve it is %s and %s ahead, and plain readings alone sits %d%% above the ceiling.'
     % (cm1(follows[2][ALONE] - best_follow[2]), cm1(follows[2][LIMIT] - best_follow[2]),
        cm1(follows[12][ALONE] - best_follow[12]), cm1(follows[12][LIMIT] - best_follow[12]),
        round(100 * (follows[12][ALONE] - follows[12]['the ceiling']) / follows[12]['the ceiling'])),
     all(follows[K]['the ceiling'] > follows[K2]['the ceiling'] for K, K2 in zip((1, 2, 3, 4, 6), (2, 3, 4, 6, 12))),
     all(follows[K][LIMIT] - best_follow[K] > follows[K2][LIMIT] - best_follow[K2] for K, K2 in zip((2, 3, 4, 6), (3, 4, 6, 12))))
at_splits = [c for c in cells if 2 * c['K'] * c['tables'] == BUDGET and c['kinds'] == c['tables']]
says('The reader was trained at three of these splits, and section 7\'s table has them: at one reading it is ahead of '
     'all three rules above.', len(at_splits) == 3,
     all(one_reading['rules'][rule]['diff'][1] > 0 for rule in ('the pull', 'the list rule', 'two pulls')))
says('The pull hardly moves: it runs from %s to %s across every split. The list rule runs from %s to %s from two readings '
     'a past table up, and stands at %s when each past table gets one reading to look at and one to forecast'
     % (cm(min(pulls)), cm(max(pulls)), cm(min(lists2)), cm(max(lists2)), cm(fixed_exam[1]['the list rule'])))
bound('Once each past table has four readings or more, how the notebook is split moves the score by less than a '
      'centimetre; what the new table gets moves it by many.',
      max(lists2) - min(lists2) < 1, max(pulls) - min(pulls) < 1, best_follow[1] - best_follow[12] > 10)
says('with the test always at five shots')
says('measure it at about 7 per class on CIFAR-FS and about 10 on mini-ImageNet')
says('six readings for each past table, and the readings taken at every table still to come')
split = lambda k, n: '%d each and %s' % (k, '%d past tables' % n if n else 'no notebook')
table('One bill of 1,536 readings', [
    'tables still to come', 'best split of the bill', 'its typical miss', 'best split with no notebook',
    'best split with a notebook'],
    [[thousands(f), split(b['k'], b['tables']), cm(b['miss']),
      '%d each, %s; the limit %s' % (b['none'][1], cm(b['none'][0]), cm(paired[f]['limit']))
      if b['none'][1] >= 2 else 'one reading each: no rule exists',
      '%s, %s' % (split(b['some'][1], b['some'][2]), cm(b['some'][0]))] for f, b in best_buy.items()],
    caption='One bill of 1,536 readings. Notebooks of 0, 8, 16, 32, 64, 128, 256 past tables were tried, each with the '
    'most readings the rest of the bill pays for. With a notebook: the better of the pull and the list rule; with none: '
    'plain readings alone, and beside it the limit, readings alone with the best of nine penalties picked with the exam '
    'in hand. 12 notebooks a cell, paired on the same notebooks: at 20 the split without a notebook is ahead in %d of %d, '
    '%s; at 100 the two are level, not settled, %s.'
    % (paired[20]['worse_alone'], paired[20]['n'], band(paired[20]['minus_alone']), band(paired[100]['minus_alone'])))
# "ahead in all" and "level" as the paired intervals say: settled at 20, not settled at 100
assert paired[20]['worse_alone'] == paired[20]['n'] and paired[20]['minus_alone'][1] > 0
assert paired[100]['minus_alone'][1] < 0 < paired[100]['minus_alone'][2]
assert all(b['none'][1] == by_book[str(f)]['readings, no notebook'] for f, b in best_buy.items() if b['none'][1] >= 2)
assert 'range(min(n_closed, 12))' in read(os.path.join(CODE, 'run_scaling.py'))
b20, b100, b250, b500, b1000 = (best_buy[f] for f in (20, 100, 250, 500, 1000))
says('With 20 tables to come the best split has no notebook at all \u2014 %d readings on each, %s \u2014 and the best '
     'split that keeps one is %s. With 100 to come the two are %s and %s: a tie on this many notebooks. From 250 on, a '
     'notebook of 64 tables wins, by %s at 250 and by %s at 500.'
     % (b20['k'], cm(b20['miss']), cm(b20['some'][0]), cm(b100['none'][0]), cm(b100['some'][0]),
        cm1(b250['none'][0] - b250['miss']), cm1(b500['none'][0] - b500['miss'])),
     FUTURES == [20, 100, 250, 500, 1000], b20['tables'] == 0, b100['tables'] == 0,
     abs(b100['none'][0] - b100['some'][0]) < 0.3, b250['tables'] == b500['tables'] == b1000['tables'] == 64,
     b1000['k'] == 1, b1000['none'][1] == 1)
lead = {f: (-paired[f]['minus_limit'][0], -paired[f]['minus_limit'][2], -paired[f]['minus_limit'][1]) for f in (250, 500)}
says('Against readings alone in its best form, a penalty picked with the exam in hand, the lead is %s [%s, %s] at 250 and '
     '%s at 500.' % (cm(lead[250][0]), fx(lead[250][1]), fx(lead[250][2]), cm1(lead[500][0])),
     lead[250][1] > 0, lead[500][1] > 0, b250['tables'] == b500['tables'] == 64,
     abs(paired[250]['limit'] - b250['miss'] - lead[250][0]) < 1e-9,
     abs(paired[500]['limit'] - b500['miss'] - lead[500][0]) < 1e-9)
says('at 500. At 1,000 there is one reading for each table and nothing but the notebook to read it with.',
     FUTURES[4] == 1000, b1000['k'] == 1)
says('The reader won with %d past tables; this bill, with 1,000 tables to come, pays for %d. No reader was trained with '
     'one reading and a notebook that small' % (one_reading['tables'], b1000['tables']),
     [c['tables'] for c in cells if c['K'] == 1] == [768])
says('at a fixed budget of 300,000 labels, with 5-way one-shot tasks and 1, 3 or 5 training shots over three runs')

# ---- 9
fits = {}
printed = io.StringIO()
with contextlib.redirect_stdout(printed):
    for rule in ('the careful pull', 'the list rule', 'two pulls'):
        fits[rule] = FIT.run(rule, A)
        print()
    print('wrote runs/fit.json')
report = read(os.path.join(CODE, 'runs', 'fit_report.txt'))
assert printed.getvalue() == report, 'runs/fit_report.txt is not what fit_power_law.py prints'
assert json.loads(read(os.path.join(CODE, 'runs', 'fit.json'))) == json.loads(json.dumps(fits))
block = [b for b in report.split('\n\n') if b.startswith('rule: the list rule')][0]
shown = [o for o in outputs if 'rule: the list rule' in o.text()]
assert len(shown) == 1 and block in shown[0].find(lambda n: n.tag == 'pre')[0].text(), 'the printed block is not the program\'s'
assert 'SciPy least_squares' in block and '(largest gap 0.00e+00)' in block      # "agree to the last digit printed"
fit = fits['the list rule']
curve = lambda v: fit['E'] + fit['A'] * v ** (-fit['alpha'])
med = lambda V: float(np.median(A[str(V)]['the list rule']))
says('fit on the medians of the list rule at 8, 12, 16, 32 kinds', FIT.FIT_ON == (8, 12, 16, 32))
says('and hold out 64 and 256.', FIT.HOLD_OUT == (64, 256))
bound('the residuals at the four fitted sizes are all under 0.05 cm.', max(abs(curve(V) - med(V)) for V in FIT.FIT_ON) < 0.05)
says('On the two sizes it never saw it is wrong by %s and %s cm, both in the same direction: it is too pessimistic about '
     'large notebooks.' % (sg(curve(64) - med(64)), sg(curve(256) - med(256))), curve(64) > med(64), curve(256) > med(256))
says('it says %s at two kinds where the measured median is %s.' % (cm1(curve(2)), cm1(med(2))))
says('its whole output, for three rules, is in runs/fit_report.txt', report.count('rule: ') == 3)

# ---- 10
invented = {V: {rule: ti(arr(raw['invented kinds'][V], rule) - arr(A[V], rule)) for rule in FORMULA} for V in ('4', '8')}
table('Invented kinds minus found kinds', ['rule', 'at 4 kinds', 'at 8 kinds'],
      [[rule, band(invented['4'][rule]), band(invented['8'][rule])] for rule in FORMULA],
      caption='Invented kinds minus found kinds, paired on the same 40 notebooks, with 95% intervals. A negative number '
      'means inventing helped.')
says('At four kinds, inventing bought something for three of the four rules, most for two pulls: %s. It bought the careful '
     'pull nothing that is settled.' % cm(-invented['4']['two pulls'][0]),
     sorted(rule for rule in FORMULA if invented['4'][rule][2] < 0) == ['the list rule', 'the pull', 'two pulls'],
     min(FORMULA, key=lambda r: invented['4'][r][0]) == 'two pulls',
     invented['4']['the careful pull'][1] < 0 < invented['4']['the careful pull'][2])
bound('At eight kinds it still bought two pulls %s, with the whole interval below zero; the list rule\'s gain is not '
      'settled, and the pull and the careful pull moved by less than a tenth of a centimetre.'
      % cm(-invented['8']['two pulls'][0]), invented['8']['two pulls'][2] < 0,
      invented['8']['the list rule'][1] < 0 < invented['8']['the list rule'][2],
      abs(invented['8']['the pull'][0]) < 0.1, abs(invented['8']['the careful pull'][0]) < 0.1)
says('two pulls goes from %s at four kinds to %s at sixty-four, %s.'
     % (cm(vm(4, 'two pulls')), cm(vm(64, 'two pulls')), cm1(vm(4, 'two pulls') - vm(64, 'two pulls'))),
     vm(4, 'two pulls') - vm(64, 'two pulls') > 3 * -invented['4']['two pulls'][0])

# ---- 11
says('with the same total spread of about 60 centimetres. These are 24 bolts as the program draws them in that world',
     round(float(np.sqrt(trade.var_set))) == 60, abs(T.Trade(one_cloud=True).var_set - trade.var_set) < 1e-9)
says('In the two-cloud world the list rule reaches %s against the pull\'s %s; in the one-cloud world the list rule reaches '
     'only %s against the pull\'s %s, and at two kinds it is worse than plain readings alone in %d of %d notebooks.'
     % (cm(vm(256, 'the list rule')), cm(vm(256, 'the pull')), cm(vm(256, 'the list rule', B)), cm(vm(256, 'the pull', B)),
        lost(2, 'the list rule', ALONE, B).sum(), N),
     vm(256, 'the list rule') < vm(256, 'the pull'), vm(256, 'the list rule', B) > vm(256, 'the pull', B))
says('The careful pull there lost to plain readings alone in %d and %d of %d notebooks at two and three kinds, and to the '
     'limit in %d and %d.' % (lost(2, 'the careful pull', ALONE, B).sum(), lost(3, 'the careful pull', ALONE, B).sum(), N,
                              lost(2, 'the careful pull', LIMIT, B).sum(), lost(3, 'the careful pull', LIMIT, B).sum()))
says('as the last row of section 6\'s table shows', list(names)[-1] == 'one cloud, K = 3',
     crossings['one cloud, K = 3'] != crossings['two clouds, K = 3'])
says('with 20 tables ahead the best split of the bill is %s, %s, and the best split that keeps a notebook reaches %s. '
     'With many to come she should buy the notebook and push once: at 1,000 ahead, %s, %s.'
     % (split(b20['k'], b20['tables']), cm(b20['miss']), cm(b20['some'][0]), split(b1000['k'], b1000['tables']),
        cm(b1000['miss'])), b20['miss'] <= b20['some'][0])
says('takes %s off readings alone and lowers the ceiling itself by %s.'
     % (cm1(drawn - best_miss), cm1(saved['ceiling_drawn'] - saved['ceiling_best'])))
says('the step from a straight-line rule to two hidden units is worth %s, and everything after it %s.'
     % (cm1(first[0]), cm1(rest[0])))
says('A rule with a formula was ahead of the trained reader in %d of the %d cells we trained; the reader was ahead in %d, '
     'the cell with one reading on the new table and %d past tables, by %s on %d notebooks.'
     % (n_rule, len(cells), n_reader, one_reading['tables'], band(d1), one_reading['n']))
bound('Against plain readings alone the careful pull lost in %d of %d notebooks at two kinds and %d of %d at four, and '
      'only in notebooks from which a whole sort of cloth was missing.' % (n_plain[2], N, n_plain[4], N), mixed_lost == 0)
bound('Against readings alone in its best form, a limit she could not run, it lost in %d of %d at two kinds, %d of %d at '
      'three and the same %d at four, and it is settled as better only from five kinds up.'
      % (n_limit[2], N, n_limit[3], N, n_limit[4]), n_limit[4] == n_plain[4],
      [V for V in VS if d_limit[V][2] < 0] == [V for V in VS if V >= 5])
table('The closing table', ['Rule', 'told', 'at 2 kinds', 'at 8 kinds', 'at 256 kinds'], [
    ['readings alone', 'nothing of the past'] + [cm(alone3)] * 3,
    ['readings alone, the limit', 'nothing of the past, and a penalty picked with the exam in hand'] + [cm(limit3)] * 3,
    ['one answer for all', 'the notebook as one heap'] + [cm(pooled[V]) for V in (2, 8, 256)],
    ['the pull', 'the notebook, as one bell'] + [cm(vm(V, 'the pull')) for V in (2, 8, 256)],
    ['the careful pull', 'the notebook, with its bolts named'] + [cm(vm(V, 'the careful pull')) for V in (2, 8, 256)],
    ['the list rule', 'the notebook, kept whole'] + [cm(vm(V, 'the list rule')) for V in (2, 8, 256)],
    ['two pulls', 'the notebook, and that there are two sorts'] + [cm(vm(V, 'two pulls')) for V in (2, 8, 256)],
    ['the reader', 'the notebook, through training', cm(at2['reader']), cm(at8['reader']), cm(at256['reader'])],
    ['the ceiling', 'the trade range itself'] + [cm(ceil3)] * 3],
    caption='The closing table. Typical miss in centimetres, three readings on the new table, 256 past tables. Rules: '
    '40 notebooks. The reader: the first %d of them at 2 and 8 kinds and the first %d at 256.' % (at2['n'], at256['n']))
assert at2['n'] == at8['n'] == 20 and at256['n'] == 5

# ---- running it, and practice: the arithmetic of each worked solution is done again here
for reference in ('section 8 comes back to why this cell matters', 'which follows from section 3',
                  'That last row is the cell of section 7 in which the reader was ahead of every rule with a formula',
                  'on the same axes as the drawing in section 1'):
    says(reference)
says('the trade is generated from the numbers in section 1')
says('the training step described in section 7 is the training step that runs')
says('--quick runs everything at a small size in under a minute')
for title in ('1. Count the kinds.', '2. Price two purchases.', '3. A flat curve with a new cause.',
              '4. Fit and extrapolate.', '5. Choose a rule from a threshold table.', '6. Find the bug.',
              '7. Invent variety, carefully.', '8. Carry a published number home.'):
    says(title)
says('A gym keeps records of 300 past treadmills, bought from six models.')
says('the dashed curves in section 4, which flatten high', line('eight kinds', 256) > line('full variety', 256))
says('a notebook of 32 past machines at six readings each')
says('cheaper when 60 machines are still to come and when 600 are')
says('Going from 0 to 32 past copiers costs 6 \u00d7 32 = 192 readings once', 6 * 32 == 192)
says('two extra readings cost 2 \u00d7 (copiers still to come); 32 past copiers cost 192 once. With 60 copiers to come '
     'the readings cost 120 and are the cheaper purchase; with 600 they cost 1,200 and the notebook is. The two costs '
     'meet at 96 copiers.', 2 * 60 == 120 < 192 < 2 * 600 == 1200, 192 / 2 == 96)
says('is the whole of section 8')
says('the measured misses that section 8 has for snooker tables')
says('is flat from twenty tasks on')
says('Two points fix A and \u03b1 once E is fixed at 11.')
alpha = np.log(2.4 / 1.2) / np.log(32 / 8)
amp = 2.4 * 8 ** alpha
says('With E = 11 the excesses are 2.4 and 1.2, so \u03b1 = log(2.4/1.2)/log(32/8) = log 2 / log 4 = 0.5, and '
     'A = 2.4 \u00d7 8^0.5 \u2248 6.79. At 256 kinds the curve says 11 + 6.79/16 \u2248 11.42, against a measured 11.20: '
     'too pessimistic by about 0.2, in the same direction as section 9\'s held-out residuals and about their size.',
     abs(13.4 - 11 - 2.4) < 1e-9, abs(12.2 - 11 - 1.2) < 1e-9, abs(alpha - 0.5) < 1e-12, '%.2f' % amp == '6.79',
     '%.2f' % (11 + amp / 16) == '11.42', 0.15 < 11 + amp / 16 - 11.20 < 0.25,
     0.15 < curve(64) - med(64) < 0.25 and 0.15 < curve(256) - med(256) < 0.25)
says('A curve of typical miss against kinds reads 13.4 at 8 kinds and 12.2 at 32. Fit A\u00b7V^\u2212\u03b1 + E by hand with '
     'E fixed at 11, predict the value at 256 kinds, and compare it with a measured 11.20.')
says('A crossing of 16 means the rule is not settled as better than ignoring the past until 16 kinds.')
says('reports crossings of 16 (A), \u201cworse at every size tried\u201d (B), 6 (C) and 24 (D). It has ten kinds of board.',
     6 <= 10 < 16 < 24)
says('because section 6\'s moved when the rival was given its best form',
     any(crossings[label]['plain'] != crossings[label]['limit'] for label in crossings))
bound('because on this page the careful pull lost to plain readings alone only with a notebook that missed a whole sort',
      mixed_lost == 0)
says('which = rng.integers(0, 1, size=n_tables)', (np.random.default_rng(0).integers(0, 1, size=50) == 0).all())
says('so every table is drawn from bolt 0')
says('rng.integers(0, n_kinds, size=n_tables)', 'which = rng.integers(0, n_kinds, size=n_tables)' in read(os.path.join(CODE, 'tables.py')))
says('section 10 measured mixing, not added noise')
says('settles at about 150 at large budgets. You have 3,000 labelled points to spend on past tasks')
says('At 150 points a task the budget buys 3,000 / 150 = 20 tasks.', 3000 / 150 == 20)
says('nothing says 3,000 points is large in the paper\'s sense')
says('and section 5 is about what four kinds can do')
says('hold the 3,000 fixed, try three splits around the published one \u2014 say 40 tasks of 75, 20 of 150 and 10 of 300',
     40 * 75 == 20 * 150 == 10 * 300 == 3000)
for source in ('NeurIPS 2023, arXiv 2306.15063v2', 'AAAI 2022, arXiv 2103.08463v3 \u2014 Theorems 1 to 3',
               'text and page image of Figure 2', 'AISTATS 2021, arXiv 2102.00127', 'text of the first arXiv release (v1)', 'Its Table 1 is not quoted here',
               'ICLR 2021, arXiv 2002.09434v2, Theorem 4.1 and Assumptions 4.1 to 4.4', 'arXiv 2212.04458v2',
               'the 2^13-task figure'):
    says(source)
assert flat.count('read 26 December 2026') == 5
says('read 26 December 2026')

# ---- readiness and recap
says('that in this world a rule with a formula was ahead of the trained reader in %d of the %d cells we trained, that the '
     'ten-number two pulls beat the reader at 256 kinds (%s), that at eight kinds every rule with a formula beat it by %s '
     'to %s, and that the %d cell in which the reader was ahead \u2014 one reading on the new table and %d past tables, '
     '%s on %d notebooks' % (n_rule, len(cells), band(d256['two pulls']), cm1(min(-g[0] for g in gaps8)),
                             cm1(max(-g[0] for g in gaps8)), n_reader, one_reading['tables'], band(d1), one_reading['n']))
says('that gap was %s wide at three readings \u2014 %s against readings alone in its best form \u2014 of which only %s '
     'needed a bent rule and almost none of it needed a large one.'
     % (cm1(alone3 - ceil3), cm1(limit3 - ceil3), cm1(vm(256, 'the pull') - ceil3)), rest[0] < 0.5)
bound('From two to six kinds the notebook is a gamble: at every one of those sizes some notebook lost to plain readings '
      'alone (%s of %d), and from eight kinds up none did.' % (', '.join(str(n_plain[V]) for V in (2, 3, 4, 5, 6)), N),
      all(n_plain[V] > 0 for V in (2, 3, 4, 5, 6)), all(n_plain[V] == 0 for V in VS if V >= 8))
bound('It lost to plain readings alone only when a whole sort of task was missing \u2014 at four kinds, %d of the %d '
      'notebooks missing a sort lost and %d of the other %d' % (lose4[flag4].sum(), flag4.sum(), lose4[~flag4].sum(),
                                                             (~flag4).sum()), mixed_lost == 0)
says('Against the limit, readings alone in its best form, it also lost in notebooks that held both sorts: %d of %d at '
     'two kinds and %d of %d at three.' % (lost(2, 'the careful pull', LIMIT)[~one_sort(2)].sum(), (~one_sort(2)).sum(),
                                          lost(3, 'the careful pull', LIMIT)[~one_sort(3)].sum(), (~one_sort(3)).sum()),
     lost(2, 'the careful pull', LIMIT)[~one_sort(2)].any(), lost(3, 'the careful pull', LIMIT)[~one_sort(3)].any())
says('by a factor of %d against plain readings alone' % (max(plain_all) // min(plain_all)))

# words that bound something without a digit: each one is tested here too
bound('there is no number of kinds below which the notebook cannot work', all(n_plain[V] < N for V in VS))
bound('There is no number of kinds below which the notebook always loses', all(n_plain[V] < N and n_limit[V] < N for V in VS))

# ================================================== 6. the scan for bound words
WORDS = (r'\bat most\b|\bwithin\b|\bless than\b|\bno more than\b|\bup to\b|\bnever\b|\bunder\b|\bat least\b|'
         r'\bonly when\b|\bonly in\b|\bonly with\b|\bfewer than\b|\bnot more than\b|\balways\b|\bevery one\b')
# uses of those words that bound nothing measured here: published statements, and plain English
PLAIN = ('The expected excess risk is at most of the order of', 'and needed at least 2^13 tasks', 'it needs at least twice',
         'the list rule never crosses it within the kinds tried', '--quick runs everything at a small size in under a minute',
         'with the test always at five shots', 'Before a match a player always asks', 'a sort she has never covered',
         'two or three', 'every one of their sequences was freshly drawn', 'that it never saw', 'On the two sizes it never saw',
         'a sort of cloth nobody in the notebook has ever laid', 'examples within one task',
         'within that sort', 'averages within a bolt first', 'one notebook under the careful pull',
         'under the paper\'s own test protocol', 'were worse than ignoring the past at ten kinds')
loose = []
for hit in re.finditer(WORDS, flat):
    inside = lambda text: any(s <= hit.start() and hit.end() <= s + len(text)
                              for s in [m.start() for m in re.finditer(re.escape(text), flat)])
    if not any(inside(text) for text in bounds) and not any(inside(text) for text in PLAIN if text in flat):
        loose.append(flat[max(0, hit.start() - 70):hit.end() + 50])
assert not loose, 'bound words without a check of their own sentence:\n  ' + '\n  '.join(loose)
done += 1

# ============================================================= 8. the two labs
one_d = lambda v: '%.1f' % v
two_d = lambda v: '%.2f' % v
listed = lambda names_: ', '.join(names_[:-1]) + ' and ' + names_[-1] if len(names_) > 1 else names_[0]


def kinds_sentence(V):
    behind = [rule for rule in ('the careful pull', 'the pull', 'the list rule', 'two pulls') if vm(V, rule) > alone3]
    tail = ' Worse than plain readings alone on average: %s.' % listed(behind) if behind else ''
    behind_limit = [rule for rule in ('the careful pull', 'the pull', 'the list rule', 'two pulls') if vm(V, rule) > limit3]
    tail += ' Worse than the limit on average: %s.' % listed(behind_limit) if behind_limit else ''
    return ('%d kinds: the careful pull averages %s cm. It lost to plain readings alone in %d of %d notebooks and to the '
            'limit in %d of %d.%s' % (V, one_d(careful[V].mean()), n_plain[V], N, n_limit[V], N, tail))


def money_sentence(future, n_tables):
    left = BUDGET - 6 * n_tables
    k = left // future
    b = best_buy[future]
    best = ' Best split: %s, %s cm.' % (split(b['k'], b['tables']), two_d(b['miss']))
    if k < 1:
        return ('%d past tables cost %s of the %s readings: %s for %s tables to come.'
                % (n_tables, thousands(6 * n_tables), thousands(BUDGET),
                   'nothing is left' if left == 0 else 'less than one reading each is left', thousands(future))) + best
    if n_tables == 0 and k == 1:
        return ('No notebook, and one reading on each of %s tables to come: no rule can fit a line to one push.'
                % thousands(future)) + best
    return ('%s, and %d %s on each of %s tables to come: %s cm.'
            % ('%d past tables' % n_tables if n_tables else 'No notebook', k, 'reading' if k == 1 else 'readings',
               thousands(future),
               two_d(grid['%d,%d' % (k, n_tables)]))) + best


labs = rendered['labs']
assert [V for V, _ in labs['kinds']] == VS
for V, sentence in labs['kinds']:
    assert sentence == kinds_sentence(V), (sentence, kinds_sentence(V))
assert [(f, n) for f, n, _ in labs['money']] == [(f, n) for f in FUTURES for n in SIZES]
for future, n_tables, sentence in labs['money']:
    assert sentence == money_sentence(future, n_tables), (sentence, money_sentence(future, n_tables))
    left = BUDGET - 6 * n_tables                        # no state says "nothing is left" while spending more than the bill
    assert 6 * n_tables + (left // future) * future <= BUDGET
done += len(labs['kinds']) + len(labs['money'])
says(kinds_sentence(4))                                    # the states the page opens with
says(money_sentence(250, 64))

# the first lab: the JavaScript rules against the Python ones, on its opening readings, on every
# reading at both ends of its range, and on 300 random tables
module = json.loads(read(module_path).split('export default ', 1)[1].rstrip().rstrip(';'))
lines = np.array(module['labLines'], dtype=float)
rng = np.random.default_rng(424242)
_, _, nx, ny = T.notebook(trade, 12, 12, 3, rng)
assert np.allclose(lines, T.readings_alone(T.summary(nx, ny)), atol=6e-5) and len(lines) == module['labTables'] == 12
says('the list rule holds a notebook of only 12 past tables')
cases, opening = [], labs['openingReadings']
for readings in opening:
    cases.append(readings)
    for i in range(3):
        for end in (-80, 520):
            moved = [list(r) for r in readings]
            moved[i][1] = end
            cases.append(moved)
rng = np.random.default_rng(5150)
for _ in range(300):
    phi = trade.draw_bolts(1, rng)
    x, y = trade.read(phi, 3, rng)
    cases.append([[float(a), float(b)] for a, b in zip(x[0], y[0])])
script = '''
import * as model from 'file:///%s';
const cases = %s, lines = %s, out = [];
for (const r of cases) {
  const s = model.summary(r);
  out.push([model.readingsAlone(s), model.pullTowards(s, [model.world.muPace, 0], [model.varPace, model.varSet]),
            model.listRule(s, lines), model.exactBest(s)]);
}
console.log(JSON.stringify({ out, low: model.OPENING.low, top: model.OPENING.top }));
''' % (os.path.join(ROOT, 'src', 'learn', 'data', 'meta-scale-model.js').replace('\\\\', '/').replace('\\', '/'),
       json.dumps(cases), json.dumps(lines.tolist()))
path = os.path.join(tempfile.gettempdir(), 'mscale_model_check_%d.mjs' % os.getpid())
with open(path, 'w', encoding='utf-8') as f:
    f.write(script)
try:
    got = subprocess.run(['node', path], capture_output=True, text=True, cwd=ROOT, timeout=180)
finally:
    os.remove(path)
assert got.returncode == 0, got.stderr[-400:]
got = json.loads(got.stdout)
assert (got['low'], got['top']) == (-80, 520)


def python_rules(readings):
    x = np.array([[p[0] for p in readings]], dtype=float)
    y = np.array([[p[1] for p in readings]], dtype=float)
    s = T.summary(x, y)
    return [T.readings_alone(s)[0], T.pull(s, trade.mu, trade.spread, trade.sigma)[0],
            T.list_rule(s, lines, trade.sigma)[0], T.exact_best(s, trade)[0]]


for readings, js_lines in zip(cases, got['out']):
    for mine, theirs in zip(python_rules(readings), js_lines):
        assert np.abs(np.array(theirs) - mine).max() < 1e-6, (readings, theirs, mine)
done += len(cases)
truth0 = np.array([[58.0, 60.0]])
says('Typical miss against this table\'s line: readings alone %s \u00b7 pull %s \u00b7 list rule %s \u00b7 exact best %s.'
     % tuple(cm1(T.typical_miss(line_[None], truth0)) for line_ in python_rules(opening[0])),
     opening[0] == [[1, 58 + 60 + 14], [3, 3 * 58 + 60 - 9], [6, 6 * 58 + 60 + 21]])

# ================================================ 7. every digit is accounted for
left_over = sorted({flat[max(0, i - 60):i + 40] for i, ch in enumerate(flat) if ch.isdigit() and not covered[i]})
assert not left_over, 'numbers in the prose that no sentence above checks:\n  ' + '\n  '.join(left_over[:30])
assert not page_tables, 'tables no check built again: %d' % len(page_tables)
# decimals in a key or a drawing
key_numbers = [squash(li.text()) for ul in keys for li in ul.find(lambda n: n.tag == 'li') if re.search(r'\d', li.text())]
assert sorted(key_numbers) == sorted([
    'plain readings alone, %s' % cm1(alone3), 'the limit: readings alone at its best, %s' % cm1(limit3),
    'the ceiling, %s' % cm1(ceil3), 'a notebook above 80 cm, drawn at the top edge in its own colour',
    'a reader with a hidden layer, with its 95 % interval']), key_numbers
drawing = lambda start: [s for s in svgs if s.attrs['aria-label'].startswith(start)][0]
decimals = sorted(squash(t.text()) for s in svgs for t in s.find(lambda n: n.tag == 'text') if re.search(r'\d\.\d', t.text()))
assert decimals == sorted([fx(best_miss), fx(drawn), fx(worst_miss)]), decimals
texts = [squash(t.text()) for t in drawing('One bill, split three ways').find(lambda n: n.tag == 'text')]
assert texts[-1] == 'full width: %s readings' % thousands(BUDGET), texts
assert '1000' not in ' '.join(texts) and '1,000' in texts, texts     # the page's way of writing a thousand
for future, n_tables, k in zip(*[iter(int(t.replace(',', '')) for t in texts[1:-1])] * 3):
    assert k == (BUDGET - 6 * n_tables) // future and k >= 1, (future, n_tables, k)       # each split spends what the bill allows
for label, single in (('two clouds', False), ('one cloud', True)):
    assert np.allclose(module['bolts'][label], drawn_bolts[label], atol=6e-5)
    assert abs(np.std(drawn_bolts[label][:24, 1]) - 60) < 10      # the spread the text names is the spread that is drawn
first_six = drawn_bolts['two clouds'][:6, 1]
assert (first_six > 0).any() and (first_six < 0).any()
done += 4

# ======================================================= 9. the shipped files
PROCESS = re.compile(r'[A-Za-z]:[\\/]|\bUsers\b|AppData|\breview|\bcoordinator|\bversion|first author|design record|scratch', re.I)
assert not PROCESS.search(squash(page.text())), 'process word on the page: ' + PROCESS.search(squash(page.text())).group(0)
shipped = {}
for folder, _, names_ in os.walk(CODE):
    for name in names_:
        if name.endswith(('.py', '.md', '.txt', '.json')):
            shipped[os.path.relpath(os.path.join(folder, name), CODE).replace('\\', '/')] = read(os.path.join(folder, name))
assert '__pycache__' not in ' '.join(shipped)
for name, body in shipped.items():
    assert not PROCESS.search(body), 'local path or process word in %s: %s' % (name, PROCESS.search(body).group(0))
# the part of the report the recomputations printed is what the saved scores say
tail = shipped['runs/report.txt'].split('a. the rules with a formula on the notebooks')[1]
for key, (arm, V, n_tables, K) in zip(arm_rules, RS.ARM_CELLS):
    m = lambda rule: float(np.mean(arm_rules[key][rule]))
    assert ('arm %s, %3d kinds, %3d tables, K = %2d: pull %5.2f  careful %5.2f  list %5.2f  two pulls %5.2f  ceiling %5.2f'
            % (arm, V, n_tables, K, m('the pull'), m('the careful pull'), m('the list rule'), m('two pulls'), m('the ceiling'))) in tail
for label, c in cross.items():
    assert '%-20s careful pull %s   list rule %s' % (label, c['crossing']['the careful pull'], c['crossing']['the list rule']) in tail
for future_, v in by_book.items():
    assert ('%4d to come: no notebook, %2d each: plain %5.2f  limit %5.2f   |   %3d past tables, %2d each: %5.2f'
            % (int(future_), v['readings, no notebook'], np.mean(v[ALONE]), np.mean(v[LIMIT]), v['past tables'],
               v['readings, notebook'], np.mean(v['notebook']))) in tail
assert read(module_path).startswith('/* Generated by make_results.py from runs/results.json.')
assert 'at one fixed setting for all of them' in flat and 'frozen' not in flat
for future, b in best_buy.items():
    assert ('one bill, %5d future tables: %2d readings each, %3d past tables -> %.2f cm' % (future, b['k'], b['tables'], b['miss'])) in tail
# every link of the page names a lesson that exists
navigation = read(os.path.join(ROOT, 'src', 'learn', 'data', 'generated', 'navigation.js'))
links = sorted({a.attrs['href'] for a in page.find(lambda n: n.tag == 'a' and n.attrs.get('href', '').startswith('/learn/topic/'))})
assert len(links) == 15 and all('"id":"%s"' % link.split('/')[-1] in navigation for link in links), links
# no practice answer stands outside its worked solution
for answer in ('96 copiers', '6.79', '11.42', '3,000 / 150', 'Six kinds, not three hundred', 'bolt 0'):
    assert answer in flat and answer not in outside_answers, 'a practice answer outside its solution: ' + answer
done += 4

print('%d checks, all passed (%d of them sentences with a bound word, %d lab states, %d tables of rules compared '
      'between JavaScript and Python)' % (done, len(bounds), len(labs['kinds']) + len(labs['money']), len(cases)))
