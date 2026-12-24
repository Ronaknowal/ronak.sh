# own count for minor 1 and bonus 4 (minor 11)
from methods import *; import json,pickle,collections
D=sets(); O=json.load(open('ocr-words.json')); S=json.load(open('settings.json'))['rule']; t=lambda ws,i:'' if i is None else ws[i]['text']
c=collections.Counter()
for k,ws in O.items():
    g,i=k.split('|'); d=D[g][int(i)]; a=rule_all(d,S['down'],S['limit'],True); b=rule_all({'words':ws},S['down'],S['limit'],True); b2=rule_all({'words':ws},S['down'],S['limit'],False); b3=rule_all({'words':ws},S['down'],10**9,True)
    L={n for n,_,_ in find_labels(ws)}
    for f in FIELDS:
        T=d['record'][f]
        if not T or not same(T,t(d['words'],a[f])) or same(T,t(ws,b[f])) or not any(same(T,w['text']) for w in ws): continue
        c['all']+=1; c['label not found' if f not in L else 'own values alone' if same(T,t(ws,b2[f])) else 'limit alone' if same(T,t(ws,b3[f])) else 'mixed']+=1
print(c)
