"""Test alternative outlines with a different photograph of each measured bay."""
from pathlib import Path
import json
import numpy as np
from outlines import picks, rectify
from tracearch import template, image

# Exclude every camera used to fit shape, even if used on another bay.
hold = {3:'onion12',7:'onion8',8:'onion19',9:'onion19',10:'onion22',11:'onion9',14:'onion20',15:'onion19',16:'onion19'}
def evidence(sample,v):
    X,Y,N,U = template(v)
    before = sample(X - .026*N, Y - .026*U)
    after = sample(X + .026*N, Y + .026*U)
    diff = after - before
    diff[2:] *= -1
    return np.clip(diff, -.5, 1.6).mean(axis=1)

def translation(sample,p0,shape):
    # All profiles can slide +/- 160 mm tangentially and 270 mm vertically.
    # An initial grid avoids favouring an exact start on any contour.
    best = -1.
    offset = np.zeros(2)
    for gap,rx,ry in [(.024,6,11),(.004,5,5),(.001,3,3)]:
        for i in range(-rx,rx+1):
            for j in range(-ry,ry+1):
                delta = offset+gap*np.array([i,j])
                if abs(delta[0]) > .16 or abs(delta[1]) > .27:
                    continue
                v=np.r_[p0+delta,shape]
                all4=evidence(sample,v)
                score=float(np.mean(all4))
                if score>best:
                    best=score
                    arg=delta
                    strengths=all4
        offset=arg
    return [*np.round(offset,3).tolist(),round(best,4),*np.round(strengths.astype(float),4).tolist()]

def test():
    result={}
    p=json.loads(Path('profiles.json').read_text())
    for b,k in hold.items():
        lo=np.array([q for key,q in p.items() if key!=str(b)])
        w,B,a=np.median(lo[:,2:],0)
        settings=[[.856,1.289,0],[w,B,0],[w,B,a]]
        im=rectify(b,k)
        sample=image(im)
        checks=[translation(sample,p[str(b)][:2],sh)for sh in settings]
        result[b]=dict(camera=k,estimates=[w,B,a],scores=checks)
        print(b,k,*[r[:3] for r in checks],flush=True)
    Path('checks.json').write_text(json.dumps(result,indent=1)+'\n')

if __name__=='__main__':
    assert set(picks.values()).isdisjoint(hold.values())
    test()
