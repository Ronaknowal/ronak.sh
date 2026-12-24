# every number of the page from the saved answers
import sys
if 'dev' not in sys.argv: import gate
if 'dev' in sys.argv: import small
import pickle,json,math,numpy as np
from methods import *
out,settings,T=pickle.load(open('answers.pkl','rb')); D=sets()
names=sorted(T); KINDS=[k for k in('words','boxes','distances') if any(n.startswith(k+'-') for n in names)]; SEEDS={k:[n for n in names if n.startswith(k+'-')] for k in KINDS}
METHODS={**{k:SEEDS[k] for k in KINDS},'rule':['rule'],'plain rule':['plain rule'],'next':['next'],'clue':['clue']}
R={'settings':settings}; rng=np.random.default_rng(0); NB=2000
def kinds(r,m,fields=FIELDS): return [outcome(r['true'][f],r['answer'][m][f]) for f in fields]
def cnt(r,m,fields=FIELDS):
    o=kinds(r,m,fields); return [o.count('right'),o.count('wrong value')+o.count('invented'),o.count('wrong value')+o.count('missed')]
GROUPS=['seen','new combination','new piece']
def resample(rows):
    by={}
    for i,r in enumerate(rows): by.setdefault(r['layout'],[]).append(i)
    L=list(by.values()); return [np.concatenate([rng.choice(L[j],len(L[j])) for j in rng.integers(0,len(L),len(L))]) for _ in range(NB)]
def f1v(c): 
    c=np.asarray(c,float); return 2*c[...,0]/np.maximum(1e-9,2*c[...,0]+c[...,1]+c[...,2])
def mean_f1(rows,members): return [float(f1v(np.sum([cnt(r,m) for r in rows],0))) for m in members]
main={}
for g in GROUPS:
    rows=out[g]; e={}
    for k,ms in METHODS.items():
        x={'f1':mean_f1(rows,ms)}
        x['records']=[sum(all(o in('right','rightly empty') for o in kinds(r,m)) for r in rows) for m in ms]
        x['fields']={f:[sum(outcome(r['true'][f],r['answer'][m][f])=='right' for r in rows if r['true'][f])/sum(bool(r['true'][f]) for r in rows) for m in ms] for f in FIELDS}
        x['side']={s:[(lambda p:sum(p)/len(p) if p else None)([outcome(r['true'][f],r['answer'][m][f])=='right' for r in rows for f in FIELDS if r['true'][f] and r['side'][f]==s]) for m in ms] for s in('right','below','above')}
        x['empty']={n:[(lambda p:[sum(p),len(p)])([not r['answer'][m][f] for r in rows if test(r)]) for m in ms] for n,f,test in
            (('due absent','due',lambda r:r['state']=='absent'),('due blank','due',lambda r:r['state']=='blank'),('tax absent','tax',lambda r:not r['true']['tax']))}
        x['outcomes']={o:[sum(kinds(r,m).count(o) for r in rows) for m in ms] for o in('right','wrong value','missed','invented','rightly empty')}
        if ms[0] in rows[0]['items']: x['items']=[float(f1v(np.sum([r['items'][m] for r in rows],0))) for m in ms]
        e[k]=x
    share=lambda f,test:[sum(not r['label'][f] for r in rows if test(r)),sum(bool(test(r)) for r in rows)]
    e['n']=len(rows); e['label rule']={'due absent':share('due',lambda r:r['state']=='absent'),'due blank':share('due',lambda r:r['state']=='blank'),'tax absent':share('tax',lambda r:not r['true']['tax']),
        'due given':share('due',lambda r:r['true']['due']),'tax given':share('tax',lambda r:r['true']['tax'])}
    main[g]=e
