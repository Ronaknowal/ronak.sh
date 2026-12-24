from methods import *; import pickle,json
out,settings,T=pickle.load(open('answers.pkl','rb')); D=sets(); ct=lambda s:cents(s) if s else None
for m in ('words-0','words-1','words-2'):
    for nm in ('one by one','bonus 0','bonus 8'):
        n=h=hr=r=0
        for g in('new combination','new piece'):
            for d,t in zip(D[g],T[m][g]):
                ch={f:chances(d,t,f,settings[m]['empty']) for f in SUMS}; v={i:cents(w['text']) for i,w in enumerate(d['words']) if is_kind(w['text'],'amount')}
                p=[alone(ch[f]) for f in SUMS] if nm=='one by one' else together(ch,v,0 if nm=='bonus 0' else 8)[1]
                a=[text(d,i) for i in p]; ok=all(outcome(d['record'][f],x) in('right','rightly empty') for f,x in zip(SUMS,a)); s,x,z=map(ct,a); holds=s is not None and z is not None and s+(x or 0)==z
                n+=1; r+=ok; h+=holds; hr+=ok and holds
        print(m,nm,'all three right',r,'of',n,'| sum holds',h,'of which right',hr)
