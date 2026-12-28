import numpy as np
from pathlib import Path
import json,subprocess,collections
G=json.load(open("bake/scene.json"))['groups']
files=json.load(open("src/vault.json"))['matches']
lines=[]
for name,camera in files.items():
 c=np.array(camera["centre"])
 f,cx,cy,k=camera["params"]
 for j,y in enumerate(np.linspace(0,cy*2,27)):
  for i,x in enumerate(np.linspace(0,cx*2,19)):
   v=np.array([(x-cx)/f,(y-cy)/f,1])
   u=v[:2].copy()
   for h in range(8):v[:2]=u/(1+k*np.linalg.norm(v[:2])**2)
   p=c+v@camera['R']
   lines.append(" ".join(map(str,[name,*c,*p,.147])))
out=subprocess.run(['./bake/sight'],input='\n'.join(lines),text=True,capture_output=True)
for name in files:
 points=[s.split() for s in out.stdout.splitlines() if s.startswith(name)]
 depths=sorted(float(d[1]) for d in points)
 batches=collections.Counter()
 def what(hit):
  for g in G:
   if g['i']<=3*int(hit)<g['i']+g['ic']:return g["area"]+'/'+g["m"]
  return 'sky'
 for d in points:batches[what(d[2])]+=1
 print(name,"rays",len(points),"range in m",depths[0],depths[-1],"within .4m",sum(d<.4 for d in depths))
 print(batches.most_common(7))
 if not sum(batches[s] for s in batches if s.startswith("rotunda/"))>130:raise ValueError(name+' cannot see dome')
out.check_returncode()
