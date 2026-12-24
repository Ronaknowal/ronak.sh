import sys
DEV0="dev" in sys.argv
if not DEV0: import gate
if DEV0: import small
from methods import *; import json,glob,pickle
from checks_lib import clue_tables,clue_answer,CLUES
DEV='dev' in sys.argv
D=sets(); names=sorted(p[:-3] for p in glob.glob('*-[0-9].pt')); print('models',names)
cache={}
for g in ('validation','seen','new combination','new piece','misprint'):
    cache[g]=[{f:table(d['words'],f) for f in FIELDS} for d in D[g]]
idc={id(d):c for g in cache for d,c in zip(D[g],cache[g])}
val=D['validation']; settings={}
grid=[(a,b,o) for a in DOWN for b in LIMIT for o in(False,True)]
r,s,_=tune(val,grid,lambda d,g:rule_all(d,*g,idc[id(d)])); settings['rule']=dict(down=r[0],limit=r[1],own=r[2],validation_f1=s)
g0,s0,_=tune(val,[g for g in grid if not g[2]],lambda d,g:rule_all(d,*g,idc[id(d)])); settings['rule without own values']=dict(down=g0[0],limit=g0[1],validation_f1=s0)
n,s,_=tune(val,REACH,next_all); settings['next']=dict(reach=n,validation_f1=s)
tab=clue_tables(D['train']); best={}
for f in FIELDS:
    docs=[d for d in D['train'] if d['record'][f]]
    best[f]=max(CLUES,key=lambda c:sum(same(d['record'][f],text(d,clue_answer(c,d,f,tab))) for d in docs))
settings['clue']={f:list(c) for f,c in best.items()}
T={}
for name in names:
    m,V=load(name); T[name]={g:model_tables(m,D[g],V) for g in cache}
    idx={id(d):t for d,t in zip(val,T[name]['validation'])}
    w,s,_=tune(val,EMPTY,lambda d,w:model_all(d,idx[id(d)],w)); settings[name]=dict(empty=w,validation_f1=s)
json.dump(settings,open('settings.json','w'),indent=1)
print(json.dumps(settings,indent=1))
out={}
for g in cache:
    rows=[]
    for k,d in enumerate(D[g]):
        lay=LAY[d['layout']]; up=lay['piece']==NEW_PIECES[1]
        has={n for n,_,_ in find_labels(d['words'])}
        a={'rule':rule_all(d,*r,cache[g][k]),'plain rule':rule_all(d,*g0,cache[g][k]),'next':next_all(d,n),'clue':{f:clue_answer(best[f],d,f,tab) for f in FIELDS}}
        items={'rule':item_counts(d['items'],rule_items(d))}; conf={}; lines={}
        for name in names:
            t=T[name][g][k]; w=settings[name]['empty']; ch={f:chances(d,t,f,w) for f in FIELDS}
            a[name]={f:alone(ch[f]) for f in FIELDS}; conf[name]={f:ch[f][a[name][f]] for f in FIELDS}
            it=model_items(d,t); items[name]=item_counts(d['items'],it); lines[name]=[x['amount'] for x in it]
        rows.append(dict(id=d['id'],layout=d['layout'],piece=lay['piece'],state=d['state'],delivery=d['delivery'],balance=d['balance'],true=d['record'],
            side={f:('above' if up else lay['head_side' if f in FIELDS[:3] else 'sum_side']) for f in FIELDS},label={f:f in has for f in FIELDS},
            answer={m:{f:text(d,i) for f,i in x.items()} for m,x in a.items()},index=a,items=items,conf=conf,lines=lines))
    out[g]=rows
pickle.dump((out,settings,T),open('answers.pkl','wb')); json.dump(out,open('answers.json','w'))
print('saved')
