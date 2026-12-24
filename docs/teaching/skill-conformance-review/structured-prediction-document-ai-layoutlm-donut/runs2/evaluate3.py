# the one scoring of the second run. Everything is written to results3.json and answers3.json
import gate3
from data3 import *; from methods import *; import json,glob
from checks_lib import clue_tables,clue_answer,CLUES
D=sets3(); val=D['validation']; KINDS=['words','boxes','distances']; GROUPS=['known','new combination','new piece']
S1=json.load(open('settings.json')); r=S1['rule']; q=S1['rule without own values']; reach=S1['next']['reach']
NEW=[f'many-{k}-{s}' for k in KINDS for s in range(3)]; OLD=[f'{k}-{s}' for k in KINDS for s in range(3)]
assert all(os.path.exists(n+'.pt') for n in NEW+OLD)
tab=clue_tables(D['train']); best={}
for f in FIELDS:
    docs=[d for d in D['train'] if d['record'][f]]; best[f]=max(CLUES,key=lambda c:sum(same(d['record'][f],text(d,clue_answer(c,d,f,tab))) for d in docs))
R={'clue':{f:list(c) for f,c in best.items()},'empty weight':{},'validation':{},'kept':{n:json.load(open(n+'.json'))['kept'] for n in NEW+OLD}}
out={g:[dict(id=d['id'],layout=d['layout'],state=d['state'],piece=LAY2[d['layout']]['piece'],true=d['record'],answer={},items={},
     side={f:('above' if LAY2[d['layout']]['piece']==NEW_PIECES[1] else LAY2[d['layout']]['head_side' if f in FIELDS[:3] else 'sum_side']) for f in FIELDS}) for d in D[g]] for g in GROUPS}
say=lambda d,a:{f:text(d,i) for f,i in a.items()}
for g in GROUPS:
    for d,row in zip(D[g],out[g]):
        t=None; c={f:table(d['words'],f) for f in FIELDS}
        row['answer'].update({'rule':say(d,rule_all(d,r['down'],r['limit'],True,c)),'plain rule':say(d,rule_all(d,q['down'],q['limit'],False,c)),'next':say(d,next_all(d,reach)),'clue':say(d,{f:clue_answer(best[f],d,f,tab) for f in FIELDS})})
        row['items']['rule']=item_counts(d['items'],rule_items(d))
for n in NEW+OLD:
    m,V=load(n); tv=model_tables(m,val,V); idx={id(d):t for d,t in zip(val,tv)}
    if n in NEW: w,s,_=tune(val,EMPTY,lambda d,w:model_all(d,idx[id(d)],w))
    else: w,s=S1[n]['empty'],S1[n]['validation_f1']
    R['empty weight'][n]=w; R['validation'][n]=float(s)
    for g in GROUPS:
        for d,row,t in zip(D[g],out[g],model_tables(m,D[g],V)):
            row['answer'][n]=say(d,model_all(d,t,w)); row['items'][n]=item_counts(d['items'],model_items(d,t))
        h=[hide(d) for d in D[g]]
        for d,row,t in zip(h,out[g],model_tables(m,h,V)): row['answer'][n+' hidden']=say(d,model_all(d,t,w))
    print(n,'weight',w,'validation',round(s,3),flush=True)
json.dump(out,open('answers3.json','w'),default=lambda x:x.item())
# ---- measures
M={'rule':['rule'],'plain rule':['plain rule'],'next':['next'],'clue':['clue']}
for k in KINDS:
    for p,n in(('200 ','many-'),('20 ','')):
        M[p+k]=[f'{n}{k}-{s}' for s in range(3)]; M[p+k+' hidden']=[f'{n}{k}-{s} hidden' for s in range(3)]
o=lambda row,m,f:outcome(row['true'][f],row['answer'][m][f])
def cnt(row,m):
    x=[o(row,m,f) for f in FIELDS]; return [x.count('right'),x.count('wrong value')+x.count('invented'),x.count('wrong value')+x.count('missed')]
f1v=lambda c:2*c[...,0]/np.maximum(1e-9,2*c[...,0]+c[...,1]+c[...,2])
rng=np.random.default_rng(0)
def draws(rows,n=2000):
    by={}
    for i,x in enumerate(rows): by.setdefault(x['layout'],[]).append(i)
    L=list(by.values()); return [np.concatenate([rng.choice(L[j],len(L[j])) for j in rng.integers(0,len(L),len(L))]) for _ in range(n)]
