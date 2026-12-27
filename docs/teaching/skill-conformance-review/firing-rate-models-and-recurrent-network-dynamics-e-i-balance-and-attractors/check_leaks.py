"""Searches the rendered body (everything before the Practice heading), the drawings' labels and the lab
readouts saved by check_page.mjs for each practice answer. Prints every hit; exit 1 if any hit is not
listed as a known coincidence. Run: python check_leaks.py <folder with page-text.txt and page-labels.txt>"""
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
folder = sys.argv[1]
text = open(os.path.join(folder, 'page-text.txt'), encoding='utf-8').read()
body = text[:text.index('Practice\n')] if 'Practice\n' in text else text
labels = open(os.path.join(folder, 'page-labels.txt'), encoding='utf-8').read()
answers = {
    1: ['0.72', '11.88', '11.0 ms', '1.220', '3.106', '1.823', '1.436', '1.406', '2.478', '5.12'],
    2: ['4.48', '11.05', '6.47', '12.86', '8.56', '14.75', '0.456', '1.116', '1.585', '0.575', '0.024', '0.708', '0.380', '0.280', '1.090', '4.22', '8.04', '6.43', '9.69', '8.84', '11.68'],
    3: ['0.15, −0.45', '0.0375', '−0.20', '0.166'],
    4: ['666.7', '462', '4.2 × 10', '47,460'],
    5: ['1.07', '6.11', '5.56', '0.24 Hz', '5.28'],
    7: ['12.97', '1.41°', '2.57', '57.7', '58.2'],
}
known = {(1, '0.72'): 'the starting rate of practice 1 (0.72 Hz) shares digits with a loop gain, a model change and a CV in the body; the answer (tau 11.0 ms and the rms errors) appears nowhere',
         (3, '−0.20'): 'a prefix of −0.201, a change per mV in section 6; practice 3 asks for a trace of −0.20 per ms'}
hits = 0
for k, vals in answers.items():
    for v in vals:
        for where, src in (('body', body), ('labels', labels)):
            for m in re.finditer(re.escape(v), src):
                ctx = src[max(0, m.start() - 50): m.end() + 30].replace('\n', ' ')
                tag = known.get((k, v))
                print(f'practice {k} “{v}” in {where}: …{ctx}…' + (f'  [known: {tag}]' if tag else ''))
                hits += 0 if tag else 1
print(f'{hits} unexplained hits')
sys.exit(1 if hits else 0)
