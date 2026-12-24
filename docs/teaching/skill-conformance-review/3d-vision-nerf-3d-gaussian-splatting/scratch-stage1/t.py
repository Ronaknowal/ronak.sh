from flat import *
import sys
n=int(sys.argv[1]); t0=time.time(); tr=ring(n); m=fit(tr); print(n,round(time.time()-t0,1),"s",[round(x,3) for x in score(m,tr)[:2]+score(m,HELD)[:2]])
