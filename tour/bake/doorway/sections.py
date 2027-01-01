"""Hatched illustration of a horizontal cut, strictly for display.

Intersections are taken from the same fine faces as the 71 measured
profiles. Close narrow joins in the section drawing before flood filling.
No mask is used for measurements, collisions or the main 3D building.
"""
from pathlib import Path
import gzip
import struct
import sys
import hashlib
import numpy as np
import cv2

cv2.setNumThreads(2)
W,H=1520,1448
tool=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))

def plane(segments,mm):
    # One display pixel per mm, north to the right and east down.
    xy=np.rint((segments.reshape(-1,2)[:,::-1]*[-1,1]+[.7995,1.1195])*1000).astype(np.int32)
    mask=np.zeros((H,W),'u1')
    cv2.polylines(mask,list(xy.reshape(-1,2,2)),False,255,1)
    barriers=cv2.dilate(mask,tool)
    n,labels=cv2.connectedComponents(255-barriers,connectivity=4)
    fill=np.full((n,),255,'u1')
    # Leave both rooms empty. Where the vault tapers to a blind pocket,
    # keep its intersection with the East mouth open until the crown.
    fill[labels[-2,:]]=0
    fill[labels[0,:]]=0
    if mm<1294:
        fill[labels[1052,768]]=0
    fill[0]=255
    body=cv2.erode(fill[labels],tool)
    assert 820000<np.count_nonzero(body)<1580000
    assert np.count_nonzero(body[:,:350])>315000 and np.count_nonzero(body[:,1150:])>370000
    return body

def encode(plane):
    # Store alternating start and end column numbers. These are planes
    # of a diagram, never endpoints on the measurement grid.
    h,w=plane.shape
    y,x=np.where(np.diff(np.pad(plane!=0,((0,0),(1,1)),'constant'),axis=1))
    counts=np.bincount(y,minlength=h)
    assert counts.max()<=254 and np.all((counts%2)==0)
    return counts.astype('u1').tobytes()+x.astype('<u2').tobytes()

def main(work):
    layers=[]
    test=hashlib.sha256()
    with (work/'cuts.raw').open('rb')as stream:
        for mm in range(960,1311,5):
            n=struct.unpack('<I',stream.read(4))[0]
            assert 900<n<4000
            pts=np.fromfile(stream,'<f8',4*n).reshape(n,4)
            body=plane(pts,mm)
            layers.append(encode(body))
            test.update(body.tobytes())
        assert not stream.read(1)
    raw=struct.pack('<4s4H',b'CUT1',W,H,71,5)+b''.join(layers)
    output=gzip.compress(raw,compresslevel=9,mtime=0)
    (work/'sections.bin').write_bytes(output)
    (work/'sections.sha').write_text(test.hexdigest()+'\n')
    print(len(layers),'cutaway fills,',len(output),'bytes ·',test.hexdigest())

if __name__=='__main__':
    main(Path(sys.argv[1]))
