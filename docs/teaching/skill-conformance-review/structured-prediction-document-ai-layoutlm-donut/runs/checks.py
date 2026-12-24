# clue check on the layouts of seed 2612: run once
from checks_lib import *; import json,sys,time
t=time.time(); D=sets(); print('documents',{k:len(v) for k,v in D.items()},round(time.time()-t,1),'s')
seen=collections.Counter(' '.join(w['text'] for w in d['words']) for v in D.values() for d in v); print('duplicate documents',sum(c-1 for c in seen.values()))
for k,v in D.items(): print(k,{s:sum(d['state']==s for d in v) for s in('given','absent','blank')},'no tax',sum(d['record']['tax']=='' for d in v),'delivery',sum(d['delivery'] for d in v),'balance',sum(d['balance'] for d in v),'words',round(sum(len(d['words']) for d in v)/len(v)),max(len(d['words']) for d in v))
tab=clue_tables(D['train']); bad=[]; table={}
print('share of printed values right: training, validation, new combination, new piece, both test groups')
for f in FIELDS:
    rows=[]
    for c in CLUES:
        r=[]
        for g in(['train'],['validation'],['new combination'],['new piece'],['new combination','new piece']):
            docs=[d for x in g for d in D[x] if d['record'][f]]; r.append(sum((i:=clue_answer(c,d,f,tab)) is not None and norm(d['words'][i]['text'])==norm(d['record'][f]) for d in docs)/len(docs))
        rows.append((r,c))
        if max(r[2],r[3])>.7 or r[4]>.6: bad.append((f,c,r))
    rows.sort(key=lambda x:-x[0][0]); table[f]=rows
    for r,c in rows: print(f'{f:<9}',*[f'{x:.2f}' for x in r],c)
json.dump(table,open('clues.json','w')); json.dump({'pass':not bad,'over':bad},open('gate.json','w')); print('STOP' if bad else 'GO',bad,flush=True)
if not bad and 'pilot' not in sys.argv: import pilot