PAIRS=[('200 boxes','200 words'),('200 distances','200 words'),('200 distances','200 boxes')]+[('200 '+k,b) for k in KINDS for b in('rule','plain rule','next','clue','20 '+k,'200 '+k+' hidden')]
R['main']={};R['diff']={}
for g in GROUPS:
    rows=out[g]; ix=draws(rows); C={k:np.array([[cnt(x,m) for m in ms] for x in rows]) for k,ms in M.items()}; e={}
    side={s:np.array([sum(bool(x['true'][f]) and x['side'][f]==s for f in FIELDS) for x in rows]) for s in('right','below','above')}
    H={(k,s):np.array([[sum(o(x,m,f)=='right' for f in FIELDS if x['true'][f] and x['side'][f]==s) for m in ms] for x in rows]) for k,ms in M.items() for s in side}
    for k,ms in M.items():
        e[k]={'f1':[float(f1v(C[k][:,j].sum(0))) for j in range(len(ms))],'whole':[sum(all(o(x,m,f) in('right','rightly empty') for f in FIELDS) for x in rows) for m in ms],
          'side':{s:[float(H[k,s][:,j].sum()/n.sum()) for j in range(len(ms))] for s,n in side.items() if n.sum()},
          'fields':{f:[sum(o(x,m,f)=='right' for x in rows if x['true'][f])/sum(bool(x['true'][f]) for x in rows) for m in ms] for f in FIELDS},
          'empty':{n:[[sum(not x['answer'][m][f] for x in rows if t(x)),sum(t(x) for x in rows)] for m in ms] for n,f,t in(('due absent','due',lambda x:x['state']=='absent'),('due blank','due',lambda x:x['state']=='blank'),('no tax','tax',lambda x:not x['true']['tax']))},
          'outcomes':{q_:[sum(o(x,m,f)==q_ for x in rows for f in FIELDS) for m in ms] for q_ in('right','wrong value','missed','invented','rightly empty')}}
        if ms[0] in rows[0]['items']: e[k]['items']=[float(f1v(np.sum([x['items'][m] for x in rows],0).astype(float))) for m in ms]
    e['n']=len(rows); R['main'][g]=e; B={k:np.array([f1v(C[k][i].sum(0)).mean() for i in ix]) for k in M}; L=sorted({x['layout'] for x in rows})
    for a,b in PAIRS:
        d=B[a]-B[b]; fa,fb=e[a]['f1'],e[b]['f1']; per=[]
        for l in L:
            j=[i for i,x in enumerate(rows) if x['layout']==l]; per.append([l,rows[j[0]]['piece'],float(f1v(C[a][j].sum(0)).mean()-f1v(C[b][j].sum(0)).mean())])
        R['diff'][f'{g}|{a} - {b}']={'diff':float(np.mean(fa)-np.mean(fb)),'low':float(np.quantile(d,.025)),'high':float(np.quantile(d,.975)),'seeds':[x-(fb[i] if len(fb)>1 else fb[0]) for i,x in enumerate(fa)],'layouts':per}
    for a,b in PAIRS[:3]:
        for s,n in side.items():
            if not n.sum(): continue
            d=[(H[a,s][i].mean(1).sum()-H[b,s][i].mean(1).sum())/max(1,n[i].sum()) for i in ix]
            R['diff'][f'{g}|{s} of label|{a} - {b}']={'diff':float((H[a,s].mean(1).sum()-H[b,s].mean(1).sum())/n.sum()),'low':float(np.quantile(d,.025)),'high':float(np.quantile(d,.975)),'seeds':((H[a,s].sum(0)-H[b,s].sum(0))/n.sum()).tolist()}
    arm='200 '+max(KINDS,key=lambda k:np.mean([R['validation'][f'many-{k}-{s}'] for s in range(3)])); R['arm']=arm
    for f in FIELDS:
        z={k:np.array([[o(x,m,f)=='right' for m in M[k]] for x in rows]).mean(1) for k in(arm,'rule','plain rule','clue')}; has=np.array([bool(x['true'][f]) for x in rows])
        for b in('rule','plain rule','clue'):
            d=[((z[arm]-z[b])[i]*has[i]).sum()/has[i].sum() for i in ix]; R['diff'][f'{g}|{f}|{arm} - {b}']={'diff':float((z[arm]-z[b])[has].mean()),'low':float(np.quantile(d,.025)),'high':float(np.quantile(d,.975))}
json.dump(R,open('results3.json','w'),indent=0,default=lambda x:x.item())
for g in GROUPS:
    print('\n==',g,R['main'][g]['n'])
    for k in M:
        x=R['main'][g][k]; print(f"{k:<22} F1 {np.mean(x['f1']):.3f} {np.round(x['f1'],3)} whole {x['whole']} side { {s:np.round(np.mean(v),3).item() for s,v in x['side'].items()} } empty {x['empty']} items {np.round(x.get('items',[]),3)}")
print('\narm',R['arm'],'kept',R['kept'],'\nweights',R['empty weight'],'\nvalidation',R['validation'],'\nclue',R['clue'])
for k,v in R['diff'].items(): print(f"{k:<70} {v['diff']:+.3f} [{v['low']:+.3f}, {v['high']:+.3f}]",np.round(v.get('seeds',[]),3))
