"""python -B check_numbers.py : every decimal or percentage of the page's sentences and tables that appears in no output of the programs (then judged by hand)."""
import glob, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../..'))
page = open('src/learn/data/topics/alphazero.jsx', encoding='utf8').read()
page = re.sub(r'<CodeBlock.*?</CodeBlock>', '', page, flags=re.S).replace('−', '-')
page = re.sub(r'(href|from|src)=?"[^"]*"', '', page)
out = ' '.join(open(f, encoding='utf8').read() for f in glob.glob('public/learn-code/alphazero/*.stdout.txt'))
have = {round(abs(float(x)), 4) for x in re.findall(r'\d+\.\d+|\d+', out.replace(',', ''))}
for m in re.finditer(r'\d[\d,]*\.\d+%?|\d[\d,]*\d%?', page):
    t = m.group(); v = float(t.rstrip('%').replace(',', ''))
    if v < 10 and '.' not in t: continue
    d = len(t.rstrip('%').split('.')[1]) if '.' in t else 0
    if not any(abs(round(h, d) - v) < 1e-9 for h in have):
        print(t.ljust(9), page[max(0, m.start() - 60):m.end() + 40].replace('\n', ' '))
