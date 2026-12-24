"""How wide will the test intervals be? Practice-text differences, drawn again at the size of the test part (46 texts, 18 families)."""
import sys, random, statistics as st
sys.path.insert(0, sys.argv[1])
from choose_entry import *
dev=alone("dev"); c={a:tune(texts,entries,a,dev)[0] for a in ("overlap","cross")}
g={};n={};fam={}
for case in dev:
    d,(x,),_=case; g[d.id]=g.get(d.id,0)+(c["cross"](*case)==x.entry)-(c["overlap"](*case)==x.entry); n[d.id]=n.get(d.id,0)+1; fam.setdefault(d.family,set()).add(d.id)
r=random.Random(7)
def width(units,size):
    v=sorted(100*sum(sum(g[d] for d in u) for u in p)/sum(sum(n[d] for d in u) for u in p) for p in (r.choices(units,k=size) for _ in range(10000)))
    return (v[9749]-v[250])/2
print("cross-encoder minus shared words, practice texts:",sum(g.values()),"names of",sum(n.values()))
print("expected half-width at test size: texts %.1f points, families %.1f points"%(width([[d] for d in g],46),width([sorted(f) for f in fam.values()],18)))
