"""Measure relief using three independent texture strips per photograph pair.
All lengths in metres. The wall origin, angles and scale belong to the camera
solution, not a universal geodetic frame. No target depth enters the search.
"""
import json
from pathlib import Path
import numpy as np
import cv2
from warp import read, xyz, project, patch, keys, d

R = 10.51
PHASE = -.745
S = 135
LEFT, TOP = 2.40, 20.36
DOMAINS = [(-1.56, -1.13), (-.49, .49), (1.13, 1.56)]
SHIFTS = np.arange(-20, 49) * .01

def angle(bay):
    return np.deg2rad(18 * bay + PHASE)

def counts(i):
    v = d['indices'][d['indices'][:, 0] == i, 1]
    x, y, z = d['xyz'][v].T
    inside = (y > 16.4) & (y < 19.3)
    a = np.degrees(np.arctan2(x - .18, z - .074)) - PHASE
    return np.bincount(np.rint(a[inside] / 18).astype(int) % 20, minlength=20)

def parallax(i, bay, height=17.75):
    a = angle(bay)
    normal = [np.sin(a), 0., np.cos(a)]
    tangent = [np.cos(a), 0., -np.sin(a)]
    v = xyz(a, height, 0) - d['eye'][i]
    return np.array([v @ tangent, v[1]]) / (v @ normal)

def plane(im, i, bay):
    # Rectify once at the radius of the reference wall, with a gutter on all sides.
    y, x = np.indices((int(4.9*S), int(2*LEFT*S)), dtype='f4')
    pts = xyz(angle(bay) + (x/S - LEFT)/R, TOP - y/S, 0)
    p = patch(im, pts, keys[i]).astype('f4')
    mask = ((p > 16) & (p < 247)).astype('u1')
    fine = cv2.GaussianBlur(p, (0,0), .95)
    detail = fine - cv2.GaussianBlur(fine, (0,0), 3.56)
    energy = cv2.GaussianBlur(detail**2, (0,0), 3.4)
    valid = cv2.erode(mask, np.ones((13,13), 'u1'), borderType=0, borderValue=0)
    return detail / np.sqrt(2.3 + energy), valid

def trace(i, bay, t, y, shift):
    # Intersect C -> P with cylinder R. P is at R + shift.
    # Solve |P + lambda * (P - C)|^2 = R^2 in the horizontal plane.
    a = t/R + angle(bay)
    x0, h0, z0 = d['eye'][i] - [.18, 0., .074]
    q = x0*np.sin(a) + z0*np.cos(a)
    u = z0*np.sin(a) - x0*np.cos(a)
    r = R + shift
    f = shift*(2*R+shift)
    b = r*(r-q)
    l = -f/(b + np.sqrt(b*b - f*((r-q)**2 + u**2)))
    return t + R*np.arctan2(l*u, r + l*(r-q)), y + l*(y-h0)

def stripes(im, i, bay):
    hi, good = plane(im, i, bay)
    bands = []
    for lo, up in DOMAINS:
        t, y = np.meshgrid(np.arange(lo,up,.018), np.arange(16.45,19.06,.018))
        xx, yy = trace(i, bay, t.ravel(), y.ravel(), SHIFTS[:,None])
        X = (S*(xx + LEFT)).astype('f4')
        Y = (S*(TOP - yy)).astype('f4')
        f = cv2.remap(hi, X, Y, cv2.INTER_LINEAR)
        m = cv2.remap(good, X, Y, cv2.INTER_NEAREST)
        bands.append((f*m, m.astype('f4')))
    return bands

def peak(left, right):
    # Compare the same surface coordinates in both views at every depth.
    a, x = left
    b, y = right
    def sum2(u, v):
        return np.einsum('ij,ij->i', u, v)
    valid = sum2(x,y) / x.shape[1]
    den = np.sqrt(sum2(a*a,y)*sum2(b*b,x))
    values = sum2(a,b) / (den + 1.e-8)
    values[valid < .52] = -1.
    ix = np.argmax(values)
    if values[ix] <= 0 or ix<2 or ix>len(values)-3:
        return None
    lo, mi, hi = values[ix-1:ix+2].astype(float)
    best = SHIFTS[ix] + .005*(hi-lo)/(2*mi-lo-hi+1.e-12)
    gap = mi - np.max(values[abs(SHIFTS - best) >= .07])
    return dict(depth=round(float(best),5), ncc=round(mi,4),
                coverage=round(float(valid[ix]),3), separation=round(float(gap),4),
                profile=np.round(1000*values).astype(int).tolist())

def trial(bay, i, j, views):
    scale = np.linalg.norm(parallax(i, bay) - parallax(j, bay))
    if scale < .25 or scale > 1.32:
        return
    curves = [peak(a,b) for a,b in zip(views[i], views[j])]
    if not all(curves):
        return 'coverage'
    if min(c['ncc'] for c in curves) < .25:
        return 'contrast'
    if min(c['separation'] for c in curves) < .035:
        return 'repeat'
    left, centre, right = (c['depth'] for c in curves)
    if abs(left-right) > .050:
        return 'split'
    return dict(pair=[keys[i],keys[j]], scale=round(float(scale),4),
                relief=round(centre-(left+right)/2,5), strips=curves)

def evaluate():
    from collections import Counter
    groups = {b: {} for b in range(20)}
    for i, key in enumerate(keys):
        bays = np.where(counts(i) >= 7)[0]
        if not len(bays) or key == 'onion3':
            continue
        im = cv2.cvtColor(read(key),cv2.COLOR_BGR2GRAY)
        for b in bays:
            groups[b][i] = stripes(im, i, b)
    accepted, rejected = {}, {}
    for b, views in groups.items():
        reasons, hits = Counter(), []
        for i in views:
            for j in views:
                if i >= j:
                    continue
                r = trial(b, i, j, views)
                if isinstance(r,dict):
                    hits.append(r)
                else:
                    reasons[r or 'angle'] += 1
        accepted[b], rejected[b] = hits, dict(reasons)
        values = [r['relief'] for r in hits]
        print(b,len(views),len(values), round(float(np.median(values)),4) if hits else '-', dict(reasons))
    return dict(hits=accepted, excluded=rejected)

if __name__=='__main__':
    Path('relief.json').write_text(json.dumps(evaluate(),separators=(',',':'))+'\n')