R['main']=main
arm=max(KINDS,key=lambda k:np.mean([settings[m]['validation_f1'] for m in SEEDS[k]])); R['arm']=arm
pairs=[(a,b) for a,b in(('boxes','words'),('distances','boxes'),('distances','words')) if a in KINDS and b in KINDS]+[(k,b) for k in KINDS for b in('rule','next')]
diff={}
for g in GROUPS:
    rows=out[g]; res=resample(rows); C={k:np.array([[cnt(r,m) for m in ms] for r in rows]) for k,ms in METHODS.items()}
    B={k:np.array([f1v(C[k][ix].sum(0)).mean() for ix in res]) for k in METHODS}
    for a,b in pairs:
        d=B[a]-B[b]; per=[]
        for l in sorted({r['layout'] for r in rows}):
            ix=[i for i,r in enumerate(rows) if r['layout']==l]; per.append((l,rows[ix[0]]['piece'],float(f1v(C[a][ix].sum(0)).mean()-f1v(C[b][ix].sum(0)).mean())))
        fa,fb=mean_f1(rows,METHODS[a]),mean_f1(rows,METHODS[b]); s=[x-y for x,y in zip(fa,fb if len(fb)>1 else fb*len(fa))]
        diff[f'{g}|{a}-{b}']={'diff':float(np.mean(fa)-np.mean(fb)),'low':float(np.quantile(d,.025)),'high':float(np.quantile(d,.975)),'seeds':s,'layouts':per}
    for f in FIELDS:   # reading rule: share of printed values right, best arm against the rule and against the best clue
        ok={k:np.array([[outcome(r['true'][f],r['answer'][m][f])=='right' for m in METHODS[k]] for r in rows]).mean(1) for k in(arm,'rule','clue')}; has=np.array([bool(r['true'][f]) for r in rows])
        for b in('rule','clue'):
            d=[((ok[arm]-ok[b])[ix]*has[ix]).sum()/has[ix].sum() for ix in res]
            diff[f'{g}|{f}|{arm}-{b}']={'diff':float((ok[arm]-ok[b])[has].mean()),'low':float(np.quantile(d,.025)),'high':float(np.quantile(d,.975))}
R['diff']=diff
# ---------------- R4 joint choice
BON=[0,.1,.25,.5,1,2,4,8]
def val_of(d): return {i:cents(w['text']) for i,w in enumerate(d['words']) if is_kind(w['text'],'amount')}
CH={g:{m:[{f:chances(d,t,f,settings[m]['empty']) for f in FIELDS} for d,t in zip(D[g],T[m][g])] for m in SEEDS[arm]} for g in('validation','new combination','new piece','misprint')}
VAL={g:[val_of(d) for d in D[g]] for g in CH}; scores=[]
for b in BON:
    c=np.zeros(3)
    for m in SEEDS[arm]:
        for d,ch,v in zip(D['validation'],CH['validation'][m],VAL['validation']): c+=count(d,dict(zip(SUMS,together(ch,v,b)[1])),SUMS)
    scores.append((b,float(f1c(c))))
bonus=max(scores,key=lambda x:(round(x[1],9),-x[0]))[0]; R['bonus']={'table':scores,'chosen':bonus}
JOINT={}
for g in('new combination','new piece','misprint'):
    for m in SEEDS[arm]:
        JOINT[g,m]=[[{f:alone(ch[f]) for f in SUMS}]+[dict(zip(SUMS,together(ch,v,b)[1])) for b in(0,bonus,8)] for ch,v in zip(CH[g][m],VAL[g])]
def stratum(d): return 'misprint' if d['misprint'] else 'delivery' if d['delivery'] else 'no tax' if not d['record']['tax'] else 'plain'
r4={}
for s in('plain','no tax','delivery','misprint'):
    for m in SEEDS[arm]:
        n=fixed=broke=0; good=[0]*4
        for g in('new combination','new piece','misprint'):
            for d,j in zip(D[g],JOINT[g,m]):
                if stratum(d)!=s: continue
                n+=1; ok=[all(outcome(d['record'][f],text(d,a[f])) in('right','rightly empty') for f in SUMS) for a in j]
                good=[x+o for x,o in zip(good,ok)]; fixed+=ok[2] and not ok[0]; broke+=ok[0] and not ok[2]
        r4[f'{s}|{m}']={'n':n,'right':good,'fixed':fixed,'broke':broke}
