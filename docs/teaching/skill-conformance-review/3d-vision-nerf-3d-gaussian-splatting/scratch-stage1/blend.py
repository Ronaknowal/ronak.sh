import numpy as np
# two splats and a pixel: A nearer, B further; peak opacities, widths
f,c=64,31.5
def g(u,m,w): return np.exp(-.5*((u-m)/w)**2)
A=dict(m=31.5,w=4.,o=.6,g=.9); B=dict(m=37.5,w=8.,o=.8,g=.2)
for u in (31.5,35.5,37.5,45.5):
    a=A["o"]*g(u,A["m"],A["w"]); b=B["o"]*g(u,B["m"],B["w"]); bg=.92
    print(u,"a",round(a,4),"b",round(b,4),"A first",round(a*A["g"]+(1-a)*b*B["g"]+(1-a)*(1-b)*bg,4),"B first",round(b*B["g"]+(1-b)*a*A["g"]+(1-a)*(1-b)*bg,4))
# importance sampling by hand: 4 coarse weights -> where 8 new samples go
w=np.array([.1813,0,.5175,.3004]); p=w/w.sum(); edges=np.array([1,2,2.5,3,4.]); cdf=np.r_[0,np.cumsum(p)]; print("share",p.round(4),"cdf",cdf.round(4),"8 samples",np.interp((np.arange(8)+.5)/8,cdf,edges).round(3))
