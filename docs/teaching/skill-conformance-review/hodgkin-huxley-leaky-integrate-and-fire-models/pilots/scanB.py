import numpy as np
from hhlib import Benchmark, rest, simulate_hh
M=Benchmark(); ER=rest(M); g0=0.01/(rest(M,I=0.01)-ER)
print("rest",ER,"g0",g0,"tau",1/g0)
I=np.array([0.1,0.2,0.3,0.4,0.5,0.7,1,1.5,2,3,5,8])
o=simulate_hh(M,lambda t,r:I,1200.,dt=0.01,shape=I.shape,count_from=200.,record=None)
print(dict(zip(I.tolist(),o["count"].tolist())))
