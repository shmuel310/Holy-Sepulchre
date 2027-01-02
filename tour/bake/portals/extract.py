"""Recreate the observation sidecar from the archived bundle-adjusted cameras.

The released camera poses, sparse positions and colour/error records stay fixed.
Only the feature IDs and original image-plane locations come from COLMAP.
"""
from pathlib import Path
import json,numpy as np,pycolmap as pc
from scipy.spatial.transform import Rotation
from scipy.spatial import cKDTree
import argparse,gzip,struct
def extract(source,archive):
    reconstruction=pc.Reconstruction(source)
    metadata=json.loads((archive/'metadata.json').read_text())
    cameras=metadata['cameras']
    cams={reconstruction.image(i).name.removesuffix('.jpg'):reconstruction.image(i)
          for i in reconstruction.reg_image_ids()}
    assert set(cams)==set(cameras)and len(cams)==32 and 'front91' not in cams
    names=sorted(cameras)
    camera_ids={v.image_id:names.index(k) for k,v in cams.items()}
    poses=np.array([v.projection_center()for v in cams.values()])
    target=np.array([cameras[k]['centre']for k in cams])
    centre=poses.mean(0)
    R=Rotation.align_vectors(target-target.mean(0),poses-centre)[0].as_matrix()
    scale=np.linalg.norm(target-target.mean(0))/np.linalg.norm(poses-centre)
    def local(q):return (q-centre)@R.T*scale+target.mean(0)
    assert np.max(np.abs(local(poses)-target))<1.e-8
    ids=sorted(reconstruction.point3D_ids())
    pts=[reconstruction.point3D(i) for i in ids]
    xyz=local(np.array([p.xyz for p in pts]))
    assert sum(p.track.length()for p in pts)==metadata['observations']
    saved=np.frombuffer((archive/'south-features.ply').read_bytes().split(b'end_header\n',1)[1],
          dtype=[('xyz','<f4',3),('rgb','u1',3),('error','<f4')])
    # PLY export is in increasing point number order. Descriptors at
    # different scales can have the same XYZ. Match the error and RGB
    # fields too, then require a unique assignment preserving that order.
    options=cKDTree(xyz).query_ball_point(saved['xyz'],.000002)
    candidates=[]
    for j,indices in enumerate(options):
        good=[i for i in sorted(indices) if np.float32(pts[i].error)==saved['error'][j]
              and np.array_equal(pts[i].color,saved['rgb'][j])]
        assert good,j
        candidates.append(good)
    least=[];greatest=[]
    for opts in candidates:least.append(next(i for i in opts if not least or i>least[-1]))
    for opts in candidates[::-1]:greatest.append(next(i for i in opts[::-1] if not greatest or i<greatest[-1]))
    assert greatest[::-1]==least and len(set(least))==len(saved)==4306
    assert np.max(np.linalg.norm(saved['xyz']-xyz[least],axis=1))<.000001
    data=bytearray(struct.pack('<4sI',b'FPO1',len(least)))
    total=0
    for i in least:
        rows=[]
        for e in pts[i].track.elements:
            k=camera_ids[e.image_id]
            xy=cams[names[k]].points2D[e.point2D_idx].xy
            rows.append((k,*xy))
        data+=struct.pack('<IB',ids[i],len(rows))
        for k,u,v in sorted(rows):
            # Coordinates in the reconstruction are binary32 values.
            assert np.float32(u)==u and np.float32(v)==v
            data+=struct.pack('<Bff',k,u,v)
        total+=len(rows)
    print(len(least),total,'observations')
    assert total==29424
    return gzip.compress(data,compresslevel=9,mtime=0)
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('source',type=Path)
    ap.add_argument('archive',type=Path)
    ap.add_argument('output',type=Path)
    a=ap.parse_args()
    raw=extract(a.source,a.archive)
    a.output.write_bytes(raw)
    print('Packed',len(raw),'bytes')
