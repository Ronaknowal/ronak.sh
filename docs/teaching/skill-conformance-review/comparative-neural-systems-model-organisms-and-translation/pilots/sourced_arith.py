import math
def comp(M):
    c={'sensing':0.6,'nerve':5.3*M**0.30,'synaptic':0.7,'nmj':0.9,'em':4.3*M**0.21,'force':17.6*M**0.20}
    return c, sum(c.values()), 31.0*M**0.21
for M in [0.005,0.025,0.3,7,70,5000]:
    c,s,t=comp(M); print(M, {k:round(v,2) for k,v in c.items()}, 'sum',round(s,2),'total-fit',round(t,2), 'nerve share',round(c['nerve']/s,3))
r=math.log10(35); p=math.log10(11); print('rodent exp',r,'primate exp',p)
print('rodent rule neurons at 1.5 kg through (86e9,35kg):', 86e9*(1.5/35)**(1/r)/1e9)
