"""Recalculate the tabulated checks using the released raw samples.
Requires Python 3.10 or later and NumPy. Run from the extracted folder.
Use --colour to save a separate point set coloured by absolute depth gap.
"""
import argparse,csv,hashlib,json
from pathlib import Path
import numpy as np

base=Path(__file__).resolve().parent
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('--colour',action='store_true',help='write derived points to the current directory')
opts=args.parse_args()
def check(ok,message):
    if not ok:raise ValueError(message)
def read(path):
    return json.loads((base/path).read_text(encoding='utf-8'))
def projection(cam,xyz):
    q=(xyz-cam['centre'])@np.array(cam['R']).T
    check((q[:,2]>0).all(),'projection behind the camera')
    uv=q[:,:2]/q[:,2,None]
    f,cx,cy,k=cam['params']
    return (uv*(f*(1+k*(uv*uv).sum(1)))[:,None]+[cx,cy])
def features():
    camera=read('photo/front91.json')
    with (base/'photo/projection.tsv').open(encoding='utf-8') as f:
        rows=list(csv.reader(f,delimiter='\t'))[1:]
    t=np.asarray([r[2:] for r in rows],dtype=float)
    duv=projection(camera,t[:,:3])-t[:,3:5]
    np.testing.assert_allclose(duv,t[:,5:7],atol=.000052,rtol=0)
    distance=np.linalg.norm(duv,axis=1)
    np.testing.assert_allclose(distance,t[:,7],atol=.000006,rtol=0)
    for s in ['alignment','check']:
        a=distance[[row[0]==s for row in rows]]
        d=camera[s]
        result=[len(a),np.median(a),np.sqrt(np.mean(a*a)),np.percentile(a,95),a.max()]
        np.testing.assert_allclose(result,[d[k] for k in ['n','median','rms','p95','maximum']],atol=.000001,rtol=0)
        print(f"{s:>12}  {len(a):2d} landmarks   RMS {result[2]:.4f} px")
def ply(path,n):
    with path.open('rb') as f:
        head=[]
        while True:
            line=f.readline()
            check(line and len(head)<100,'invalid PLY header')
            head.append(line.strip())
            if line.strip()==b'end_header':break
        check(b'format binary_little_endian 1.0'in head and ('element vertex '+str(n)).encode()in head,'source layout')
        a=np.fromfile(f,dtype=[('p','<f4',(3,)),('c','u1',(3,)),('quality','<f4')])
    check(len(a)==n,'vertex count')
    check(np.isfinite(a['p']).all(),'nonfinite values')
    return a['p'].astype('float64')
def triangles(folder,xyz,shift,R,cam,hits):
    # Verify that the supplied model intersections lie on the named triangles,
    # on the sightlines from the reference camera through the photographic points.
    # A separate full-scene ray cast is required to repeat the visibility test.
    faces=np.fromfile(folder/'triangles.bin',dtype=[('id','<i4'),('v','<f4',(3,3))])
    valid=hits['face']>=0
    check(np.array_equal(faces['id'],np.unique(hits['face'][valid])),'referenced faces')
    check((hits['z'][~valid]==-8).all(),'missing value')
    check(((hits['z'][valid]<=1.1)&(hits['z'][valid]>=-2.4)).all(),'depth range')
    eye=np.array(cam['centre'])
    errors=[]
    for start in range(0,len(xyz),50000):
        sel=slice(start,start+50000)
        good=valid[sel]
        data=hits[sel][good]
        p=xyz[sel][good]
        v=faces['v'][np.searchsorted(faces['id'],data['face'])].astype('float64')
        step=(p-eye)/(p[:,2,None]-eye[2])
        model=(p+(data['z']-p[:,2])[:,None]*step)@R.T+shift
        # Closest point on the projected triangle, allowing a small numerical
        # margin along edges of neighbouring faces.
        u,v1,w=v[:,0],v[:,1],v[:,2]
        normal=np.cross(v1-u,w-u)
        mag=np.linalg.norm(normal,axis=1)
        check((mag>0).all(),'degenerate triangle')
        normal/=mag[:,None]
        dot=lambda a,b:np.einsum('ij,ij->i',a,b)
        def edge(a,b):
            d=b-a
            inward=np.cross(normal,d)
            return -dot(model-a,inward)/np.linalg.norm(d,axis=1)
        errors.extend([np.maximum.reduce([np.abs(dot(model-u,normal)),edge(u,v1),edge(v1,w),edge(w,u)])])
    worst=np.max(np.concatenate(errors))
    check(worst<.0001,f'triangle deviations {worst}')
    print(f"  {len(faces):,} distinct faces   maximum plane or edge residual {worst*1e6:.2f} micrometres")
