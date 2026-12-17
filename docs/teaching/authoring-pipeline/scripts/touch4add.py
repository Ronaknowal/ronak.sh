# usage: python -B touch4add.py <scratchpad> <json {topic:[files]}> <newfile>...  : like touch4, but files in <newfile> list may be ADDED to content.files
import json,sys,os
S=sys.argv[1]; sys.path.insert(0,S); import integrate as I
d=json.load(open(sys.argv[2],encoding='utf-8')); allow=set(sys.argv[3:])
L=json.loads(I.LEDGER.read_text(encoding='utf-8'))
for t,files in d.items():
    row=L['topics'][t]; assert row['implementation']['status']=='complete', t
    fs=row['content']['files']
    for p in files:
        if p not in fs and p not in allow: raise SystemExit(f'{t}: not a content file {p}')
        assert os.path.isfile(p), p
        fs[p]=I.sha(p)
    stale=[p for p,h in fs.items() if I.sha(p)!=h]
    if stale: raise SystemExit(f'{t}: other files changed {stale}')
    rp=row['implementation'].get('independentReview','')
    if not rp.startswith('docs/teaching/math'): rp=(I.BASE/t/'review.md').as_posix()
    row['implementation']['reviewedFiles']={**fs, rp: I.sha(rp)}
    print('refreshed',t)
L['updatedAt']=I.now(); I.write_json(I.LEDGER,L)
