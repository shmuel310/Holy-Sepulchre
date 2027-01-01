"""Check cylindrical stereo geometry and reproduce the numerical summary offline."""
import argparse
from itertools import combinations
from pathlib import Path
import json
import numpy as np
from scipy.optimize import least_squares
from warp import base, d, keys, project, xyz
from relief import angle, counts, parallax, trace, SHIFTS, R, DOMAINS
from outlines import picks
from compare import hold
from gate import fit as landing

def load(name):
    return json.loads(Path(name + '.json').read_text(encoding='utf8'))

def mm(x):
    return np.round(np.array(x)*1000,1).tolist()

def network(key):
    # A smooth edge allows a few features to lie on the returns.
    # Only samples observed in at least three photographs enter this fit.
    with np.load(base / (key + '.npz')) as data:
        x,y,z = data['xyz'].astype(float).T
        use = (y>16.51) & (y<19.21) & (np.bincount(data['indices'][:,1])>=3)
    def residual(p):
        ox,oz,r,step,phase,w = p
        dist = np.hypot(x-ox,z-oz)
        a = (np.degrees(np.arctan2(x-ox,z-oz))-phase+9)%18-9
        return (dist-r-step/(1+np.exp(4*(np.abs(a)-w))))[use]
    res = least_squares(residual,[.2,.12,10.5,.15,-.6,4.06],loss='soft_l1',f_scale=.044)
    assert res.success
    return dict(points=int(use.sum()), params=res.x.round(6).tolist(),
                residual=mm(np.percentile(np.abs(res.fun),[50,95])))

def check_rays(i,b):
    # Intersection with the reference cylinder must preserve source pixels.
    u = np.linspace(-1.59,1.59,37)
    y = np.linspace(16.42,19.14,37)
    h = SHIFTS[:,None]
    t,v = trace(i,b,u,y,h)
    expected = xyz(u/R+angle(b),np.broadcast_to(y,t.shape),h)
    actual = xyz(t/R+angle(b),v,0)
    error = abs(project(expected,keys[i])-project(actual,keys[i])).max()
    assert error < .001
    return float(error)

def check():
    profiles, checks, survey, manifest = [load(k) for k in ('profiles','checks','relief','originals')]
    error = 0.
    hits, excluded = survey['hits'], survey['excluded']
    pairs, summary = [], []
    assert list(hits)==list(excluded)==[str(i) for i in range(20)]
    assert set(picks.values()).isdisjoint(hold.values())
    for k, samples in hits.items():
        b=int(k)
        views = [i for i,n in enumerate(keys) if n in manifest and counts(i)[b]>=7]
        for i in views:
            error=max(error,check_rays(i,b))
        candidates = list(combinations(views,2))
        assert len(candidates)==len(samples)+sum(excluded[k].values())
        assert len(samples)==len(set(tuple(r['pair']) for r in samples))
        for q in samples:
            i,j = (keys.index(n) for n in q['pair'])
            assert (i,j) in candidates
            ratio = float(np.linalg.norm(parallax(i,b)-parallax(j,b)))
            assert .25<=ratio<=1.32 and abs(ratio-q['scale'])<=.000051
            for curve in q['strips']:
                assert len(curve['profile'])==len(SHIFTS)
                assert curve['ncc']>=.25 and curve['coverage']>=.52 and curve['separation']>=.035
                peak=max(curve['profile'])
                assert abs(peak/1000-curve['ncc'])<.00061
                local=abs(SHIFTS-curve['depth'])<.0051
                assert np.max(np.array(curve['profile'])[local])>=peak-1
            l,c,r = (s['depth'] for s in q['strips'])
            assert abs(l-r)<=.050 and abs(q['relief']-c+(l+r)/2)<.0000051
            pairs.append(q)
        row=dict(bay=b,frames=len(views),possible=len(candidates),passed=len(samples))
        if samples:
            a = profiles[k]
            left = np.median([v[2:] for key,v in profiles.items() if key!=k],0)
            chk = checks[k]
            assert np.allclose(chk['estimates'],left) and chk['camera']==hold[b]
            assert picks[b] in manifest and hold[b] in manifest
            assert all(abs(s[2]-np.mean(s[3:]))<.00011 for s in chk['scores'])
            row.update(camera=picks[b],alternate=hold[b],
                       relief=mm(np.median([p['relief'] for p in samples])),
                       inner=mm(2*a[2]),band=mm(a[3]-a[2]),
                       rise=mm(np.sqrt(a[2]*(a[2]+2*a[4]))),
                       contrast=[s[2]for s in chk['scores']])
        summary.append(row)
    frames=sorted({k for q in pairs for k in q['pair']})
    drop = [np.median([q['relief']for q in pairs if k not in q['pair']]) for k in frames]
    v=np.array(list(profiles.values()))
    a=np.array([angle(int(k)) for k in profiles])
    # Constant term of a first harmonic. A diagnostic of tilt, not a survey datum.
    A=np.column_stack((np.ones_like(a),np.sin(a),np.cos(a)))
    fit=np.linalg.lstsq(A,v[:,1],rcond=None)[0]
    widths=np.median(v[:,2:],0)
    width,outer,shift=widths
    scores=np.array([s['contrast']for s in summary if s['passed']])
    extra = load('extra')
    assert set(extra) == {b for b,samples in hits.items() if not samples}
    extras = []
    for key, row in extra.items():
        for q in row['matches']:
            assert not hits[key] and min(row['views'][m] for m in q['pair']) < 7
            l,c,r = (s['depth'] for s in q['strips'])
            assert all(s['ncc']>=.25 and s['coverage']>=.52 and
                       s['separation']>=.035 for s in q['strips'])
            assert abs(l-r)<=.050 and abs(q['relief']-c+(l+r)/2)<.0000051
            extras.append(q)
    marks = load('gate')
    assert marks==json.loads(json.dumps(landing()))
    assert {n for n in marks['views']} <= set(extra[str(marks['bay'])]['views'])
    return dict(rows=summary, radius=R, total=len(pairs),fitted=len(v), photos=len(frames),
                extension=dict(pairs=len(extras),bays=sum(bool(x['matches']) for x in extra.values()),
                               combined=mm(np.median([p['relief'] for p in extras+pairs]))),
                candidates=sum(s['possible']for s in summary),rayError=round(error,7),
                dropped=mm([min(drop),max(drop)]),
                quantiles=mm(np.percentile([q['relief']for q in pairs],[0,5,25,50,75,95,100])),
                bayMedian=round(float(np.median([r['relief']for r in summary if r['passed']])),1),
                spans=mm([2*width,2*outer,outer-width,shift,np.sqrt(width*(width+2*shift))]),
                elevation=fit.round(5).tolist(),elevationResidual=mm(np.std(A@fit-v[:,1])),
                heldOut=np.median(scores,0).round(4).tolist(),
                better=int(np.sum(scores[:,2]>scores[:,:2].max(axis=1))),
                strips=DOMAINS, fits={n:network(n) for n in ['vault','ring']})

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--save',action='store_true')
    a=p.parse_args()
    study=check()
    output=json.dumps(study,allow_nan=False,indent=1)+'\n'
    dest=Path('study.json')
    if a.save:
        dest.write_text(output)
    else:
        assert json.loads(dest.read_text())==json.loads(output), 'Study differs from saved results'
    print({k:v for k,v in study.items()if k not in ('rows','strips')})
