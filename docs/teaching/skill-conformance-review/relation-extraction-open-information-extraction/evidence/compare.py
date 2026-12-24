import json,sys
sys.path.insert(0,"public/learn-code/relation-extraction")
import label_by_list as L, score_facts as S
d=json.load(open(sys.argv[1],encoding="utf8")); bad=0
for facts,keep,res in d["list"]:
    F={(L.PAIRS[i][0],r) for i,r in facts}
    for r,given,wrong,stated,missed,lab,sh in res:
        y=L.label(r,F,keep); g,w,s,m=L.mistakes(r,y); q=L.shares(r,y)
        bad+= (g,w,s,m)!=(given,wrong,stated,missed) or y!=lab or {k.format("A","B"):v for k,v in q.items()}!=dict(sh)
print(len(d["list"]),"list states x 3 relations, different:",bad)
fact=lambda f:("n",tuple(f[0]),f[1],tuple(f[2])); R=[fact(f) for f in d["right"]]; bad=0
for g,a,b in d["score"]:
    for js,st in((a,False),(b,True)):
        p=S.score(R,[fact(f) for f in g],st); bad+= tuple(p["total"])!=(js["hits"],js["given"],js["stated"]) or abs(p["f1"]-js["f1"])>1e-12
print(len(d["score"]),"edit states, different:",bad)
