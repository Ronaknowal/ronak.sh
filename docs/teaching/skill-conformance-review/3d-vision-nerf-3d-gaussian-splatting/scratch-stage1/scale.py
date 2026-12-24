from splat import *
P=torch.load("sp_16_30_1.pt"); q=P.clone(); k=2.5; q[:,:2]*=k; q[:,2:4]+=float(np.log(k))
big=[(C*k,r,w) for C,r,w in HELD]
with torch.no_grad(): a=draw(P,HELD)[0]; b=draw(q,big)[0]; print("largest pixel change when room, splats and cameras are all 2.5 times larger",float((a-b).abs().max()))
# time per picture and count of evaluations
