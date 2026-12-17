import json,sys,pathlib
sys.path.insert(0, sys.argv[1]); import integrate as I
d=json.load(open(sys.argv[2],encoding='utf-8'))
L=json.loads(I.LEDGER.read_text(encoding='utf-8'))
for t,files in d.items():
    row=L['topics'][t]; rp=row['implementation'].get('independentReview','')
    if not rp.startswith('docs/teaching/math'): continue
    assert row['implementation']['status']=='complete'
    fs=row['content']['files']
    for p in files:
        if p not in fs: raise SystemExit(f'{t}: not a content file {p}')
        fs[p]=I.sha(p)
    stale=[p for p,h in fs.items() if I.sha(p)!=h]
    if stale: raise SystemExit(f'{t}: other files changed {stale}')
    row['implementation']['reviewedFiles']={**fs, rp: I.sha(rp)}
    print('refreshed math row',t)
L['updatedAt']=I.now(); I.write_json(I.LEDGER,L)
