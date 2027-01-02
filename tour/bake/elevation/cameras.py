"""Register the eastern face of the Edicule in the complete church model."""
from pathlib import Path
from hashlib import sha256
import sys
import argparse
import csv
import json
from io import BytesIO
import numpy as np
from PIL import Image

here = Path(__file__).resolve().parent
root = here.parents[2]
archive = root / 'studies/entrances/eastface'
sys.path.insert(0, str(root / 'atlas/rotunda'))
import render_cameras
import geometry

# key, solution, scale divisor, plate title, exposure
choices = [
    ('fac161', 'high', 2, 'The entrance', 1.13),
    ('fac46', 'high', 2, 'From the south', 1.15),
    ('fac43', 'high', 4, 'Lamps and silverwork', 1.16),
    ('fac31', 'high', 4, 'Above the canopy', 1.13),
    ('fac109', 'high', 1, 'The hanging lamps', 1.14),
    ('fac50', 'high', 1, 'From the north', 1.15),
    ('fac163', 'low', 1, 'The marble in 2008', 1.16),
]


def poses():
    study = json.loads((archive / 'metadata.json').read_text())
    shift = np.array(study['frameOriginInChurch'])
    M = np.array(study['studyToChurch'])
    assert np.array_equal(M @ M.T, np.eye(3))
    with (archive / 'sources.tsv').open(encoding='utf8') as f:
        rows = {(r['pass'], r['key']): r for r in csv.DictReader(f, delimiter='\t')}
    for key, label, scale, name, ev in choices:
        src = rows[label, key]
        fit = study[label]['calibrations'][key]
        w, h = fit['width'], fit['height']
        assert [w, h] == [int(src['width']), int(src['height'])]
        f, cx, cy, k = fit['params']
        centre = shift + M @ fit['centre']
        rot = np.array(fit['R']) @ M.T
        clockwise = key == 'fac46'
        if clockwise:
            # EXIF orientation 6. Use continuous edge coordinates on both axes.
            rot = np.array([[0, -1, 0], [1, 0, 0], [0, 0, 1]]) @ rot
            cx, cy = h - cy, cx
            w, h = h, w
        assert max(w % scale, h % scale) == 0
        assert abs(centre[0] - 3.258 - fit['centre'][2]) < 1.e-8
        assert np.max(abs(rot @ rot.T - np.eye(3))) < 1.e-8
        assert abs(np.linalg.det(rot) - 1.) < 1.e-8
        numbers = [w // scale, h // scale, *centre, *rot.flatten(),
                   f / scale, cx / scale, cy / scale, k, ev]
        record = dict(name=name, fit=label, clockwise=clockwise, divisor=scale,
                      width=numbers[0], height=numbers[1], sourceWidth=fit['width'],
                      sourceHeight=fit['height'], title=src['filename'], author=src['author'],
                      date=src['date'], href=src['description URL'], terms=src['terms'],
                      licence=src['license URL'], original=src['SHA256'], download=src['image URL'])
        yield key, numbers, record


def photograph(key, info, inputs):
    paths = [inputs / p / (key + '.jpg') for p in ['hi', 'study', '']]
    origin = next((p for p in paths if p.is_file() and
                   sha256(p.read_bytes()).hexdigest() == info['original']), None)
    assert origin, (key, info['original'])
    image = Image.open(origin)
    assert image.size == (info['sourceWidth'], info['sourceHeight'])
    if info['clockwise']:
        assert image.getexif()[274] == 6
        image = image.transpose(Image.Transpose.ROTATE_270)
    else:
        assert image.getexif().get(274, 1) == 1
    if info['divisor'] == 1 and not info['clockwise']:
        return origin.read_bytes()
    b = BytesIO()
    image.convert('RGB').resize((info['width'], info['height']), Image.Resampling.LANCZOS).save(
        b, 'JPEG', quality=96, subsampling=0, optimize=True)
    return b.getvalue()


def build(args):
    def save(path, data):
        if args.check:
            assert path.read_bytes() == data, path
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            tmp = path.with_suffix(path.suffix + '.pending')
            tmp.write_bytes(data)
            tmp.replace(path)

    def dump(name, data):
        save(args.directory / (name + '.json'),
             (json.dumps(data, ensure_ascii=False, indent=1) + '\n').encode())

    table = list(poses())
    sources = {k: v for k, _, v in table}
    file = args.directory / 'cameras.txt'
    save(file, ''.join(key + ' ' + ' '.join(format(float(num), '.13g') for num in numbers) + '\n'
                       for key, numbers, info in table).encode())
    dump('sources', sources)
    if args.photos:
        assert args.out
        for key, numbers, info in table:
            data = photograph(key, info, args.photos)
            save(args.out / (key + '.jpg'), data)
            print(key, len(data), 'bytes', info['author'])
    output, lens = [], {}
    for camera, radial in render_cameras.cameras(file):
        key = camera[0]
        camera[2] = 'Edicule · ' + sources[key]['name']
        camera[3] = 'East elevation camera registration'
        output.append(camera)
        lens[key] = radial
    dump('rt-cameras', output)
    dump('rt-radial', lens)
    if args.source:
        assert args.out and not args.check
        args.out = args.out / 'surfaces'
        geometry.main(args, geometry.load_cameras(file))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--directory', type=Path, default=here)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--source', type=Path, help='Raw geometry.cpp output')
    ap.add_argument('--out', type=Path, help='Registered images and surface maps')
    ap.add_argument('--photos', type=Path, help='Directory with original camera images')
    build(ap.parse_args())
