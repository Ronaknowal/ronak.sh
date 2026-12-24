import numpy as np
np.set_printoptions(precision=4,suppress=True)
# ray: mist, gap, red post, blue wall ; pieces: length m, density per m, grey level
L=np.array([1.,.5,.5,1.]); s=np.array([.2,0,2.,6.]); g=np.array([.9,.5,.8,.2]); start=np.array([1,2,2.5,3.]); mid=start+L/2
def ray(L,s,g,mid):
    o=1-np.exp(-s*L); T=np.r_[1,np.cumprod(1-o)]; w=T[:-1]*o; return o,T,w,(w*g).sum(),w.sum(),(w*mid).sum()/w.sum()
o,T,w,C,A,D=ray(L,s,g,mid); print("o",o,"T",T,"w",w,"pixel",C,"sum",A,"mean dist",D)
def fine(k):
    i=np.repeat(np.arange(4),k); l=L[i]/k; m=start[i]+(np.tile(np.arange(k),4)+.5)*l; return ray(l,s[i],g[i],m)[3:]
for k in (1,2,10,1000): print("split",k,fine(k))
print("scale x10: L*10,s/10",ray(L*10,s/10,g,mid*10)[3:])
# smooth bump: density 8 exp(-((r-2.6)/.08)^2), colour .8, then nothing; sampled at centres of n equal steps over 1..4
for n in (4,8,16,32,64,128,1024):
    h=3/n; r=1+(np.arange(n)+.5)*h; sg=8*np.exp(-((r-2.6)/.08)**2); print(n,"stopped share",round(1-np.exp(-(sg*h).sum()),4), "exact",round(1-np.exp(-8*.08*np.sqrt(np.pi)),4))
# adding opacities is wrong: two pieces each 0.5
# splat, floor plan -> 1D picture
f,c=64.,31.5
def splat(mu,s1,s2,th):   # mu=(X,Z), th from X toward Z
    R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]]); S=R@np.diag([s1**2,s2**2])@R.T
    X,Z=mu; J=np.array([f/Z,-f*X/Z**2]); return f*X/Z+c, S,J,np.sqrt(J@S@J)
def true_width(mu,s1,s2,th,n=400000):
    r=np.random.default_rng(0); _,S,_,_=splat(mu,s1,s2,th); p=r.multivariate_normal(mu,S,n); u=f*p[:,0]/p[:,1]+c; return u.mean(),u.std(),np.percentile(u,[16,84])
for a in [((.5,4),.5,.1,0),((.5,4),.5,.1,np.pi/2),((.5,4),.5,.1,np.arctan2(3,4)),((1.,2.),.3,.3,0),((1.,1.),.3,.3,0)]:
    u,S,J,w=splat(*a); print(a,"u",u,"S",S.ravel(),"J",J,"width",w,"projected points",true_width(*a))
