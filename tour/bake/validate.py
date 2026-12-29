"""Compare raw entrance samples with decoded shipping triangles. Report
gaps separately, never include a missing depth sentinel in statistics."""
import numpy as np,json,csv,sys,subprocess,os
from pathlib import Path
out=Path(os.environ.get('REPORT','bake/quality'))
out.mkdir(exist_ok=True,parents=True)
def sample(k):
 east=k!='portico'
 low=k=='lowdoor'
 target=out/k
 s=json.loads(Path('src',k+'.json').read_text())
 ref=s['ref']
 cloud=Path(os.getenv('DATA_DIR','../research'))/('inner/release/low-door.ply' if low else 'study/release/edicule.ply' if east else 'portico/release/south-entrance.ply')
 eye=ref['centre']
 dst=str(target)+'.hits'
 if '--reuse' not in sys.argv:
    prefix=os.getenv('DECODED','bake/browser')
    subprocess.run(['./bake/compare',str(cloud),dst,*map(str,s['frameOriginInChurch']+eye),*(['east'] if east else [])],env={**os.environ,'DECODED':prefix},check=True)
 with cloud.open('rb') as f:
    while (line:=f.readline())!=b'end_header\n':assert line
    src=np.fromfile(f,'3f,3u1,f')['f0']
 model=np.fromfile(dst,'f,i')
 assert len(src)==len(model)==s['total']
 R=np.array(ref['R'])
 f,cx,cy,k1=ref['params']
 X,Y,Z=(src-eye).dot(R.T).T
 D=f*(1+k1*(X*X+Y*Y)/(Z*Z))/Z
 u=(X*D+cx)/ref['width']
 v=(Y*D+cy)/ref['height']
 x,y,z=src.T
 hit=model['f1']>=0
 assert np.all((model['f0']>-3)==hit)
 delta=(model['f0'].astype('float64')-z)
 def stats(name,mask):
    n=int(mask.sum())
    valid=mask&hit
    a=delta[valid]
    q=len(a)
    err=np.abs(a)
    p=np.percentile(err,[50,90,95])
    return dict(region=name,total=n,pairs=q,miss=n-q,bias=np.median(a),median=p[0],rms=np.sqrt(np.mean(a*a)),p90=p[1],p95=p[2],max=err.max(),within10cm=np.mean(err<=.10),within10mm=np.mean(err<=.010))
 data=[stats('all',np.ones_like(hit))]
 boxes=[]
 W=1280
 H=1706.666667 if east else 1584
 for name,n,q1,q2,q3,l,t,r,b in s['areas']:
    data.append(stats(name,(u*W>=l)&(u*W<=r)&(v*H>=t)&(v*H<=b)))
    boxes.append([name,l/W,t/H,(r-l)/W,(b-t)/H])
 rect=[['lower jambs',.21,4.36],['lintels',4.36,4.99],['lower arches',4.99,8.64],['ledge and masonry',8.64,10.21],['ladder',10.21,12.37],['windows',12.37,14.88],['upper arches',14.88,18.51],['cornice',18.51,20.08]]
 if not east:
    for name,a,b in rect:data.append(stats(name,(y>=a)&(y<b)))
 if low:
    used=np.fromfile(cloud.with_name('retained.u8'),'u1')
    assert len(used)==s['total'] and used.sum()==s['retained'] and used.max()==1
    data.append(stats('used for shaping',used>0))
    data.append(stats('excluded from shaping',used==0))
 def report(row):return {key:round(float(val),7) if type(val)!=str and type(val)!=int else val for key,val in row.items()}
 data=[report(row)for row in data]
 print(k,data[0],flush=True)
 with open(str(target)+'.csv','w') as fp:
    fields=csv.DictWriter(fp,fieldnames=data[0].keys())
    fields.writeheader()
    fields.writerows(data)
 # Coordinates and signed differences mapped onto the reference camera
 # for the colour plot. Store aggregated tiles so no frame has to be
 # reconstructed from the full cloud on demand.
 from scipy.stats import binned_statistic_2d
 width=510;height=round(width*ref['height']/ref['width'])
 def agg(keep,what,attr):
    return binned_statistic_2d(v[keep],u[keep],what[keep],attr,bins=(height,width),range=((0,1),(0,1))).statistic
 median=agg(hit,abs(delta),'median')
 count=agg(hit,delta,'count')
 missing=agg(~hit,delta,'count') if not hit.all() else count*0
 # Write a PNG with exact point-colour legend. Grey transparent pixels
 # indicate no comparison. No heat is inferred between sample cells.
 import struct,zlib
 def png(file,rgb):
    def chunk(k,data):
       return struct.pack('!I',len(data))+k+data+struct.pack('!I',zlib.crc32(k+data))
    d=np.concatenate((np.zeros((height,1),np.uint8),rgb.reshape((height,-1))),axis=1)
    Path(file).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!IIBBBBB',width,height,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(d.tobytes(),9))+chunk(b'IEND',b''))
 palette=['1C756C','7FB698','F1CA7A','D68343','A23B2F','6F60B4']
 rgba=np.zeros((height,width,4),np.uint8)
 thresholds=[.002,.005,.01,.05] if low else [.02,.05,.1,.2]
 bins=np.digitize(median,thresholds)
 bins[(missing>0)&(count==0)]=5
 for j,c in enumerate(palette):
    mask=((count>0)|(missing>0))&(bins==j)
    rgba[mask,:]=[*bytes.fromhex(c),255]
 png(str(target)+'.png',rgba)
 return dict(total=int(len(src)),boxes=boxes,rows=data,colors=palette,grid=[width,height],thresholds=thresholds)
profiles={k:sample(k) for k in (['lowdoor'] if '--door' in sys.argv else ['portico','eastface','lowdoor'])}
with open(out/'compare.json','w')as f:json.dump(profiles,f,indent=1)
