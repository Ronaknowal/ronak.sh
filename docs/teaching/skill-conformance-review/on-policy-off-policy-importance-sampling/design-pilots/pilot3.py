from pilot import *
P,R=world(F(1,2),4,1); pi=[[F(4,5),F(1,5)],[F(1,4),F(3,4)]]; b0=[[F(1,2),F(1,2)],[F(1),F(0)]]; beta=[[F(1,2),F(1,2)],[F(3,4),F(1,4)]]
t=trajs(P,R,b0,pi,3); Ew=sum(x[0]*x[1][-1] for x in t); a=sum(x[0]*x[1][-1]*sum(x[2]) for x in t); print('coverage gone: Ew',Ew,float(Ew),'IS limit',float(a),'WIS limit',float(a/Ew),'mean w_t',[float(sum(x[0]*x[1][k] for x in t)) for k in range(3)])
print('v_b0',float(qv(P,R,b0,3)[1][0][0]))
P2=dict(P);R2=dict(R);P2[1,1]={1:F(1)};R2[1,1]=-6
print('alt world v_pi',float(qv(P2,R2,pi,3)[1][0][0]),'v_b0',float(qv(P2,R2,b0,3)[1][0][0]))
tr=trajs(P,R,beta,pi,3)
ob=sum(p*sum((w[k-1] if k else 1)*r[k] for k in range(3)) for p,w,r,h in tr);print('off by one E',float(ob))
# exact asymptotic var WIS, WPD
v=F(641,100)
_,x=moments(tr,lambda w,r,h:w[-1]*(sum(r)-v)); vt=[sum(p*w[k]*r[k] for p,w,r,h in tr) for k in range(3)]
_,y=moments(tr,lambda w,r,h:sum(w[k]*(r[k]-vt[k]) for k in range(3))); print('asym sd WIS',float(x)**.5,'WPD',float(y)**.5,'reward means',[float(q) for q in vt])
# cancel example: one state, two steps, R=+1 then -1
be=[[F(1,2)]*2]*1; 
# exact WIS check n=2 by enumeration
ex=sum(a[0]*b[0]*(a[1][-1]*sum(a[2])+b[1][-1]*sum(b[2]))/(a[1][-1]+b[1][-1]) for a in tr for b in tr); print('WIS n2 enum',float(ex), 'quad',wis_exact(tr,[2])[2][0])
print('ESS pop',float(1/sum(x[0]*x[1][-1]**2 for x in tr)))
# practice
c,g=.9,.9
for b in(.7,.8): print('P3',b,c*g*g/b, (1-c)/b/(1-c*g*g/b)); print((1-c)/(1-c*g))
q=[(0,3,2,4),(1,1,F(2,3),F(4,9)),(0,2,F(2,3),F(4,3)),(1,0,F(2,3),F(4,9))]
IS_=sum(w2*(a+b) for a,b,w1,w2 in q);S=sum(x[3] for x in q);print('P1',IS_/4,IS_/S,sum(a*w1+b*w2 for a,b,w1,w2 in q)/4,S*S/sum(x[3]**2 for x in q))
print('miss prob .99^50',.99**50)
# four logged episodes for the hand trace
