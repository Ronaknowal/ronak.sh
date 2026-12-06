"""Usage: leak-check.py <page text> <lab states>. Looks for practice answers outside the practice section."""
import re, sys
page, states = (open(p, encoding='utf8').read() for p in sys.argv[1:3])
page = page[:page.index('9. Practice, hints and solutions')]
answers = {1: ['5, 4.5', '7.14', '4.29', '50/7'], 2: ['120 →', '135,000', '135000'], 3: ['three birds', 'small boat', 'six pairs', '6 pairs'],
           4: ['1.341', '0.24, 1.62', '1.62'], 5: ['720', 'same product'], 6: ['368,640,000', '92,160,000', '184,320', '19,906,560'],
           7: ['heaviest', 'total weight'], 8: ['2,304', '2304', '4.5 times', '35 right'], 9: ['0.768', '1.44, 0.48', 'already says'], 10: ['0.422', '0.155', '0.42', 'added to the scores', 'decimal numbers']}
number = lambda s: re.compile(r'(?<![\d.,])' + re.escape(s) + r'(?![\d])')
for n, items in answers.items():
    for s in items:
        for name, text in (('page', page), ('lab', states)):
            hits = [m.start() for m in number(s).finditer(text)]
            if hits: print(n, repr(s), name, len(hits), text[max(0, hits[0] - 60):hits[0] + 40].replace('\n', ' / '))
print('done')
