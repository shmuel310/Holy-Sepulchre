#!/usr/bin/env python3
"""Attach the full project attribution from a verified tour export.

Never re-encode the image. Removing the four inserted PNG chunks must
recover the original renderer file byte for byte.
"""
from pathlib import Path
import binascii
import gzip
import hashlib
import json
import struct

HERE = Path(__file__).resolve().parent
TOUR = HERE.parents[1]
SIGNATURE = b'\x89PNG\r\n\x1a\n'
SOURCE = 'c90dce831b957751f31e25ffa7a3c267119493b6564cf3903ce659809d0834ea'
PRINTS = ('roofscape', 'edicule')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def dimensions(raw):
    require(raw.startswith(SIGNATURE) and raw[8:16] == b'\0\0\0\rIHDR'
            and raw[-8:-4] == b'IEND', 'Expected a PNG')
    return list(struct.unpack_from('>II', raw, 16))


def chunks(raw):
    dimensions(raw)
    at = 8
    while at < len(raw):
        length, = struct.unpack_from('>I', raw, at)
        stop = at + 8 + length
        require(stop + 4 <= len(raw), 'Truncated PNG chunk')
        kind = raw[at + 4:at + 8]
        crc, = struct.unpack_from('>I', raw, stop)
        require(binascii.crc32(raw[at + 4:stop]) == crc, 'PNG chunk checksum')
        yield kind, raw[at + 8:stop], stop + 4
        at = stop + 4


def text(name, words):
    body = b'iTXt' + name.encode('ascii') + bytes(5) + words.encode('utf-8')
    return struct.pack('>I', len(body) - 4) + body + struct.pack('>I', binascii.crc32(body))


def source_text(raw):
    for kind, payload, _ in chunks(raw):
        if kind == b'iTXt' and payload.startswith(b'Source' + bytes(5)):
            require(digest(payload[11:]) == SOURCE, 'Unrecognised source list')
            return payload[11:].decode('utf-8')
    raise ValueError('Choose domes-4k.png or a PNG saved by the tour with project credits')


def check_run(record, data):
    key = record['id']
    require(key in PRINTS, 'No print camera ' + key)
    entry = next(row for row in read(TOUR / 'src/proofs.json') if row[0] == key)
    require(record['mode'] == 'cpu-4k' and record['title'] == entry[2]
            and record['camera'] == dict(entry[4], id=key, mood=entry[1]), 'Reference camera mismatch')
    worker = gzip.decompress((data / 'rt/print.bin').read_bytes())
    require(digest(worker) == record['script'], 'Unexpected print worker')
    require(digest((data / 'rt/studio.bin').read_bytes()) == record['portable'], 'Unexpected WASM module')
    require(record['level'] == dict(mode='cpu', strips=True, long=3840, pixels=11059200,
            tilePixels=1250000, count=16, side=1024, budget=460000, extra=385000,
            packets=3, lights=72, texels=12800000, normals=True, skySize=2048, reflected=True),
            'Expected the full CPU preset with second bounce')
    run = record['result']
    require(record['dimensions'] == [3840, 2560] and run['phase'] == 'complete'
            and run['frames'] == 16 and run['bands'] == 8 and run['rows'] == 2588
            and run['capacity'] == 3840 * 324 and 0 < run['faces'] <= 460000
            and 0 < run['bytes'] <= 225 * 1024**2, 'Unexpected or incomplete print')


def metadata(record, credits):
    view = dict(record['camera'])
    view.update(name=record['title'], lighting=('Daylight', 'Low sun', 'Lamplight')[view['mood']],
                width=record['dimensions'][0], height=record['dimensions'][1],
                renderer='ThreeRT compact · CPU 4K', samples=record['result']['frames'],
                transport=dict(name='Second bounce', maxBounces=2, contact=True),
                faces=record['result']['faces'], worker=record['script'], portable=record['portable'],
                exposure=view['adjust'], sourcePixels=record['outputHash'])
    view['orientation'] = view.pop('quat')
    return (text('Title', record['title'] + ' · Church of the Holy Sepulchre · Jerusalem')
            + text('Description', 'Digital reconstruction. ' +
                   json.dumps(view, ensure_ascii=False, separators=(',', ':')))
            + text('Source', credits)
            + text('Software', 'Sacred Atlas · ThreeRT compact (Meshy LLC, MIT) · CPU'))


def check_image(record, image):
    require(record['distributed'] == dict(bytes=len(image), sha256=digest(image)), 'Different print')
    require(dimensions(image) == record['dimensions'], 'Wrong size')
    parts = list(chunks(image))
    require([k for k, _, _ in parts[1:5]] == [b'iTXt'] * 4, 'Missing labels')
    stop = parts[4][2]
    require(metadata(record, source_text(image)) == image[33:stop], 'Camera or credit details changed')
    require(digest(image[:33] + image[stop:]) == record['outputHash'], 'Original PNG changed')


def verify_prints(data, folder=None):
    for key in PRINTS:
        record = read(HERE.parent / 'reflected/results' / (key + '-4k.json'))
        require(record['id'] == key, 'Camera key mismatch')
        check_run(record, data)
        if folder:
            check_image(record, (folder / (key + '-4k.png')).read_bytes())
        print(key, 'CPU print checked, 16 passes over eight strips', 'including PNG' if folder else '')


def label(folder, source, dest):
    record = read(folder / 'report.json')
    check_run(record, TOUR / 'dist/data')
    raster = (folder / 'plate.png').read_bytes()
    require(digest(raster) == record['outputHash'], 'Renderer file changed')
    credits = source_text(source.read_bytes())
    image = raster[:33] + metadata(record, credits) + raster[33:]
    record['distributed'] = dict(bytes=len(image), sha256=digest(image))
    check_image(record, image)
    dest.mkdir(exist_ok=True, parents=True)
    file = dest / (record['id'] + '-4k.png')
    with file.open('xb') as target:
        target.write(image)
    check_image(record, file.read_bytes())
    with file.with_suffix('.json').open('x', encoding='utf-8') as target:
        json.dump(record, target, ensure_ascii=False, indent=2)
        target.write('\n')
    print(file, record['distributed'])


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('render', type=Path, help='Folder with plate.png and report.json')
    parser.add_argument('source', type=Path, help='Credited Version 5.1 PNG, for example domes-4k.png')
    parser.add_argument('dest', type=Path, help='New directory for the print and its record')
    args = parser.parse_args()
    label(args.render, args.source, args.dest)
