"""Hold-out frame, 5 November 2018, Vysotsky, CC BY-SA 4.0.
No image in this script took part in COLMAP or point sampling.
Coordinates picked by hand on the 1280 x 853 Wikimedia derivative.
Fit only a six-DOF camera, focal length with an EXIF prior and radial term.
Use the second group to check projected agreement in the same frame.
"""
from pathlib import Path
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
import numpy as np,json,csv
origin=[20,0,24.165]
file='https://commons.wikimedia.org/wiki/File:Holy_Sepulchre_%28Jerusalem%29_%2B_Ladder_2018.jpg'
A=2.51;H=14.88;Y=4.985;lint=4.352
# x,y,z relative to local datum. Model picks in model/portals.mjs
# followed by the hand-read image location in the 2018 photographic check.
align=[
 ['open lintel W',-A-1.472,lint,-1.052,494,623],
 ['blocked lintel E',A+1.47,lint,-1.246,786,623],
 ['ledge step W',-4.655,10.166,.493,471,405],
 ['ledge step E',4.646,10.166,.493,813,401],
 ['upper sill W',-A,12.365,-1.205,557,342],
 ['upper sill E',A,12.365,-1.18,726,339],
 ['west top corner',-7.712,19.479,.509,385,101],
 ['east top corner',7.478,19.479,.509,901,96],
 ['central pedestal',0,.013,-.035,637,796],
 ['upper central capital',0,H,-.07,639,245]
]
crown=lambda r,d:.0+np.sqrt((r+d)**2-d*d)
extra=[
 ['open lintel E',-A+1.472,lint,-1.052,599,623],
 ['blocked lintel W',A-1.472,lint,-1.246,680,624],
 ['central capital',0,lint-.014,-.046,636,622],
 ['top of first capital at E',2*A,lint-.009,-.043,829,622],
 ['central plinth top',0,.778,-.132,637,764],
 ['central shaft neck',0,lint-.014-.628,-.137,636,648],
 ['west tympanum crown',-A,Y+crown(1.428,.487),-.909,546,531],
 ['east tympanum crown',A,Y+crown(1.545,.487),-.932,729,523],
 ['lower west outer edge',-A,Y+crown(3.104,.487),.091,543,468],
 ['lower east outer edge',A,Y+crown(3.104,.487),.091,734,466],
 ['upper west outer edge',-A,H+crown(3.148,.472),.107,554,141],
 ['upper east outer edge',A,H+crown(3.148,.472),.107,720,135],
 ['upper left glass apex',-A,H+crown(.75,.472),-1.205,560,237],
 ['upper right glass apex',A,H+crown(.75,.472),-1.18,725,232],
 ['lower rail, left light',-A,13.43,-1.198,558,308],
 ['lower rail, right light',A,13.43,-1.173,726,304],
 ['bottom of ladder W',2.466-.224,10.169,.025,718,402],
 ['bottom of ladder E',2.466+.224,10.169,.025,735,402],
 ['east outer column, neck',4.984,H-.758,-.134,813,270],
 ['west outer column, neck',-4.984,H-.758,-.134,470,278]]
def project(P,opt):
 x,y,z,ax,ay,az,f,k=opt
 R=Rotation.from_rotvec([ax,ay,az]).as_matrix()@np.diag([1,-1,-1])
 S=(P-[x,y,z])@R.T
 uv=S[:,:2]/S[:,2:]
 return uv*(f*(1+k*(uv**2).sum(axis=1,keepdims=True)))+[640,426.5]
def err(opt,ctrl):
 a=np.array([s[1:] for s in ctrl])
 return project(a[:,:3],opt)-a[:,3:]
def task(opt):
 f,k=opt[-2:]
 return np.r_[err(opt,align).ravel(),(f-995.6)/49,k/.055]
x0=[0,1.72,26.5,-.27,.0,0,995.6,0]
fit=least_squares(task,x0,bounds=([-5,0.5,14,-.9,-.42,-.35,750,-.27],[5,4.5,33,0,.42,.35,1300,.27]),x_scale='jac',loss='soft_l1',f_scale=3)
opt=fit.x
R=Rotation.from_rotvec(opt[3:6]).as_matrix()@np.diag([1,-1,-1])
def summary(S):
 e=err(opt,S)
 d=np.linalg.norm(e,axis=1)
 return dict(n=len(d),rms=(d@d/len(d))**.5,median=np.median(d),p95=np.percentile(d,95),maximum=d.max())
if __name__=='__main__':
 print('parameters',opt)
 dst=Path('portico/check')
 dst.mkdir(exist_ok=True)
 meta={'href':file,'author':'Vysotsky','date':'5 November 2018','license':'https://creativecommons.org/licenses/by-sa/4.0/','width':1280,'height':853,'centre':opt[:3].round(9).tolist(),'R':R.round(11).tolist(),'params':[opt[6],640,426.5,opt[7]],'alignment':summary(align),'check':summary(extra)}
 with open(dst/'projection.tsv','w') as f:
  w=csv.writer(f,delimiter='\t')
  w.writerow(['set','feature','X (m)','Y (m)','Z (m)','observed u','observed v','du (px)','dv (px)','length (px)'])
  for typ,S in [('alignment',align),('check',extra)]:
   for s,e in zip(S,err(opt,S)):
    print(s[0],e.round(1))
    w.writerow([typ,*s,*e.round(4),round(float(np.linalg.norm(e)),5)])
   print(typ,summary(S))
 (dst/'front91.json').write_text(json.dumps(meta,indent=1))
