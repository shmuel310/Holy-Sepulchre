"""Re-use the fitted inner chapel and axial cameras without adjusting the model.

The original manual observations were part of the constrained fit. The
leave-one-out test here changes only a point, keeping all cameras fixed.
"""
from pathlib import Path
import argparse
import hashlib
import json
import sys
import numpy as np
from PIL import Image
from scipy.spatial.transform import Rotation

here=Path(__file__).resolve().parent
repo=here.parents[2]
sys.path[:0]=[str(here.parent/'landmarks'),str(repo/'atlas/rotunda')]
import render_cameras
import geometry
from stability import prepare

photos=repo/'studies/edicule'
orig=photos/'inner'
M=np.array([[0.,0,1],[0,1,0],[-1,0,0]])
O=np.array([-.79,0.,0.])
ids=['angel23','angel14','angel25','angel17','angel21','fac152']
names=['Red cross','Winged head','Figure’s plinth','Figure’s head','Left bird',
       'Right bird','Left vessel','Right vessel','Sill below the women',
       'Scroll above the jamb','Foot of the jamb','Crown of the opening','Left figure’s face']
def transform(p):
    return p@M.T+O

def cameras(entrance):
    for k,c,r,q in zip(entrance['keys'],entrance['x'],entrance['R'],entrance['Q']):
        w,h=Image.open(photos/'study'/(k+'.jpg')).size
        yield str(k),c,r,q,w,h
    o=np.load(orig/'axial.npz')['o']
    r=Rotation.from_rotvec(o[3:6]).as_matrix()@np.diag([1.,-1.,-1.])
    yield 'fac152',o[:3],r,np.array([o[6],640,960,o[7]]),1280,1920

def output(entrance):
    for k,c,r,q,w,h in cameras(entrance):
        eye=transform(c)
        axes=r@M.T
        assert abs(np.linalg.det(axes)-1)<1.e-6
        points=[w,h,*eye,*axes.flatten(),*q,1.334]
        yield k+' '+' '.join(format(float(v),'.13g') for v in points)

def write(name,data,check):
    if check:
        assert name.read_bytes()==data.encode('utf8'),name
    else:
        tmp=name.with_suffix(name.suffix+'.partial')
        tmp.write_text(data)
        tmp.replace(name)

def table(entrance,poses):
    d=entrance['d']
    m=int(entrance['m'])
    assert m==497 and d.shape==(2,1540)
    assert list(poses)==ids
    views={}
    for k,(w,h,c,r,q) in poses.items():
        p=photos/'study'/(k+'.jpg')
        assert Image.open(p).size==(w,h)
        views[k]=dict(eye=c,R=np.reshape(r,(3,3)).tolist(),lens=q,size=[w,h],
                      sha256=hashlib.sha256(p.read_bytes()).hexdigest())
    indexed={str(i):views[k] for i,k in enumerate(ids[:5])}
    controls=[]
    residual=np.linalg.norm(entrance['errors'][d[1]<m],axis=1)
    assert np.percentile(residual,95)<2.11
    tracks=[]
    for j,p in enumerate(transform(entrance['X'])):
        sel=d[1]==j
        cameras=d[0,sel]
        if j<m:
            assert len(np.unique(cameras))==len(cameras)>=2
            tracks.append([*np.round(p,6),sum(1<<int(i)for i in cameras),
                round(float(np.median(np.linalg.norm(entrance['errors'][sel],axis=1))),3)])
            continue
        if len(cameras)<3:
            # Two readings cannot support a leave-one-out triangulation.
            continue
        obs=entrance['obs'][sel]
        mark=dict(xyz=p,observations=list(zip(cameras,obs,entrance['errors'][sel])))
        stats=prepare(mark,indexed)
        assert len(stats['omitted'])==len(cameras)
        controls.append(dict(id=j-m,label=names[j-m],xyz=p.round(7).tolist(),fit=np.round(stats['fit'],7).tolist(),
          angle=round(float(stats['angle_deg']),5),rays={
             ids[i]:dict(uv=xy.round(5).tolist(),residual=r.round(5).tolist(),
                         without=np.round(stats['omitted'][str(i)],7).tolist())
             for i,xy,r in mark['observations']}))
    assert len(controls)==13 and len(tracks)==m
    return dict(views=views,controls=controls,tracks=tracks,
                features=dict(total=len(residual),medianPx=round(float(np.median(residual)),5),
                              p95Px=round(float(np.percentile(residual,95)),5)))

def main(args):
    target=args.directory or here
    if not args.check:
        target.mkdir(exist_ok=True,parents=True)
    entrance=np.load(orig/'lintel.npz')
    file=target/'cameras.txt'
    write(file,''.join(line+'\n' for line in output(entrance)),args.check)
    poses=geometry.load_cameras(file)
    catalogue=table(entrance,poses)
    write(target/'cameras.json',json.dumps(catalogue,ensure_ascii=False,separators=(',',':'))+'\n',args.check)
    rt,lenses=[],{}
    for row,distortion in render_cameras.cameras(file):
        key=row[0]
        row[2]='Chapel of the Angel · '+key
        row[3]='Doorway camera registration'
        row[4]['region']=5 if key=='fac152' else 6
        rt.append(row)
        lenses[key]=distortion
    for name,data in [('rt-cameras',rt),('rt-radial',lenses)]:
        write(target/(name+'.json'),json.dumps(data,indent=1)+'\n',args.check)
    print(len(poses),'views,',len(catalogue['controls']),'manual controls,',catalogue['features'])
    if args.source:
        assert args.out and not args.check
        geometry.main(args,poses)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--directory',type=Path)
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--source',type=Path,help='Directory of raw depth, edge and witness files')
    parser.add_argument('--out',type=Path,help='Write surface grids here and the two JSON records in its parent')
    main(parser.parse_args())
