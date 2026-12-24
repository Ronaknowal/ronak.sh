# written AFTER the frozen scores were seen: the same routing question for the rule, and where the taggers fail
import gate; from methods import *; import pickle,json
out,settings,T=pickle.load(open('answers.pkl','rb')); D=sets(); r=settings['rule']; P={}
ct=lambda s:cents(s) if s else None
def stratum(d): return 'misprint' if d['misprint'] else 'delivery' if d['delivery'] else 'no tax' if not d['record']['tax'] else 'plain'
send={}
for g in('validation','new combination','new piece','misprint'):
    rows=[]
    for d,row in zip(D[g],out[g]):
        ix=row['index']['rule']; a=row['answer']['rule']; L=find_labels(d['words']); charge=0
        for f in FIELDS:
            if ix[f] is not None: charge=max(charge,min(x[0]+r['down']*x[1] for n,b,_ in L if n==f for x in [gaps(b,d['words'][ix[f]]['box'])] if x))
        li=[ct(x['amount']) for x in rule_items(d)]; s,t,z=(ct(a[f]) for f in SUMS)
        rows.append([any(outcome(d['record'][f],a[f]) not in('right','rightly empty') for f in FIELDS),charge,bool(li) and None not in li and sum(li)==s,s is not None and z is not None and s+(t or 0)==z,stratum(d),row['piece'],sum(not a[f] for f in FIELDS)])
    send[g]=rows; w=[x for x in rows if x[0]]; print(g,len(rows),'wrong',len(w),'lines fail',sum(not x[2] for x in rows),'total fails',sum(not x[3] for x in rows),'wrong passed by lines',sum(x[2] for x in w),'by total',sum(x[3] for x in w),'by both',sum(x[2] and x[3] for x in w),'right but sent by both',sum(not x[0] and not(x[2] and x[3]) for x in rows),flush=True)
P['send']=send
P['three']={m:{s:[0,0] for s in('plain','no tax','delivery','misprint')} for m in('rule','plain rule','next')}
for g in('new combination','new piece','misprint'):
    for d,row in zip(D[g],out[g]):
        for m in P['three']:
            x=P['three'][m][stratum(d)]; x[1]+=1; x[0]+=all(outcome(d['record'][f],row['answer'][m][f]) in('right','rightly empty') for f in SUMS)
print(P['three'],flush=True)
labels={w.lower() for t in(LABELS,HEADINGS) for v in t.values() for p in v for w in p.split()}
def hide(d): return {**d,'words':[{**w,'text':'?' if w['text'].lower().rstrip(':') in labels else w['text']} for w in d['words']]}
train=D['train'][::6]; P['diag']={}
for name in sorted(T):
    m,V=load(name); e=settings[name]['empty']; q={}
    for k,docs in(('training documents',train),('validation, label words hidden',[hide(d) for d in D['validation'][::2]]),('validation',D['validation'][::2]),('known layouts, label words hidden',[hide(d) for d in D['seen'][::2]]),('known layouts',D['seen'][::2])):
        q[k]=float(f1c(np.sum([count(d,model_all(d,t,e)) for d,t in zip(docs,model_tables(m,docs,V))],0)))
    P['diag'][name]=q; print(name,{k:round(v,3) for k,v in q.items()},flush=True)
json.dump(P,open('post.json','w'),default=lambda x:x.item())
