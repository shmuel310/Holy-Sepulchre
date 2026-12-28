"""Floor profile checks along walking paths, including both mezzanines."""
import numpy as np,json,sys
pos=np.fromfile('bake/route.p','<f').reshape(-1,3)
x,y,z=pos.T
G=json.load(open('bake/scene.json'))['groups']
raw=np.fromfile('bake/floors.raw','<u4').reshape(2,len(y))
r=raw[1].view('<f')
indices=raw[0].astype('i')
g=np.searchsorted([k['i']//3 for k in G],indices,side='right')-1
a=1.67-r
if '--roof' in sys.argv:
 q=(x>54)&(y>3.5)
 x=x-68.294;z=z-5.61
 print('Terrace grid, number of samples',q.sum())
 print('distance to paving [cm], percentiles', np.round(np.percentile(a[q]*100,[0,1,5,50,95,99,100]),2))
 t=q&(~np.isin(g,[i for i,k in enumerate(G) if k['m'] in ['wornFlags','terrace']]) | (np.abs(a)>.036))
else:
 t=((x<=54)|(y<=3.5))& (np.abs(a)>.025)
print('Samples to inspect',t.sum())
n=np.bincount(g[t])
for i in np.argsort(-n)[:42]:
 if not n[i]:break
 m=(g==i)&t; H=a[m]
 print('%-22s'% (G[i]['area']+'/'+G[i]['m']),str(n[i]).rjust(5),'cm %6.1f..%6.1f'%(np.min(H)*100,np.max(H)*100),'XZ %.2f..%.2f   %.2f..%.2f '%(x[m].min(),x[m].max(),z[m].min(),z[m].max()))
