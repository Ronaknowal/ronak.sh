import sys,numpy as np;sys.path.insert(0,'C:/Personal Projects and files/Portfolio/Portfolio/public/learn-code/mc-td')
from predict import *; from batch_answers import batch_td
s=[(0,-4,1,False),(1,5,0,False),(0,0,1,False),(1,3,0,False),(0,-5,1,False),(1,14,None,True)]
print(returns(s,.5),monte_carlo([s],2,.5,'first'),monte_carlo([s],2,.5),td0(s[:4],np.zeros(2),.5,.5))
mk=lambda st,*r:[(st+i,x,None if st+i==2 else st+i+1,st+i==2) for i,x in enumerate(r)]
P=[mk(0,2,1,3),mk(0,4,3,1),mk(1,5,2),mk(1,3,6)]
for Q in(P,P+[mk(2,8)]):print(monte_carlo(Q,3),batch_td(Q,3))
import itertools
for f in(lambda x,y,z:x+6,lambda x,y,z:x+y+3,lambda x,y,z:x+y+z):
    a=np.array([f(*c) for c in itertools.product((2,6),(0,2),(0,10))]);print(a.mean()-10,a.var())
print((900*4+8100*8)/9000,.98**900)
def till(log,fix=False):
    G,found=0,{"Queue":[],"Pay":[]}
    for st,r,e in reversed(log):
        if fix and e:G=0
        G=r+G;found[st].append(G)
    return {k:sum(v)/len(v) for k,v in found.items()}
a=[("Queue",-1,False),("Pay",5,True)];b=[("Queue",-1,False)]+a
print(till(a+b),till(b+a),till(a+b,True))
import re
t=open('C:/Personal Projects and files/Portfolio/Portfolio/src/learn/data/topics/mc-td.jsx',encoding='utf-8').read()
c=re.search(r'filename="trust_per_state.py">\{`(.*?)`\}',t,re.S).group(1);exec(c)
c=re.search(r'filename="visits.py">\{`(.*?)`\}',t,re.S).group(1);exec(c)
# true online with other V' at first step
for sh in ([(0,1,2,False),(2,1,3,False),(3,2,2,False),(2,1,None,True)],):
    pass
