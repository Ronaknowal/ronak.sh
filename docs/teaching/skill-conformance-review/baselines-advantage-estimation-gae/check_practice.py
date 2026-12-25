"""Practice answers, the code printed in practice 5, and explained variance. Run from any folder."""
import os,sys,re; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../public/learn-code/gae')); sys.path.insert(0,'.')
import numpy as np
from gae import gae
from rope_trail import *
p=np.array([.5,.3,.2]);r=np.array([4.,10,1]);Sc=np.eye(3)-p;w=(Sc**2).sum(1)
f=lambda b:(p[:,None]*((r-b)[:,None]*Sc)).sum(0); vr=lambda b:(p*((r-b)**2*w)).sum()-(f(b)**2).sum()
bs=(p*w*r).sum()/(p*w).sum(); print(f(0),p@r,w,p*w,bs,[round(vr(b),3) for b in (0,p@r,bs,10)])
print(gae([3,-1,2,4],[2,4,1,2],[4,6,2,4],np.zeros(4,bool),np.array([0,1,0,0],bool),.5,.5))
print((3/8)**.5,(3/8)**.5/.9,.99**128)
src=open('../../../src/learn/data/topics/gae.jsx',encoding='utf8').read()
exec(re.search(r'join_pieces.py">\{`(.*?)`\}',src,re.S)[1])
# explained variance, pooled mornings 1..4 and hut
v,q=exact_values()
import itertools
rows=[]
bl={m:.25*float(v[m,1])+.75*float(v[m,0]) for m in range(1,5)}
for c,rope,rw in all_walks():
    for t in range(5):
        rows.append((float(c),sum(rw[t:]),13.25 if t==0 else bl[t],13.25 if t==0 else float(v[t,rope])))
a=np.array(rows);W=a[:,0]/a[:,0].sum();var=lambda x:(W*(x-(W*x).sum())**2).sum()
print('EV blind',1-var(a[:,1]-a[:,2])/var(a[:,1]),'exact',1-var(a[:,1]-a[:,3])/var(a[:,1]))
print('EV midpoint critic is printed by lambda_error.py')
# practice 4: the three tests, right code
one=np.array([True]);no=np.array([False])
print('cut, last observation worth 1:',gae([0.],[1.],[1.],no,one,1,1)[0])
# practice 6(c)
x=np.array([6,4,1,-1.]);print(x-x.mean())
# practice 6(b): average weight of the last guess over a piece of 128 steps
w=.99**np.arange(1,129);print('last guess: first step %.2f, last step %.2f, average %.2f'%(w[-1],w[0],w.mean()))
# practice 3, last part: gamma 1, lambda 0.5; the critic is blind to the deposit, then exact
def credit(seen):
    paid = gae([-3., 0, 8], [0., seen, seen], [seen, seen, 0.], no3, end3, 1, .5)[0]
    return paid[0] - gae([0., 0, 0], [0.]*3, [0.]*3, no3, end3, 1, .5)[0][0], paid
no3 = [False]*3; end3 = [False]*3
print('deposit, blind and exact critic:', credit(0.), credit(8.))
