"""Calibrated cylindrical projection in the 21-view Rotunda camera network."""
from pathlib import Path
from hashlib import sha256
import json
import os
import numpy as np
import cv2

cv2.setNumThreads(1)
base = Path(__file__).resolve().parent.parent / 'sources'
d = np.load(base / 'vault.npz')
photos = json.loads((base / 'vault.json').read_text(encoding='utf8'))
keys = [q[0] for q in photos]
input_path = Path(os.environ.get('DRUM_IMAGES', './originals'))
manifest = Path(__file__).with_name('originals.json')

def read(k):
    path = input_path / (k + '.jpg')
    data = path.read_bytes()
    if manifest.is_file():
        hashes = json.loads(manifest.read_text(encoding='utf8'))
        if sha256(data).hexdigest() != hashes[k]['sha256']:
            raise ValueError(f'Unexpected original {k}')
    return cv2.imdecode(np.frombuffer(data,dtype=np.uint8), cv2.IMREAD_COLOR)

def project(xyz,k,w=1280):
    i = keys.index(k)
    R = d['R'][i].astype(float)
    f,cx,cy,a = d['lens'][i].astype(float)
    q = (xyz-d['eye'][i]) @ R.T
    p = q[...,:2] / q[...,2:]
    return ((p*(f*(1+a*(p*p).sum(-1,keepdims=True))) + [cx,cy])*(w/1280)-.5).astype('f4')

def points(bay,y0=16.04,y1=21.46,s=160):
    a = np.arange(-1.8,1.8,1/s)/10.51 + np.deg2rad(bay*18-.745)
    return np.meshgrid(a, np.arange(y1,y0,-1/s))

def xyz(t,y,dep):
    r = 10.51 + dep
    return np.stack([.18+np.sin(t)*r,y,.074+np.cos(t)*r],-1)

def patch(image,p,k):
    loc = project(p,k,image.shape[1])
    return cv2.remap(image,loc,None,cv2.INTER_CUBIC)
