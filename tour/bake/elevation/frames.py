"""Estimate picture frame positions in the eastern survey frame, metres.

Read retained image matches in unrotated source pixels. Keep the period
and photographer checks separate from the primary estimate. There is no
independent scale, no resurvey and no claim that the metalwork moved.
"""
import argparse
import csv
import json
from pathlib import Path
from math import sin, cos, radians
import numpy as np
from scipy.optimize import least_squares

here = Path(__file__).resolve().parent
archive = here.parents[2] / 'studies/entrances/eastface'
study = json.loads((archive / 'metadata.json').read_text())
cal = study['high']['calibrations']
sources = {k: (author, int(date[-4:])) for k, name, author, date, *_ in study['sources']}


def project(view, point):
    c = cal[view]
    a, b, z = np.matmul(point - np.asarray(c['centre']), np.array(c['R']).T).T
    f, cx, cy, k = c['params']
    f = (f / z) * (1 + k * (a*a + b*b) / (z*z))
    return np.stack([a * f + cx, b * f + cy], axis=-1)


def period(k):
    date = sources[k][1]
    return 'fit' if 2017 <= date <= 2019 else 'earlier' if date < 2017 else 'later'


def read():
    with (here / 'rims.tsv').open() as f:
        rows = [list(map(float, row)) for row in list(csv.reader(f, delimiter='\t'))[1:]]
    assert [k[0] for k in rows] == list(range(1, 14))
    positions = [dict() for _ in rows]
    with (here / 'matches.tsv').open() as f:
        for r in csv.DictReader(f, delimiter='\t'):
            key = r['view']
            d = cal[key]
            panel = positions[int(r['frame']) - 1]
            xy = np.array([float(r['u_px']), float(r['v_px'])])
            score = float(r['score'])
            assert 0 < xy[0] < d['width'] and 0 < xy[1] < d['height']
            assert key not in panel and .51 <= score <= 1.001
            panel[key] = (xy, score)
    assert sum(map(len, positions)) == 188
    return rows, positions


def basis(a):
    return np.array([[cos(a), -sin(a), 0.], [sin(a), cos(a), 0.]])


def centre(marks, seed):
    # Cauchy-like downweighting is avoided here so a small-baseline pair
    # cannot erase all the evidence provided by more oblique cameras.
    def residual(p):
        return np.concatenate([(project(k, p)-xy)*q**1.15 for k, (xy, q) in marks.items()])
    assert len(marks) >= 2
    result = least_squares(residual, seed, loss='soft_l1', f_scale=.84)
    assert result.success and np.linalg.matrix_rank(result.jac) == 3
    return result.x


def values(a, digits=7):
    return np.asarray(a).round(digits).tolist()


def distribution(seq):
    return values(np.percentile(seq, [50, 95, 100]), 4)


def estimate():
    rims, positions = read()
    records, totals = [], {k: [] for k in ['fit', 'earlier', 'later', 'excluded', 'release']}
    for j, ((number, x, y, w, h, angle), marks) in enumerate(zip(rims, positions)):
        a = (j - 6) * .1417
        # model/shrine.mjs, at t=1 in frame(), 3 mm ahead of its datum
        original = np.array([-.043 + 1.187*sin(a), 2.892 + 1.032*(cos(a)-1),
                             .166 + .025*cos(2*a) + .003])
        kept = {k: v for k, v in marks.items() if period(k) == 'fit'}
        earlier = {k: v for k, v in marks.items() if period(k) == 'earlier'}
        now = centre(kept, original)
        old = centre(earlier, original)
        groups = sorted({sources[k][0] for k in kept})
        without = {name: centre({k: v for k, v in kept.items() if sources[k][0] != name}, now)
                   for name in groups}
        displacement = max(np.linalg.norm(now - q) for q in without.values())
        # The matched template centre and the fitted ellipse centre differ.
        # Keep the measured difference fixed in each comparison.
        shift = np.array([x, y])/1000 @ basis(a)
        errors, obs = [], {}
        for key, (xy, score) in marks.items():
            measured = xy + project(key, now + shift) - project(key, now)
            kind = period(key)
            err = np.linalg.norm(project(key, now) - xy)
            totals[kind].append(err)
            prior = np.linalg.norm(project(key, original)-measured)
            entry = dict(mark=values(xy, 4), score=score, residual=round(err, 4),
                         corrected=values(measured, 4), released=round(prior, 4))
            if kind == 'fit':
                other = without[sources[key][0]]
                e = np.linalg.norm(project(key, other) - xy)
                totals['excluded'].append(e)
                totals['release'].append(prior)
                entry['excluded'] = round(e, 4)
                errors.append(err)
            obs[key] = entry
        axes = [w*.001, h*.001]
        assert .04 < axes[0] < axes[1] < .1
        records.append(dict(id=j+1, anchor=values(now), xyz=values(now+shift),
                            earlier=values(old+shift), original=values(original),
                            delta=values(shift), axes=values(axes),
                            angle=round(a+radians(angle), 7), nominal=round(a,7),
                            used=len(kept), groups=len(groups), median=round(np.median(errors), 5),
                            influence=round(displacement*1000, 3), views=obs))
    summary = {k: dict(count=len(v), pixels=distribution(v)) for k, v in totals.items()}
    eyes = {k: dict(year=sources[k][1], author=sources[k][0], role=period(k))
            for k in sorted(set().union(*positions))}
    return dict(frames=records, summary=summary, views=eyes)


def output(name, content, check):
    path = here / name
    if check:
        assert path.read_bytes() == content, name
    else:
        tmp = path.with_suffix(path.suffix + '.pending')
        tmp.write_bytes(content)
        tmp.replace(path)


def main(args):
    result = estimate()
    frames = result['frames']
    print(result['summary'])
    print('Maximum displacement on excluding one photographer in mm',
          [q['influence'] for q in frames])
    print('Span in metres', np.linalg.norm(np.subtract(frames[0]['xyz'], frames[-1]['xyz'])))
    print('Fitted cameras by panel', [q['used'] for q in frames])
    print('Photographers by panel', [q['groups'] for q in frames])
    data = (json.dumps(result, ensure_ascii=False, indent=1)+'\n').encode()
    output('frames.json', data, args.check)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    main(parser.parse_args())
