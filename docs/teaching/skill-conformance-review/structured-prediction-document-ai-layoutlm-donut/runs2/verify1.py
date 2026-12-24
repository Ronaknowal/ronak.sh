# author's own check of the reviewer's findings 2, 3, 4, 5, minor 1 and 11, from the saved answers of run 1
import gate; from methods import *; import pickle,json
from checks_lib import *
out,settings,T=pickle.load(open('answers.pkl','rb')); D=sets(); rng=np.random.default_rng(1)
A={k:[f'{k}-{s}' for s in range(3)] for k in('words','boxes','distances')}; A.update({m:[m] for m in('rule','plain rule','next','clue')})
ok=lambda r,m,f:outcome(r['true'][f],r['answer'][m][f])=='right'
def draws(rows,n=2000):
    by={}
    for i,r in enumerate(rows): by.setdefault(r['layout'],[]).append(i)
    L=list(by.values()); return [np.concatenate([rng.choice(L[j],len(L[j])) for j in rng.integers(0,len(L),len(L))]) for _ in range(n)]
for g in('new combination',):
    rows=out[g]; R=draws(rows)
    for side in('right','below'):
        has=np.array([sum(bool(r['true'][f]) and r['side'][f]==side for f in FIELDS) for r in rows])
        H={k:np.array([[sum(ok(r,m,f) for f in FIELDS if r['true'][f] and r['side'][f]==side) for m in ms] for r in rows]) for k,ms in A.items()}
        for a,b in(('boxes','words'),('distances','words'),('distances','boxes')):
            d=[(H[a][ix].mean(1).sum()-H[b][ix].mean(1).sum())/has[ix].sum() for ix in R]
            print(side,a,'-',b,round((H[a].mean(1).sum()-H[b].mean(1).sum())/has.sum(),3),np.round(np.quantile(d,[.025,.975]),3),'seeds',np.round((H[a].sum(0)-H[b].sum(0))/has.sum(),3))
    C={k:np.array([[count({'record':r['true'],'words':[]},{}) if 0 else [sum(ok(r,m,f) for f in FIELDS),sum(outcome(r['true'][f],r['answer'][m][f]) in('wrong value','invented') for f in FIELDS),sum(outcome(r['true'][f],r['answer'][m][f]) in('wrong value','missed') for f in FIELDS)] for m in ms] for r in rows]) for k,ms in A.items()}
    f=lambda c:(2*c[...,0]/(2*c[...,0]+c[...,1]+c[...,2])).mean()
    for a in('words','boxes','distances'): d=[f(C[a][ix].sum(0))-f(C['clue'][ix].sum(0)) for ix in R]; print(a,'- clue',round(f(C[a].sum(0))-f(C['clue'].sum(0)),3),np.round(np.quantile(d,[.025,.975]),3))
    for k,ms in A.items():
        print(k,'absent due',[sum(not r['answer'][m]['due'] for r in rows if r['state']=='absent') for m in ms],'blank',[sum(not r['answer'][m]['due'] for r in rows if r['state']=='blank') for m in ms],'no tax',[sum(not r['answer'][m]['tax'] for r in rows if not r['true']['tax']) for m in ms],'whole',[sum(all(outcome(r['true'][f],r['answer'][m][f]) in('right','rightly empty') for f in FIELDS) for r in rows) for m in ms])
print({k:settings[k] for k in('rule','rule without own values','next')})
S=json.load(open('post.json'))['send']
for gs in(('new combination',),('new piece',),('new combination','new piece')):
    al=sum((S[g] for g in gs),[]); res=[]
    for lim in sorted({0,9e9,*range(0,460,1)}):
        for nm,fn in(('none',lambda r:0),('lines',lambda r:not r[2]),('total',lambda r:not r[3])):
            s=[bool(r[1]>=lim or fn(r)) for r in al]; res.append((sum(s)+10*sum(r[0] and not q for r,q in zip(al,s)),lim,nm,sum(s)))
    print(gs,len(al),sorted(res)[:4],'limit 100+lines',[x for x in res if x[1]==100 and x[2]=='lines'])
tab=clue_tables(D['train'])
for g in('new combination','new piece'):
    docs=D[g]; print(g,{str(c):round(np.mean([same(d['record']['total'],text(d,clue_answer(c,d,'total',tab))) for d in docs]),2) for c in(('size',-1),('nth',-1),('cell',0))})
