"""Independent check of the first lab: NumPy version of every state against the page's model."""
import json,subprocess,numpy as np
js='''import {textsA,knownTexts,secondLanguage as s} from "./src/learn/data/multilingual-nlp-model.js";
const r=[];for(const repair of ["none","centre","turn"])for(const sample of ["all","sport"])for(let shift=0;shift<=4;shift+=.5)for(let turn=0;turn<=180;turn+=15)r.push([repair,sample,shift,turn,s(textsA,knownTexts,{shift,turn,repair,sample}).right]);
console.log(JSON.stringify({a:textsA,k:knownTexts,r}))'''
d=json.loads(subprocess.run(["node","--input-type=module","-e",js],capture_output=True,text=True).stdout)
A=np.array([[p["x"],p["y"]] for p in d["a"]]); sport=np.array([p["topic"]=="sport" for p in d["a"]]); bad=0; edge=0
for rep,sam,sh,t,right in d["r"]:
    c,s=np.cos(np.radians(t)),np.sin(np.radians(t)); B=A@np.array([[c,s],[-s,c]])+[sh,0]
    if rep!="none": B=B-(B if sam=="all" else B[sport]).mean(0)
    if rep=="turn":
        k=d["k"]; u,_,v=np.linalg.svd(B[k].T@A[k]); F=np.diag([1,np.sign(np.linalg.det(u@v))]); B=B@(u@F@v)
    mine=int((((B[:,0]>1e-9))==sport).sum()); bad+=mine!=right
print(len(d["r"]),"states, different:",bad); print("mean of A",A.mean(0).round(6))
