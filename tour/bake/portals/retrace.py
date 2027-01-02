"""Recompute the Edition 5 checks against the current browser geometry.

Requires Node, NumPy, g++, OpenMP and Embree 4. The output directory is
scratch space. Use --reuse to recheck an existing decode and ray trace.
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shlex
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
TOUR = HERE.parents[1]
ARCHIVE = TOUR.parent / 'studies' / 'entrances'
# Release hashes are for the browser decode and the 5.1 measurement release.
# The smaller geometry from the earlier entrance study has other triangle IDs.
GEOMETRY = {
    'positions': '8ff7ed991d7336a4a70befd24121a7b61efdc354691d235018c1d74fb1afaf1e',
    'triangles': '2d792cb4c5b0f823c34975eb73de2973c24bed9cb6839e33e59d55892a5b5227',
}
RECORDS = {
    'portico': ('portico', 'south-entrance.ply',
                '4b7180e438ca8fbf50b73b9ad12f81a20bbccfdd82020480518ce6e0e0810a7e',
                '092cf8f8cd456c74a2ba41e21901fce9dd1fdc0cd0d6f5786a8a406d5e453efb'),
    'eastface': ('study', 'edicule.ply',
                 'aac8b25ef3f1acfafa4ecb8974b40207d457423d9abd57303974cf0514e112c3',
                 'cc919ad9ead0ea4a4a7da9d6cd5d8f61ecb8cee20a8dec1640126cfbf33761af'),
    'lowdoor': ('inner', 'low-door.ply',
                '1b087eba56ade1884123d13306c41b2fd4776773e9d2476252dd88a93ed8f282',
                '06457d057c1e5e9d69fa5dca890a7b1bbe23fdc890cc27a0082263f71de5b3ec'),
}


def verify(file, expected):
    digest = sha256()
    with file.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    if digest.hexdigest() != expected:
        raise ValueError(f'{file} differs from the release ({digest.hexdigest()})')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--lowdoor', type=Path, default=ARCHIVE / 'lowdoor')
    parser.add_argument('--reuse', action='store_true')
    args = parser.parse_args()
    out = args.directory.resolve()
    out.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, REPORT=str(out), DATA_DIR=str(out / 'sources'),
               DECODED=str(out / 'visit'))

    def run(*command):
        subprocess.run(command, env=env, cwd=TOUR, check=True)

    if not args.reuse:
        run('node', HERE / 'decode.mjs', out)
        run(os.environ.get('CXX', 'g++'), '-std=c++17', '-O3', '-ffast-math', '-march=native', '-fopenmp',
            *shlex.split(os.getenv('CPPFLAGS', '')), 'bake/compare.cpp',
            *shlex.split(os.getenv('EMBREE_LIBS', '-lembree4')), '-o', out / 'compare')
    manifest = json.loads((out / 'visit.json').read_text())
    for name, suffix in [('positions', 'xyz'), ('triangles', 'faces')]:
        verify(out / f'visit.{suffix}', GEOMETRY[name])
        if manifest[name] != GEOMETRY[name]:
            raise ValueError('The decode manifest has a different geometry hash')
    for key, (folder, name, ply_digest, hits_digest) in RECORDS.items():
        source = args.lowdoor if key == 'lowdoor' else ARCHIVE / key
        target = out / 'sources' / folder / 'release'
        target.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / name, target / name)
        verify(target / name, ply_digest)
        if key == 'lowdoor':
            shutil.copyfile(source / 'retained.u8', target / 'retained.u8')
            verify(target / 'retained.u8',
                   '088de2dd8a30bea63e8d7a30816218fb6eec1fd50dced987e4bc386518a887f4')
        spec = json.loads((TOUR / 'src' / f'{key}.json').read_text())
        hits = out / f'{key}.hits'
        if not args.reuse:
            run(out / 'compare', target / name, hits,
                *map(str, spec['frameOriginInChurch'] + spec['ref']['centre']),
                *(['east'] if key != 'portico' else []))
        verify(hits, hits_digest)
        print(key, spec['total'], 'signed depths and face IDs match', flush=True)
    run(sys.executable, 'bake/validate.py', '--reuse')
    if json.loads((out / 'compare.json').read_text()) != json.loads(
            (TOUR / 'src/accuracy.json').read_text()):
        raise ValueError('The published regional comparisons changed')
    run('node', HERE / 'depth.mjs', out)


if __name__ == '__main__':
    main()
