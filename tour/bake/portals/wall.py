"""Register ladder photographs in the plane of the rear masonry.

The plane aligns the wall, not the timber or iron. Compare the visible
position of the rung ends to a reprojection from a single day. Keep each
camera's perspective. No second ladder pose or movement is inferred.
"""
import argparse
from pathlib import Path
import numpy as np
from cameras import dump,here,read
from measure import K,ply,stats,uv,ray,minimize
import triangulate

# Local elevation coordinates. Isolate a narrow field on either side of the
# rails and a vertical extent between ledge and window. Avoid the uprights.
origin=np.array([2.5,11.3])
box=[1.51,10.37,3.54,12.345]
def wall_fit():
    cloud=ply('south-entrance.ply')['xyz'].astype(float)
    x,y,z=cloud.T
    keep=(((x>1.7)&(x<2.11))|((x>3.04)&(x<3.22)))&(y>10.39)&(y<12.18)&(z>-1.05)&(z<-.30)
    p=cloud[keep]
    q=np.column_stack([p[:,:2]-origin,np.ones(len(p))])
    z=p[:,2]
    fit=np.linalg.lstsq(q,z,rcond=None)[0]
    for _ in range(4):
        good=np.abs(z-q@fit)<.026
        fit=np.linalg.lstsq(q[good],z[good],rcond=None)[0]
    fit=np.round(fit,9)
    inside=np.abs(z-q@fit)<.026
    assert inside.sum()==2522 and (inside==good).all()
    return fit,dict(origin=origin.tolist(),normalForm=fit.tolist(),examined=len(z),
                    retainedMm=stats(np.abs(z-q@fit)[inside]*1000),
                    allMm=stats(np.abs(z-q@fit)*1000))
def method(k,fit):
    c=np.asarray(K[k]['centre'])
    def wall_to_image(xy):
        z=(xy-origin)@fit[:2]+fit[2]
        return uv(K[k],np.column_stack([xy,z]))
    def image_to_wall(pix):
        v=ray(K[k],np.array(pix))
        d=((c[:2]-origin)@fit[:2]+fit[2]-c[2])/(v[:,2]-v[:,:2]@fit[:2])
        assert d.min()>0
        q=c+v*d[:,None]
        return q[:,:2]
    return wall_to_image,image_to_wall
def condition(keys,obs):
    # Largest eigenvalue divided by smallest in each sum of projection
    # matrices. This is the same pre-fit screen used in triangulate.solve.
    r=np.stack([ray(K[k],obs[k])for k in keys])
    r/=np.linalg.norm(r,axis=-1,keepdims=True)
    a=(np.eye(3)-np.einsum('kpi,kpj->kpij',r,r)).sum(axis=0)
    return float(np.max(np.linalg.cond(a)))
def make():
    fit,register=wall_fit()
    photos=read(here/'details.json')['groups']['ladder']
    data=read(here/'triangulated.json')['ladder']
    m=read(here/'anchors.json')
    obs=triangulate.read('rungs.tsv')
    decor={}
    x,y,X,Y=box
    i,j=np.meshgrid(np.linspace(x,X,64),np.linspace(y,Y,64))
    xy=np.column_stack([i.ravel(),j.ravel()])
    for k,item in photos.items():
        project,back=method(k,fit)
        a,b,w,h=item['crop']
        coverage=project(xy)-[a,b]
        assert min(np.min(coverage),np.min([w,h]-coverage))>2
        err=np.linalg.norm(back(project(xy))-xy,axis=1)
        assert err.max()<2e-7
        placed=back(item['observation'])
        reference=back(item['fit'])
        model=back(item['model'])
        assert np.allclose(uv(K[k],np.array(data['points'])),item['fit'],rtol=0,atol=1e-5)
        assert np.allclose(uv(K[k],np.array([m['l'+str(i)]['xyz']for i in range(10)])),
                           item['model'],rtol=0,atol=1e-5)
        assert np.allclose(obs[k],item['observation'])
        offset=(placed-reference)*1000
        # Save parameters to reproject in the browser at native resolution.
        # Keep the original camera precision for this operation.
        dec=dict(observation=placed.tolist(),fit=reference.tolist(),model=model.tolist(),
                 shiftMm=offset.tolist(),medianEastMm=float(np.median(offset[:,0])),
                 medianRiseMm=float(np.median(offset[:,1])),sampleCheck=int(len(xy)))
        view=K[k]
        decor[k]={**minimize(dec),'camera':{k:view[k]for k in ['R','centre','params']}}
    cond={k:condition([id for id in obs if triangulate.days[id].endswith(k)],obs)for k in ['2014','2025']}
    assert cond['2014']<30 and cond['2025']>400
    return dict(bounds=box,plane=register,views=decor,conditioning=minimize(cond),baseline='front165')
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    result=make()
    dump(here/'wall.json',result,parser.parse_args().check)
    print('Plane fit',result['plane'],'Conditioning',result['conditioning'])
    print('Horizontal differences on the reference plane in mm',
          {k:round(row['medianEastMm'])for k,row in result['views'].items()})
