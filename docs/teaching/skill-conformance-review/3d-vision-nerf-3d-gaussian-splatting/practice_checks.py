"""Numbers of the practice section, computed apart from the page."""
import numpy as np
def ray(L,s,g,bg):
    o=1-np.exp(-np.array(s)*L); T=np.cumprod(np.r_[1,1-o]); w=T[:-1]*o; return o.round(4),T.round(4),w.round(4),round(float((w*g).sum()+T[-1]*bg),4)
L=np.array([.5,1,.5]); g=np.array([.1,.6,.9])
print("1",ray(L,[1,.5,4],g,0)); 
for i in range(3):
    s=np.array([1,.5,4.]); s[i]*=2; print("  double",i+1,ray(L,s,g,0)[3])
print("  one density with the same leftover",(L*np.array([1,.5,4])).sum()/2)
print("2 mean",.4*2+.6*10,.52*2+.48*10,.48*2+.52*10)
f,c=100,49.5; X,Z=-1,5; J=np.array([f/Z,-f*X/Z**2]); print("3 u",f*X/Z+c,"J",J)
def w(t,a=(.4,.05)):
    u=np.array([np.cos(t),np.sin(t)]); v=np.array([-u[1],u[0]]); return np.hypot(J@u*a[0],J@v*a[1])
ts=np.linspace(0,np.pi,18001); W=[w(t) for t in ts]; k=int(np.argmin(W)); print("  across",round(w(0),3),"narrowest",round(W[k],3),"at",round(np.rad2deg(ts[k]),2),"direction to camera",round(np.rad2deg(np.arctan2(5,-1)),2))
