"""Compare reconstructed depth with the entrance mesh along image rays."""
import pathlib,json,numpy as np,subprocess,sys,csv
from pathlib import Path
east='--east' in sys.argv
study=json.loads(Path('src/eastface.json' if east else 'src/portico.json').read_text())
ref=study['ref']
eye=ref['centre']
base=study['frameOriginInChurch']
source=Path('../research/study/release/edicule.ply' if east else sys.argv[1] if len(sys.argv)>1 else '../research/portico/release/south-entrance.ply')
namebase='bake/edicule' if east else 'bake/deviation'
dst=namebase+'.bin'
if __name__=='__main__':subprocess.check_call(['./bake/compare',source,dst,*map(str,base+eye),*(['east'] if east else [])])
with source.open('rb') as f:
 while f.readline()!=b'end_header\n':pass
 src=np.fromfile(f,'3f,3u1,f')['f0']
model=np.fromfile(dst,'f,i')
R=np.array(ref['R'])
f,cx,cy,k=ref['params']
X,Y,Z=(src-eye).dot(R.T).T
D=f*(1+k*(X*X+Y*Y)/(Z*Z))/Z
u=(X*D+cx)*1280/ref['width'];v=(Y*D+cy)*(1706.666667 if east else 1584)/ref['height']
x,y,z=src.T
dep=model['f0']
signed=dep-z
distance=abs(signed)
def stats(i,name,report=__name__=='__main__'):
 n=int(i.sum())
 if n<12:return
 p=[n,int((dep[i]<-3).sum()),*[round(v,4) for v in [np.median(signed[i]),*np.percentile(distance[i],[50,90,95])]],round(float((distance[i]<.1).mean()),4)]
 if report:print('%-20s'%name,*['%7s'%v for v in p])
 return [name,*p]
rows=[['area','samples','no hit','median signed z (m)','median abs z (m)','p90 abs z (m)','p95 abs z (m)','fraction within 0.10 m']]
rows.append(stats(x==x,'all'))
for a in study['areas']:
 name,n,q1,q2,q3,l,t,r,b=a
 rows.append(stats((u>=l)&(u<=r)&(v>=t)&(v<=b),name))
for j,(name,b,t) in enumerate([] if east else [('lower jambs',.21,4.36),('lintels & imposts',4.36,4.99),('lower archivolts',4.99,8.64),('ledge & masonry',8.64,10.18),('sills & ladder',10.18,12.34),('upper windows',12.34,14.88),('upper archivolts',14.88,18.38),('cornice',18.38,19.44)]):
 rows.append(stats((y>=b)&(y<t),name))
if __name__=='__main__':
 with open(namebase+'.tsv','w') as f:csv.writer(f,delimiter='\t').writerows(rows)
if __name__=='__main__':
 if east:sys.exit()
 # Coarse matrix of signed residuals. - indicates recessed, + proud.
 for j in range(38,-1,-1):
  out=''
  a=(y>j/2)&(y<=(j+1)/2)
  xs=x[a];ds=signed[a]
  for i in range(-29,29):
   d=ds[(xs>=i/4)&(xs<(i+1)/4)]
   if len(d)<36:out+=' '
   else:
    t=np.median(d)
    out+= 'X' if abs(t)>.27 else '>' if t>.12 else '<' if t<-.12 else '+' if t>.055 else '-' if t<-.055 else '.'
  print('%5.2f '%(j/2+.25)+out)
