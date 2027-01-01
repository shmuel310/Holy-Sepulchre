"""Decide which stereo samples can be used in the carved marble.
Axes are the local +north +up +east frame. The archived clouds contain
repeated measurements, including partial occlusions and visitors.
Use the five compressed clouds from studies/edicule. The camera masks
are the ones used to fit the lintel. Call from grid.py.
"""
from pathlib import Path
import cv2, numpy as np
cv2.setNumThreads(2)
folder=Path(__file__).resolve().parents[3]/'studies/edicule/inner'
ids=(23,25,14,17,21)
a=np.load(folder/'lintel.npz')
def view(id):
 i=list(a['keys']).index(f'angel{id}')
 return a['x'][i],a['R'][i],a['Q'][i]
def project(id,P):
 c,r,q=view(id)
 f,cx,cy,k=q
 p=(P-c)@r.T
 u=p[...,:2]/p[...,2,None]
 return u*(f*(1+k*(u*u).sum(-1)))[...,None]+[cx,cy]
# Traced clear areas in the oriented 1280-wide working images. Discard
# people, bags, candles and every surface beyond the carved arch.
bounds={
23:[(24,0),(1280,0),(1275,649),(1148,710),(1081,780),(1031,855),(1048,951),(1095,1031),(1028,1051),(948,970),(915,930),(870,912),(824,933),(786,975),(762,985),(720,983),(712,947),(644,948),(634,977),(589,982),(569,1008),(530,1014),(514,1037),(478,1039),(464,1062),(400,1068),(391,1211),(372,1227),(359,1707),(27,1707)],
25:[(375,0),(1278,0),(1271,509),(1190,532),(1098,586),(1045,662),(1020,726),(976,740),(969,708),(904,700),(893,685),(822,685),(802,708),(755,715),(736,737),(716,743),(705,769),(666,781),(631,794),(650,960),(372,955)],
14:[(103,0),(1280,0),(1280,505),(1205,497),(1130,515),(1083,584),(1071,681),(1084,717),(1066,749),(1080,774),(1102,784),(1105,806),(1127,834),(1129,870),(1152,888),(1149,958),(800,958),(741,930),(654,917),(589,919),(538,941),(502,958),(90,958)],
17:[(0,0),(1280,0),(1224,910),(1169,910),(1049,968),(932,1003),(921,1089),(861,1064),(778,1016),(685,991),(616,949),(596,925),(531,928),(482,966),(436,995),(369,1034),(341,1056),(275,1063),(208,1069),(185,1101),(0,1101)],
21:[(0,0),(1267,0),(1265,199),(1186,189),(1113,234),(1063,307),(1034,297),(952,198),(897,163),(813,157),(776,188),(736,238),(734,257),(718,278),(645,278),(593,313),(538,348),(454,395),(432,414),(444,550),(454,896),(404,941),(0,1065)]}
def clear(id):
 img=np.zeros((1712,1280),np.uint8)
 cv2.fillPoly(img,[np.int32(bounds[id])],255)
 return cv2.distanceTransform(img,cv2.DIST_L2,5)
def inside(id,P):
 U,V=project(id,P).astype('f').T
 F=clear(id)
 return np.where((U>=0)&(U<1280)&(V>=0)&(V<1712),F[np.clip(np.rint(V),0,1711).astype(int),np.clip(np.rint(U),0,1279).astype(int)],0)
# Orthographic coordinates at two millimetre intervals
ppm=500
W,H=681,831
u0=-.716
top=2.338
X,Y=np.meshgrid(np.arange(W)/ppm+u0,top-np.arange(H)/ppm)
def grid(z,c=1):
 return np.stack([X,Y,z],axis=-1)
def field(id):
 p=np.load(folder/f'lens{id}/cloud.npz')
 X,Y,Z=p['points'].T
 mask=inside(id,p['points'])>=3
 weights=p['score']*(.38+.62*p['probable'])*{23:1,25:1,14:.92,17:.55,21:.87}[id]
 keep=mask&(weights>.067)&(Z>-.034)&(Z<.3121)
 col=np.round((X-u0)*ppm).astype(int)
 row=np.round((top-Y)*ppm).astype(int)
 val=keep&(col>=0)&(row>=0)&(col<W)&(row<H)
 rc=(col+row*W)[val]
 def b(v):return np.bincount(rc,weights=v[val],minlength=W*H).reshape(H,W)
 def g(x):return cv2.GaussianBlur(x,(7,7),1.15)
 s=weights**2
 c=b(s);m=g(c)
 mean=g(b(s*Z))/(m+1e-9)
 sdev=np.sqrt(np.maximum(0,g(b(s*Z**2))/(m+1e-9)-mean**2))
 # Reliable, smoothly sloping faces remain usable even with depth relief.
 confidence=(np.minimum(m,.83)**.65)*np.minimum(1,.009/(sdev+.0003))
 print(id,len(X),int(mask.sum()),int(val.sum()),np.sum(confidence>.133),flush=True)
 return mean,confidence,val
def fuse():
 F=list(map(field,ids))
 means=np.stack([q[0] for q in F])
 weights=np.stack([q[1] for q in F])
 # Pick the strongest cluster by agreement between different reference images.
 score=[]
 for m in means:
  ak=weights*np.exp(-.5*((means-m)/.0088)**2)
  score.append(np.sqrt(np.maximum(0,ak.sum(0)**2-(ak*ak).sum(0))))
 best=np.argmax(score,axis=0)
 z=np.take_along_axis(means,best[None],axis=0)[0]
 for _ in range(2):
  support=weights/(1+((means-z)/.0067)**2)
  z=(means*support).sum(0)/np.maximum(1.e-10,support.sum(0))
 n=np.sum((abs(means-z)<.0115)&(weights>.035),axis=0)
 wt=np.sqrt(np.max(score,axis=0)**2+.12*support.sum(0)**2)
 good=(n>=2)&(wt>.123)
 strong=(n>=3)&(wt>.415)
 print('bin support',good.sum(),strong.sum(),'pixels across 5 views')
 return dict(z=z.astype('f'),n=n.astype('u1'),wt=wt.astype('f'),good=good,strong=strong)
