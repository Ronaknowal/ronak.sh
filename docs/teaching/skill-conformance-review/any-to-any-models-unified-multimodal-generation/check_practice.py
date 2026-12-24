import itertools
k=range(5); d=[(a,b) for a in k for b in k if a!=b]; t={p for p in d if 0 in p}; print(len(d),len(t),len(t|{(1,3),(3,1)}))
c,s,p=24,250,400; T=c+s+p; print([round(100*x/T,1) for x in(c,s,p)], 162.5/24, 162.5/812.5)
# 4: best strategy
print(1/3, (1/3+.8)/2)
# alternative reading: strategies per text by brute force
best=lambda P:max(P); print((best([1/3]*3)+best([.8,.1,.1]))/2)
print(.9*.9,.6*.6,52-36, 81+0+18+1, 52+14+32+2, .994**500)
# L possible? right only one = 60-52=8 each => disagree>=16 ; ok 16<=32
print(max(40-1-1,0))
print(20/300, 15/1039, 200/480, 150/1174, 15/63, 150/1174, .5*3/3)
import math; e=[math.exp(x) for x in(2,1,0)]; print([x/sum(e) for x in e],.999**48,.999**256,.999**1024)
print((375+331/2)/1048,(435+362/2)/1048, 375+331+342, 435+362+251, 53.7-51.7,53.7-51.9,51.9-48.9)
