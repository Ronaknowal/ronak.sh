import json,sys,numpy as np
sys.dont_write_bytecode=True; P='C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/visual-slam/'; sys.path[:0]=[P,P+'room-lap']
import failures as f
ans=json.load(open(sys.argv[1])); room=f.Room(1);R,C=f.walk(1,room.size);n=np.random.default_rng([1,9]); show=lambda k:room.picture(R[k],C[k],n)
(z,_),(two,_)=show(0),show(2)
a,b=z.copy(),two.copy(); a[:240]=b[:240]=128
pairs={'0.2 m further on':(z,two,2),'upper 50% blank in both':(a,b,2)}
for name,(p,q,k) in pairs.items():
    (p1,d1),(p2,d2)=f.find_features([p,q]); i,j=f.match(d1,d2); e=np.array(ans[name]); t=R[k]@(C[0]-C[k])
    bad=np.flatnonzero(e>10); good=np.flatnonzero(e<1)[:10]
    for lab,o in(('bad',bad),('good',good)):
        out=[]
        for s in o:
            m=f.movement(p1[i],p2[j],int(s)); out.append((int(s),int(m[2].sum()),round(float(f.direction_error(m[1],t)),1)))
        print(name,len(i),lab,out)
