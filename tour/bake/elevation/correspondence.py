"""Join each atlas row to the two retained image fits and the browser surface.

The atlas is in church coordinates at millimetre precision. The retained
estimates are in an east-facing frame at the original depth precision.
The control camera and projection stay fixed, including at a missing hit.
"""
from pathlib import Path
import argparse
import gzip
from hashlib import sha256
import json
import numpy as np
from extract import camera, project

here = Path(__file__).resolve().parent
tour = here.parents[1]
source = tour.parent / 'studies/entrances/eastface'
spec = json.loads((tour / 'src/elevation/site.json').read_text())
study = json.loads((source / 'metadata.json').read_text())
accuracy = json.loads((tour / 'src/accuracy.json').read_text())['eastface']


def hashed(file, expected):
    data = file.read_bytes()
    assert sha256(data).hexdigest() == expected, file
    return data


def expand(index, z, solution):
    fit = study[solution]
    d = fit['scale']
    row, col = np.divmod(index, int(6.12 * d) + 1)
    assert row.max() < int(7.032 * d) + 1
    u, v = -3.06 + col / d, 6.975 - row / d
    x, y, h = camera(fit)['centre']
    return np.column_stack([u + (x - u) * z / h, v + (y - v) * z / h, z])


def matches():
    pairs = np.frombuffer(gzip.decompress((here / 'pairs.gz').read_bytes()),
                          dtype=[('A', '<u4'), ('B', '<u4'), ('z', '<f4')])
    ply = hashed(source / 'edicule.ply', 'aac8b25ef3f1acfafa4ecb8974b40207d457423d9abd57303974cf0514e112c3')
    data = np.frombuffer(ply.split(b'end_header\n', 1)[1], dtype='<3f4,3u1,<f4')
    p = data['f0']
    assert len(data) == len(pairs) == study['total']
    assert len(np.unique(pairs['A'])) == len(p)
    first = expand(pairs['A'], p[:, 2], 'high')
    assert np.max(np.abs(first - p)) < .000001
    other = expand(pairs['B'], pairs['z'], 'low')
    delta = np.linalg.norm(first - other, axis=1)
    assert delta.max() < .065 and abs(np.median(delta) - study['agreementMedian']) < 1.e-6
    def pixels(fit, xyz):
        q = camera(study[fit])
        return project(q, xyz) * (1280 / q['width'])
    uv = pixels('high', first)
    pixel_gap = np.linalg.norm(uv - pixels('low', other), axis=1)
    assert pixel_gap.max() < 4.8
    return data, pairs, first, other, uv, delta, pixel_gap


def atlas(data, error, present):
    n = len(data)
    target = 29800
    rng = np.random.default_rng(17120 + n)
    bounds = (np.arange(target + 1, dtype='i8') * n) // target
    mask = ~present
    mask[rng.integers(bounds[:-1], bounds[1:])] = True
    order = np.r_[np.where(mask)[0], np.where(~mask)[0]]
    rgb = data['f1'].astype('<u2')
    colour = ((rgb[:, 0] >> 3) << 11) | ((rgb[:, 1] >> 2) << 5) | (rgb[:, 2] >> 3)
    origin = np.array(study['frameOriginInChurch'])
    world = data['f0'] @ np.array(study['studyToChurch']).T + origin
    mm = np.rint((world - origin) * 1000)
    signed = np.where(present, np.rint(error * 10000), -32768)
    table = np.column_stack((mm, signed, colour, np.zeros(n))).astype('<i2')
    for block, take in zip(spec['clouds'], (mask, ~mask)):
        b = hashed(tour / 'dist' / block['path'], block['sha'])
        raw = np.frombuffer(gzip.decompress(b), dtype='<i2').reshape(6, block['n'])
        np.testing.assert_array_equal(np.cumsum(raw, axis=1, dtype='<i2').T, table[take])
    assert np.array_equal(np.sort(order), np.arange(n))
    return order


