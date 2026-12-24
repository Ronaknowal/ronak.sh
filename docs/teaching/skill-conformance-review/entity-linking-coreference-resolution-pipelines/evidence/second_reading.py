import sys, random
sys.path.insert(0, sys.argv[1])
from archive import *
A="""0:1 bex1; 1:1 ell2,2 mos1,4 ell2; 2:1 ark2; 3:1,4 ket4; 4:1 caw2,4 sal2; 5:1 lar1,4 tho3; 6:1,4 hol3; 7:1 net1,4 roo2; 8:1,4 cor2; 9:2 mos3; 10:1 osg3; 11:2 sal2,3 fen1; 12:1 sta2; 13:1,4 bex2; 14:1 net2,4 bex2; 15:1 sal1,3 tas2; 16:1 ive1; 17:1 dun1,5 roo3; 18:1 sal4; 19:1 win1,3 mos3; 20:3 ark1; 21:1,5 bex4; 22:1,3 tho4; 23:1,4 osg2; 24:2 cor1; 25:1 lar2,4 sta1; 26:1,4 ive3; 27:1 caw4; 28:1 gri2,3 gri3; 29:2 ket2; 30:1 tas1,3 fen1; 31:1 bri1,4 bri3; 32:1 bri4; 33:1 far1,3 sta1; 34:2 tas2; 35:1 fen3; 36:1 ket1; 37:1,3 cor3; 38:1 gri4; 39:1 tas4,4 fen3; 40:1 far4,3 ive2; 41:2 bri2; 42:1 fen2; 43:1 ark3,4 roo2; 44:1,4 roo3; 45:1 caw1,3 sal3; 46:1,4 mos4; 47:1 hol1,3 lar4; 48:1,5 hol2; 49:2 ell1; 50:1 win2,3 ive1; 51:1 mar1,3 osg4; 52:1,3 mar3; 53:1 gri1; 54:1 tho1; 55:1,5 ell3; 56:1 dun2; 57:1,3 dun4; 58:1,2 lar3; 59:1 sta4; 60:2 pel1; 61:1,5 far2; 62:1 pel2,3 pel3; 63:1 roo1"""
e=read_entries(); ds=list(read_documents(e)); random.Random(11).shuffle(ds)
bad=0
for part in A.split(';'):
    i,rest=part.strip().split(':'); d=ds[int(i)]; mine={}; pend=[]
    for tok in rest.split(','):
        bits=tok.split(); pend.append(int(bits[0]))
        if len(bits)>1:
            for p in pend: mine[p]=bits[1]
            pend=[]
    for base in (0,1):
        w=[(k,n.text,n.kind,n.entry,mine.get(k)) for k,n in enumerate(d.names,base) if n.entry!=mine.get(k)]
        if base==0: w0=w
    miss=min((w0,w),key=len)
    if miss: bad+=len(miss); print(i,d.id,miss)
print('raw differences',bad)
