from methods import *; import pickle,json
out,S,T=pickle.load(open('answers.pkl','rb')); D=sets()
for n in sorted(T):
    if S[n]['empty']>.011: continue
    for g in('new combination','new piece'): print(n,g,{w:round(float(f1c(np.sum([count(d,model_all(d,t,w)) for d,t in zip(D[g],T[n][g])],0))),3) for w in(.01,.003,.001)})
VAL={}
for m in('words-0','words-1','words-2'):
    r={4:0,8:0}
    for g in('new combination','new piece'):
        for d,t in zip(D[g],T[m][g]):
            if d['delivery'] or not d['record']['tax']: continue
            ch={f:chances(d,t,f,S[m]['empty']) for f in SUMS}; v={i:cents(w['text']) for i,w in enumerate(d['words']) if is_kind(w['text'],'amount')}
            for b in r: r[b]+=all(outcome(d['record'][f],text(d,i)) in('right','rightly empty') for f,i in zip(SUMS,together(ch,v,b)[1]))
    print(m,r)