def colorize(key,xyz,valid,delta,results):
    name=Path(key+'-differences.ply')
    with name.open('xb') as f:
        f.write(('ply\nformat binary_little_endian 1.0\ncomment CC BY-SA 4.0, see '+key+'/sources.tsv and README.md\ncomment local coordinates in metres, coloured by depth difference\nelement vertex '+str(len(xyz))+'\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nproperty float model_minus_point_m\nend_header\n').encode())
        a=np.empty(len(xyz),dtype=[('x','<f4',(3,)),('c','u1',(3,)),('diff','<f4')])
        palette=np.array([list(bytes.fromhex(s)) for s in results['colors']],dtype=np.uint8)
        ix=np.digitize(np.abs(delta),[.02,.05,.1,.2])
        ix[~valid]=5
        a['x']=xyz
        a['c']=palette[ix]
        a['diff']=np.where(valid,delta,np.nan)
        a.tofile(f)
    print('  saved',name)
def depth(key,filename):
    folder=base/key
    meta=read(folder/'metadata.json')
    expected=read('compare.json')[key]
    xyz=ply(folder/filename,meta['total'])
    hits=np.fromfile(folder/'hits.bin',dtype=[('z','<f4'),('face','<i4')])
    check(len(xyz)==len(hits),'point count')
    valid=hits['face']>=0
    delta=hits['z']-xyz[:,2]
    print(f"{key:>12}  {valid.sum():,} pairs   {len(xyz)-valid.sum():,} misses")
    triangles(folder,xyz,meta['frameOriginInChurch'],np.array(meta.get('studyToChurch',np.eye(3))),meta['ref'],hits)
    uv=projection(meta['ref'],xyz)
    u,v=(uv/[meta['ref']['width'],meta['ref']['height']]).T
    u=u*1280
    v=v*(1584 if key=='portico' else 1706.666667)
    def compare(name,sel,j):
        r=expected['rows'][j]
        a=delta[sel&valid]
        d=np.abs(a)
        check(name==r['region'] and sel.sum()==r['total'] and len(a)==r['pairs'] and r['miss']==sel.sum()-len(a),'counts in '+name)
        result=[np.median(a),np.median(d),np.sqrt(np.mean(d*d)),np.percentile(d,90),np.percentile(d,95),d.max(),np.mean(d<=.10)]
        np.testing.assert_allclose(result,[r[k] for k in ('bias','median','rms','p90','p95','max','within10cm')],atol=.00000006,rtol=0,err_msg=name)
        if not j:print(f"  median {100*result[1]:.3f} cm   RMS {100*result[2]:.3f} cm   95th {100*result[4]:.3f} cm   maximum {100*result[5]:.3f} cm")
    compare('all',np.ones(len(xyz),dtype=bool),0)
    for j,(name,n,q1,q2,q3,l,t,r,b) in enumerate(meta['areas'],1):
        compare(name,(u>=l)&(u<=r)&(v>=t)&(v<=b),j)
    if key=='portico':
        edges=[.21,4.36,4.99,8.64,10.21,12.37,14.88,18.51,20.08]
        for a,b in zip(edges,edges[1:]):
            j+=1
            compare(expected['rows'][j]['region'],(xyz[:,1]>=a)&(xyz[:,1]<b),j)
    check(j+1==len(expected['rows']),'result rows')
    if opts.colour:colorize(key,xyz,valid,delta,expected)
if __name__=='__main__':
    for line in (base/'SHA256SUMS.txt').read_text().splitlines():
        digest,name=line.split('  ',1)
        check(hashlib.sha256((base/name).read_bytes()).hexdigest()==digest,'file changed '+name)
    print('File checksums agree.')
    features()
    depth('portico','south-entrance.ply')
    depth('eastface','edicule.ply')
    print('Image and depth checks agree. This tests model consistency only.')
