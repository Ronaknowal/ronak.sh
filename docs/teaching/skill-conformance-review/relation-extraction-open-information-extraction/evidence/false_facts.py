import sys,json,collections; sys.path.insert(0,'public/learn-code/relation-extraction')
import worlds as W
from notes import load_notes
notes=[n for n in load_notes() if n["id"][0]=="N"]; rows=[(n["id"],s) for n in notes for s in n["sentences"]]
d=json.load(open(sys.argv[1]))
right={(i,tuple(a),r,tuple(b)) for i,(_,s) in enumerate(rows) for a,r,b in s["facts"]}
ask=[(i,a,b) for i,(_,s) in enumerate(rows) for a in s["spans"] for b in s["spans"] if a!=b and (a[2],b[2]) in W.TYPE_PAIRS]
two=sum(1 for i,(_,s) in enumerate(rows) if len(s["spans"])==2)
print("legal pairs",len(ask),"relations stated",len(right),"sentences with exactly two names",two,"facts per relation",collections.Counter(f[2] for f in right))
pr=lambda f:f"{rows[f[0]][0]} {f[2]} ({' '.join(rows[f[0]][1]['words'][slice(*f[1][:2])])}, {' '.join(rows[f[0]][1]['words'][slice(*f[3][:2])])})"
cnt=collections.Counter()
for run in d["runs"]:
    g={(i,tuple(a),r,tuple(b)) for i,a,r,b in run["facts"]["right spans and types"]}
    print(run["run"],"cut",run["cut"],"given",len(g),"right",len(g&right),"false by relation",collections.Counter(f[2] for f in g-right))
    # false on a pair with another stated relation; false on pairs in sentences of 2 names
    st={(f[0],f[1],f[3]) for f in right}
    print("  false on a pair that states something else",sum((f[0],f[1],f[3]) in st for f in g-right),"in two-name sentences",sum(len(rows[f[0]][1]["spans"])==2 for f in g-right))
    cnt.update(g-right)
    print("  missed", [pr(f) for f in right-g])
for f,c in sorted(cnt.items(),key=lambda x:-x[1]): print(c,pr(f))
naive=[(i,a,r,b) for i,a,b in ask for r in {("person","city"):["born_in","lives_in"],("company","company"):["acquired"],("company","city"):["based_in"]}.get((a[2],b[2]),[])]
ok=sum((i,tuple(a),r,tuple(b)) in right for i,a,r,b in naive); print("types only",len(naive),ok,2*ok/(len(naive)+len(right)))
for i,(n,s) in enumerate(rows): print(n,' '.join(s["words"]))
tr=[w for w in W.load_wordings() if w["part"]=="train"]; print("training wordings with a third name", sum(any(x in w["text"] for x in("{P}","{C}","{L}")) for w in tr), len(tr))
from check_test import load_test
t=load_test(); print("test with a third name", sum(any(x in w["text"] for x in("{P}","{C}","{L}")) for w in t))
