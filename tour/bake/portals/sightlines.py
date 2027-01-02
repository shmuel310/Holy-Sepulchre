"""Verify clear sight from the 17 calibration positions to the details.

Find the smallest tested near plane that clears the opposite side of
the court. Do not change the camera or the measured position. The near
plane affects only the temporary ruler view in the main 3D tour.
"""
from pathlib import Path
import argparse,subprocess,os,shlex,io,json
import numpy as np
from measure import K,ray,network
from cameras import dump,read,here
from retrace import verify,GEOMETRY
limits=[.045,.20,.35,.50,.75,1.,1.4,2.,3.]
def generate(folder):
    f=folder/'visit'
    for key,ext in [('positions','xyz'),('triangles','faces')]:
        verify(f.with_suffix('.'+ext),GEOMETRY[key])
    tool=folder/'sightlines'
    subprocess.run([os.getenv('CXX','g++'),'-std=c++17','-O2','-fopenmp',
                    *shlex.split(os.getenv('CPPFLAGS','')),here/'sightlines.cpp',
                    *shlex.split(os.getenv('EMBREE_LIBS','-lembree4')),'-o',tool],check=True)
    details=read(here/'details.json')
    grouped={k:[]for k in details['cameras']}
    for subject,images in details['groups'].items():
        for k,record in images.items():
            # Include exact manual and model samples. Test near-plane
            # clearance for every ray in an additional 19 by 17 grid.
            x,y,w,h=record['crop']
            uv=np.stack(np.meshgrid(np.linspace(x,x+w,19),np.linspace(y,y+h,17)),axis=2)
            uv=np.vstack([record['observation'],record['fit'],record['model'],uv.reshape((-1,2))])
            v=ray(K[k],uv)
            grouped[k].append(v/np.linalg.norm(v,axis=1,keepdims=True))
    batches=[]
    layout=[]
    for k,sets in grouped.items():
        r=np.concatenate(sets)
        eye=np.array(K[k]['centre'])+network['frameOriginInChurch']
        assert np.linalg.norm(np.array(details['cameras'][k]['centre'])-K[k]['centre'])<1e-6
        layout.append((k,len(r)))
        for d in limits:
            # Test the two extremes, including the corners of a frustum
            # with the screen shifted. A plane clips at least d metres.
            for q in (1.,1.7):
                batches.append(np.column_stack([np.tile(eye,(len(r),1)),r,np.full(len(r),d*q)]))
    stream=io.BytesIO()
    np.savetxt(stream,np.concatenate(batches),fmt='%.10g')
    p=subprocess.run([tool,f],input=stream.getvalue(),capture_output=True,check=True)
    hit=np.loadtxt(io.BytesIO(p.stdout))
    np.save(folder/'sightlines.npy',hit)
    i=0;out={}
    for k,n in layout:
        end=i+n*len(limits)*2
        q=hit[i:end].reshape((len(limits),2,n,3))
        i=end
        summary=[]
        for near,group in zip(limits,q,strict=True):
            same=np.max(np.abs(group[0,:,1]-group[1,:,1]))
            distance=group[:,:,1].min()
            # Restrict this diagnostic to immediate obstructions. Glass,
            # lamps or stone toward the other end of the court are part
            # of the subject and must stay visible.
            nblocked=int(np.sum(group[0,:,1]<4.0))
            summary.append((near,round(float(distance),3),nblocked))
            if distance>=4. and nblocked==0 and same<.005:
                break
        else:raise ValueError((k,summary))
        out[k]=dict(near=near,count=n,blockedAtDefault=summary[0][2],closestM=summary[-1][1])
        print(k,summary,flush=True)
    assert i==len(hit)
    return out
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path,help='Output directory of retrace.py')
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    dump(here/'sightlines.json',generate(args.folder.resolve()),args.check)