def geometry(directory):
    groups = json.loads((directory / 'visit.json').read_text())['groups']
    groups = [(int(s), int(s + n), p) for k, p, m, s, n, z in groups if k == 'edicule']
    assert all(b == c for (_, b, _), (c, _, _) in zip(groups, groups[1:]))
    start, stop = groups[0][0], groups[-1][1]
    assert stop - start == spec['faces']
    hits = hashed(directory / 'eastface.hits', 'cc919ad9ead0ea4a4a7da9d6cd5d8f61ecb8cee20a8dec1640126cfbf33761af')
    result = np.frombuffer(hits, dtype=[('Z', '<f4'), ('triangle', '<i4')])
    face = result['triangle']
    assert ~np.any((face != -1) & ((face < start) | (face >= stop)))
    assert len(result) == 64712 and np.count_nonzero(face == -1) == 254
    apron = sum(int(np.count_nonzero((face >= l) & (face < r))) for l, r, p in groups if p == 'apron')
    return result, start, apron


def summary(gaps, unit=1):
    return (np.percentile(gaps, [25, 50, 75, 95, 100]) * unit).round(4).tolist()


def build(directory, check=False):
    data, pairs, first, other, uv, distance, px = matches()
    result, start, apron = geometry(directory)
    face = result['triangle']
    valid = face >= 0
    dz = result['Z'] - data['f0'][:, 2]
    order = atlas(data, dz, valid)
    inverse = np.argsort(order)
    ids, repeats = np.unique(pairs['B'], return_counts=True)
    stats = dict(count=len(face), valid=int(valid.sum()), faces=len(np.unique(face[valid])),
                 offset=start, apron=apron, unique=len(ids), many=int(np.count_nonzero(repeats > 1)),
                 most=int(repeats.max()), shared=len(set(study['high']['calibrations']).intersection(
                     study['low']['calibrations'])), regions=[])
    u, v = uv.T
    for region, row in zip([['all', len(u), 0, 0, 0, 0, 0, 1280, 1707], *study['areas']], accuracy['rows'], strict=True):
        name, n, _, _, _, left, top, right, bottom = region
        m = (u >= left) & (u <= right) & (v >= top) & (v <= bottom)
        assert int(m.sum()) == n == row['total'] and name == row['region'], (name, m.sum(), n)
        yes = m & valid
        error = dz[yes]
        assert len(error) == row['pairs']
        assert abs(np.median(abs(error)) - row['median']) < .000001
        assert abs(np.percentile(abs(error), 95) - row['p95']) < .000001
        # A typical point around the middle of each window for the tour.
        candidates = np.flatnonzero(yes)
        du = ((u[candidates] - .5 * (left + right)) / (right - left))
        dv = ((v[candidates] - .5 * (top + bottom)) / (bottom - top))
        pick = candidates[np.argmin(du * du + dv * dv + abs(dz[candidates]) * .12)]
        stats['regions'].append(dict(name=name, box=[left, top, right, bottom], n=n, hits=len(error),
            unique=len(np.unique(pairs['B'][m])), shared=summary(px[m]), gap=summary(distance[m], 1000),
            model=summary(abs(error), 1000), signed=summary(error, 1000),
            pick=int(inverse[pick]), faces=len(np.unique(face[yes]))))
    # Grouping by the actual low grid index lets the reader identify repeated
    # samples and does not imply that the lower result is an independent survey.
    block = b''.join(np.asarray(values[order], dtype=dtype).tobytes() for values, dtype in [
        (pairs['A'], '<u4'), (pairs['B'], '<u4'), (first[:, 2], '<f4'),
        (other[:, 2], '<f4'), (face, '<i4'), (np.arange(len(order)), '<u2')])
    packet = gzip.compress(block, compresslevel=9, mtime=0)
    stats['sha'] = sha256(packet).hexdigest()
    stats['low'] = dict(centre=camera(study['low'])['centre'], scale=study['low']['scale'])
    stats['high'] = dict(centre=camera(study['high'])['centre'], scale=study['high']['scale'])
    for name, content in [('cells.gz', packet), ('cells.json', (json.dumps(stats, indent=1) + '\n').encode())]:
        if check:
            assert (here / name).read_bytes() == content
        else:
            (here / name).write_bytes(content)
    print(len(packet), 'bytes', stats['valid'], 'hits', stats['apron'], 'on apron', stats['faces'], 'faces',
          len(ids), 'lower cells, max multiplicity', stats['most'])
    print(stats['regions'][0])


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory', type=Path, help='Directory produced by portals/retrace.py')
    p.add_argument('--check', action='store_true')
    args = p.parse_args()
    build(args.directory, args.check)
