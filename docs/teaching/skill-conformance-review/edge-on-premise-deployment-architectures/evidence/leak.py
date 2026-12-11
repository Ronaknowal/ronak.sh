"""Practice leak check: answers and distinctive setup phrases against the rendered body
(outside the practice section), every programme output and data file, and every lab state."""
import json, glob, sys
from pathlib import Path
HERE = Path(__file__).parent
body = json.load(open(HERE / sys.argv[1], encoding='utf-8'))['body']
i = body.rfind('13. Practice'); j = body.find('Further learning', i)
outside = body[:i] + body[j:]
pub = 'C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/edge-on-premise/'
progs = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(pub + '*') if not f.endswith('.txt') or f.endswith('stdout.txt'))
labs = set(json.load(open(HERE / 'lab_states.json')))
answers = {
 1: ['6.41 GB', '4.30 GB', '11.21 GB', '5.757', '2.150', '7.907', '34.5', '24.2', '10.058', '27.1', '54.3', '172,032', '9 \u00d7 10', '5.70 bits', 'Q5_K_M', '12,500', '0.92 billion'],
 2: ['128 GB/s', '7.97 GB', '7.98 GB', '16.0', '76%', '47%', '12.2 tokens', '7.6 tokens', 'steel enclosure', 'compressors'],
 3: ['745.2', '583.5', '58.5', '721.7', '560 ms', '35 ms', '130 tokens', '180 prompt tokens', '556 ms'],
 4: ['30\u201370', '10\u201345', 'probe counter', 'device degraded'],
 5: ['5,280', '5,000', '280 records', '7,280', '4.6%', 'day 197', '2,640', '6,000 records', '2,500 records'],
 6: ['0.000789', '1.27', '5.60', '8,000 requests', '16 servers', '0.6%'],
 7: ['discharge letters', 'Frankfurt', '30 days', 'trust-and-safety'],
}
bad = []
for k, toks in answers.items():
    for t in toks:
        where = [n for n, src in [('body', outside), ('programmes', progs)] if t in src] + (['lab'] if t in labs or t + ' ms' in labs or t + ' GB' in labs else [])
        if where: bad.append((k, t, where))
print('hits:', bad)
