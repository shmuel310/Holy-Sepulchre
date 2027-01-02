"""Recover the original two photographic estimates in published point order.

The camera solutions overlap. The separation is conditional on selection
and cannot stand in for survey uncertainty. Keep repeated low samples.
"""
from pathlib import Path
from hashlib import sha256
import json
import argparse
import gzip
import numpy as np
from scipy.ndimage import median_filter, uniform_filter
from scipy.spatial import cKDTree


def camera(fit):
    return fit['calibrations'][fit['reference']]


def project(c, points):
    p = (points - c['centre']) @ np.array(c['R']).T
    xy = p[:, :2] / p[:, 2:]
    f, u, v, k = c['params']
    return xy * (f * (1 + k * (xy * xy).sum(1, keepdims=True))) + [u, v]


def surface(fit, filename):
    z, score, support, curve, d, dd, _, inside = np.load(filename)
    keep = ((inside > 0) & (score > .071) & (support >= 2) &
            (d > .011) & (dd > .019) & (curve > 1.1))
    keep &= np.abs(median_filter(z, 3) - z) < .031
    keep &= uniform_filter(1. * keep, 5) > .32
    c = camera(fit)
    density = fit['scale']
    row, col = np.where(keep)
    x, y, w = -3.06 + col / density, 6.975 - row / density, z[keep]
    a, b, h = c['centre']
    X = np.column_stack((x + (a - x) * w / h, y + (b - y) * w / h, w))
    uv = project(c, X) * (1280 / c['width'])
    u, v = uv.T
    # Exclusions used by the original multi-view sweep
    m = (u > 124) & (u < 1188) & (v > 10) & (v < 1222) & (w > -.671)
    m &= ~(((u < 498) | (u > 820)) & (v < 80))
    m &= ~(((u < 254) | (u > 1027)) & (v > 808))
    m &= ~(((u < 475) | (u > 821)) & (v > 1049))
    m &= ~((v > 895) & (u > 572) & (u < 721))
    m &= ~((((u > 188) & (u < 255)) | ((u > 1033) & (u < 1093))) & (v < 840))
    return X[m], uv[m], np.flatnonzero(keep)[m], (d[keep][m] > .014) & (score[keep][m] > .081)


def match(study, trials):
    def gather(fit):
        filename = trials / fit / 'peaks.npy'
        print(fit, sha256(filename.read_bytes()).hexdigest())
        return surface(study[fit], filename)
    X, P, I, strong = gather('high')
    A, R, J, _ = gather('low')
    distance, j = cKDTree(R).query(P)
    m = strong & (distance < 4.8) & (np.linalg.norm(X - A[j], axis=1) < .065)
    u, v = P.T
    m &= (v > 29) & (v < 1191) & (X[:, 1] < 6.501) & (X[:, 2] < .876)
    m &= ~((v > 541) & (((u > 310) & (u < 389)) | ((u > 899) & (u < 993))))
    m &= ~(((u < 397) & (v > 841)) | ((u > 900) & (v > 829)))
    m &= ~(((u < 205) | (u > 1079)) & (v < 975))
    m &= ~((v > 934) & (abs(u - 645) < 87))
    q = np.where(m)[0]
    q = q[np.argsort(v[q] + u[q] * .000015)]
    return X[q], I[q], A[j[q]], J[j[q]]


def paired(study, trials, source, out):
    X, I, A, J = match(study, trials)
    raw = (source / 'edicule.ply').read_bytes().split(b'end_header\n', 1)[1]
    points = np.frombuffer(raw, dtype='<3f4,3u1,<f4')['f0']
    assert len(X) == len(points) == study['total'], len(X)
    print('point error', np.percentile(np.linalg.norm(X - points, axis=1), [50, 99, 100]))
    assert np.max(np.abs(X - points)) < .000001
    sep = np.linalg.norm(X - A, axis=1)
    print('two sweeps', len(X), len(np.unique(J)), np.percentile(sep, [0, 25, 50, 75, 95, 100]))
    assert abs(np.median(sep) - study['agreementMedian']) < 1e-6
    # Preserve original lower-resolution cell numbers and single-precision Z.
    data = np.rec.fromarrays([I, J, A[:, 2]], dtype='<u4,<u4,<f4')
    (out / 'pairs.gz').write_bytes(gzip.compress(data.tobytes(), compresslevel=9, mtime=0))


def sparse(fit, folder):
    """Recover one similarity from all archived poses. Preserve track IDs."""
    import pycolmap
    import struct
    from scipy.spatial.transform import Rotation
    model = pycolmap.Reconstruction(folder)
    cameras = fit['calibrations']
    names = list(cameras)
    images = {Path(im.name).stem: im for im in model.images.values()}
    assert set(images) == set(names)
    local, metric, rotations = [], [], []
    for name in names:
        c, im = cameras[name], images[name]
        assert (im.camera.width, im.camera.height) == (c['width'], c['height'])
        assert np.max(abs(im.camera.params - c['params'])) < 1e-8
        local.append(im.projection_center())
        metric.append(c['centre'])
        rotations.append(im.cam_from_world().rotation.matrix().T @ c['R'])
    D = Rotation.from_matrix(np.array(rotations)).mean().as_matrix()
    assert np.max(abs(D - rotations)) < 1e-8
    rot = (local - np.mean(local, axis=0)) @ D
    target = metric - np.mean(metric, axis=0)
    scale = np.sum(rot * target) / np.sum(rot * rot)
    offset = np.mean(metric, axis=0) - np.mean(local, axis=0) @ D * scale
    assert scale > 0 and np.max(abs(rot * scale - target)) < 1e-8
    pts = sorted(model.point3D_ids())
    packet = bytearray(struct.pack('<4sIII', b'EEF1', len(names), len(pts), fit['observations']))
    packet.extend(bytes([len(name) for name in names]))
    packet.extend(''.join(names).encode('ascii'))
    projected, distances = [], []
    for i in pts:
        point = model.point3D(i)
        p = point.xyz @ D * scale + offset
        elements = point.track.elements
        packet.extend(struct.pack('<I3d3BfB', i, *p, *point.color, point.error, len(elements)))
        errors = []
        for e in elements:
            im = model.images[e.image_id]
            key = Path(im.name).stem
            source = im.points2D[e.point2D_idx]
            assert source.point3D_id == i
            uv = source.xy
            calc = project(cameras[key], p.reshape(1, 3))[0]
            delta = np.linalg.norm(uv - calc)
            errors.append(delta)
            projected.append(delta)
            packet.extend(struct.pack('<BI2f', names.index(key), e.point2D_idx, *uv))
        distances.append(np.mean(errors) - point.error)
    assert len(pts) == fit['sparse'] and len(projected) == fit['observations']
    print(folder.name, len(pts), len(projected), np.percentile(projected, [50, 95, 100]), max(abs(np.array(distances))))
    assert max(abs(np.array(distances))) < 1.e-4
    return gzip.compress(bytes(packet), compresslevel=9, mtime=0)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('study', type=Path, help='original SfM and trials directory')
    parser.add_argument('source', type=Path, help='studies/entrances/eastface')
    parser.add_argument('--out', type=Path, default=Path(__file__).resolve().parent)
    args = parser.parse_args()
    study = json.loads((args.source / 'metadata.json').read_text())
    paired(study, args.study / 'trials', args.source, args.out)
    for name, path in [('high', 'facehi-pilot/0'), ('low', 'front-pilot/1')]:
        (args.out / (name + '.gz')).write_bytes(sparse(study[name], args.study / path))
