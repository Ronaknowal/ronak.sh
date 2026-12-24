# R3: the same method on true words and on read words of the same page
import gate; import pickle,json; from methods import *; from ocr import cover
out,settings,T=pickle.load(open('answers.pkl','rb')); D=sets(); O=json.load(open('ocr-words.json')); R=json.load(open('results.json')); arm=R['arm']
names=[n for n in T if n.startswith(arm+'-')]; r=settings['rule']; res={}; items=[(k.split('|')[0],int(k.split('|')[1]),w) for k,w in sorted(O.items())]
def value_state(d,f,ws):
    t=[w['box'] for w in d['words'] if w['tag']==f][0]; c=sorted(((cover(t,w['box']),i) for i,w in enumerate(ws)),reverse=True)
    if not c or c[0][0]<=.5: return 'split or merged' if sum(x for x,_ in c)>.5 else 'not found'
    b=ws[c[0][1]]['box']
    if b[2]-b[0]>1.3*(t[2]-t[0])+4: return 'split or merged'
    return 'text right' if norm(ws[c[0][1]]['text'])==norm(d['record'][f]) else 'text differs'
docs=[{**D[g][k],'words':w[:tagger.LONGEST]} for g,k,w in items]; ans={'rule':[rule_all(d,r['down'],r['limit'],r['own']) for d in docs]}
for n in names:
    m,V=load(n); ans[n]=[model_all(d,t,settings[n]['empty']) for d,t in zip(docs,model_tables(m,docs,V))]
for m in ans:
    c={}; n=0; ft=np.zeros(3); fr=np.zeros(3)
    for (g,k,w),d,a in zip(items,docs,ans[m]):
        row=out[g][k]
        for f in FIELDS:
            t=d['record'][f]; A=outcome(t,row['answer'][m][f]) in('right','rightly empty'); B=outcome(t,text(d,a[f])) in('right','rightly empty'); n+=1
            name='right on both' if A and B else 'caused by reading' if A else 'only right on read words' if B else 'choosing'
            if name=='caused by reading': name+=': '+(value_state(D[g][k],f,w) if t else 'field is empty')
            c[name]=c.get(name,0)+1
        ft+=count(D[g][k],row['index'][m]); fr+=count(d,a)
    res[m]={'fields':n,'counts':c,'f1 true words':float(f1c(ft)),'f1 read words':float(f1c(fr))}; print(m,res[m])
st={}
for g,k,w in items:
    for f in FIELDS:
        if D[g][k]['record'][f]: s=value_state(D[g][k],f,w); st[s]=st.get(s,0)+1
res['values']=st; print(st); json.dump(res,open('readmiss.json','w'))