R['joint']=r4
# ---------------- R5 sending
GR=[0,.3,.5,.6,.7,.8,.9,.95,.98,.99,.995,.999,1.01]; COST=(1,10)
def cents0(s):
    try: return cents(s)
    except ValueError: return None
def state(d,ch,row,m,pick):
    a=dict(row['index'][m]); a.update(pick); wrong=any(outcome(d['record'][f],text(d,a[f])) not in('right','rightly empty') for f in FIELDS)
    low=min(ch[f][a[f]] for f in FIELDS); s,x,t=(cents0(text(d,a[f])) for f in SUMS)
    li=[cents0(v) for v in row['lines'][m]]; lines=bool(li) and None not in li and s is not None and sum(li)==s
    return wrong,low,lines,(s is not None and t is not None and s+(x or 0)==t)
RULES={'confidence':lambda w,c,l,t,k:c<k,'lines':lambda w,c,l,t,k:not l,'total':lambda w,c,l,t,k:not t,'confidence or lines':lambda w,c,l,t,k:c<k or not l,'confidence or both sums':lambda w,c,l,t,k:c<k or not l or not t}
r5={}; cost=lambda x:COST[0]*x[0]+COST[1]*x[1]
def res(rs,fn,k):
    sent=[bool(fn(*r[:4],k)) for r in rs]; return [sum(sent),sum(r[0] and not s for r,s in zip(rs,sent)),sum(r[0] for r in rs),len(rs)]
for when,j in(('one by one',0),('together',2)):
    for m in SEEDS[arm]:
        S={}
        for g in('validation','new combination','new piece','misprint'):
            S[g]=[]
            for i,(d,ch,row) in enumerate(zip(D[g],CH[g][m],out[g])):
                pick=JOINT[g,m][i][j] if g!='validation' else {f:alone(ch[f]) for f in SUMS} if j==0 else dict(zip(SUMS,together(ch,VAL[g][i],bonus)[1]))
                S[g].append(state(d,ch,row,m,pick)+(stratum(d),))
        test=S['new combination']+S['new piece']
        for name,fn in RULES.items():
            k=min(GR,key=lambda k:(cost(res(S['validation'],fn,k)),k)) if 'confidence' in name else 0
            r5[f'{when}|{m}|{name}']={'limit':k,'all':res(test,fn,k),**{s:res([r for r in test if r[4]==s],fn,k) for s in('plain','no tax','delivery')},'misprint':res(S['misprint'],fn,k),'curve':[[q]+res(test,fn,q) for q in GR] if 'confidence' in name else None}
        r5[f'{when}|{m}|records']=[[bool(r[0]),float(r[1]),bool(r[2]),bool(r[3]),r[4]] for r in test+S['misprint']]
R['send']=r5
json.dump(R,open('results.json','w'),default=lambda x:x.item())
for g,e in main.items():
    print('\n==',g,e['n'],'documents; "no label" says empty:',e['label rule'])
    for k in METHODS:
        x=e[k]; print(f"{k:<10} F1 {np.round(x['f1'],3)} records {x['records']} right/below/above {[None if v[0] is None else round(float(np.mean(v)),3) for v in x['side'].values()]} fields {[round(float(np.mean(v)),2) for v in x['fields'].values()]} empty {x['empty']} items {np.round(x.get('items',[]),3)}")
print('\nchosen arm',arm)
for k,v in diff.items(): print(f"{k:<48} {v['diff']:+.3f} [{v['low']:+.3f}, {v['high']:+.3f}]",np.round(v.get('seeds',[]),3))
print(R['bonus'])
for k,v in r4.items(): print(k,v)
for k,v in r5.items():
    if not k.endswith('records'): print(k,{a:b for a,b in v.items() if a!='curve'})
