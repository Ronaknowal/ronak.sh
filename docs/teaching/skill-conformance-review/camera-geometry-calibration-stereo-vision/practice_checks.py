"""Recomputes the practice answers. Run: python -B -X utf8 practice_checks.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[4] / "public/learn-code/camera-geometry"))
import numpy as np, cv2
from camera_core import *
print("P1"); R=np.array([[0,1,0],[0,0,-1],[-1,0,0.]]);t=np.array([-1,1.5,4]);X=np.array([1,1.9,.9]);c=R@X+t
print(" det",np.linalg.det(R),"C_w",-R.T@t,"X_c",c,"pixel",600*c[:2]/c[2]+[319.5,239.5],"dist",np.linalg.norm(c), "check",np.linalg.norm(X+R.T@t))
print("P2"); s=540/900;cx,cy=s*(639.5-300+.5)-.5,s*(479.5-120+.5)-.5;f=1100*s;print(" c",cx,cy,"f",f,"ray",(434.5-cx)/f,(116.5-cy)/f," tall: fy",1100*540/600,"cy",540/600*(359.5+.5)-.5,"middle",(540-1)/2,(360-1)/2)
print("P3")
def report(n,seed):
    rng=np.random.default_rng(seed);U=[project(BOARD,R,t,lens=LENS)+rng.normal(0,.1,(54,2)) for R,t in random_views(rng,n,45,(.3,.6),.9)]
    for name,fl in (("no lens numbers",cv2.CALIB_FIX_K1|cv2.CALIB_FIX_K2|cv2.CALIB_FIX_K3|cv2.CALIB_ZERO_TANGENT_DIST),("k1,k2 free",cv2.CALIB_FIX_K3|cv2.CALIB_ZERO_TANGENT_DIST)):
        r=library_calibration(U,fl);e=[];w=[]
        for a,b,uv in zip(r[3],r[4],U):
            p=cv2.projectPoints(BOARD,a,b,r[1],r[2])[0][:,0];q=uv-r[1][:2,2];rr=np.linalg.norm(q,axis=1);e.append(((uv-p)*q).sum(1)/rr);w.append(rr)
        e=np.concatenate(e);w=np.concatenate(w)
        print(" ",n,name,"rms %.3f"%r[0],"f %.1f"%r[1][0,0],"mean outward (seen-model) by radius",[(lo,round(e[(w>=lo)&(w<lo+80)].mean(),2)) for lo in (0,80,160,240)])
for n in (12,48):report(n,1)
print("P4"); R=np.eye(3);t=np.array([0,0,-.5]);ray=np.array([100/800,-50/800,1.])
for Z in (1,2.5,10):print(" ",Z,project((ray*Z)[None],R,t)[0])
print("P5 b",100*.25/(1000*.05),"near",500/128,"turn px",1000*np.tan(np.radians(.05)),"m",100*1000*np.tan(np.radians(.05))/500)
print("P6",[90/d for d in (9,15,21)],[round(120/d,2) for d in (14,20,26)])
