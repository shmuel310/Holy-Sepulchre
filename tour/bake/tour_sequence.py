"""Build a frame-accurate itinerary from visits.json and paths.json.

No Blender dependency. Timestamps are measured from the start of frame 1.
A stop is held for its reading or audio. Between stops, use a recorded camera
path if the viewer supplies one, otherwise cut. A cut never interpolates
between the unrelated positions on either side.
"""
import json
import math
import textwrap
from pathlib import Path


def load(root):
    def read(name):
        return json.loads((Path(root) / name).read_text(encoding='utf-8'))
    visits = read('visits.json')
    places = {s['id']: s for s in [visits['opening'], *visits['views']]}
    tours = {s['id']: s for s in visits['tours']}
    tracks = {frozenset([s['from'],s['to']]): s for s in read('paths.json')['tracks']}
    return places, tours, tracks


def pose(v, seated=False):
    p = v.get('seated', v) if seated else v
    return (*p['eye'], *p['quaternion'], p['fovY'])


def plan(root, names, seated=False, fps=24, visits=True):
    places, _, tracks = load(root)
    if not names or fps < 1:
        raise ValueError('Empty itinerary or invalid frame rate')
    frames, keys, cuts, stops, captions = {}, [], [], [], []
    now = 1
    for j, name in enumerate(names):
        v = places[name]
        frames[now] = pose(v, seated)
        if visits:
            finish = now + max(1, math.ceil(v['seconds'] * fps))
            stops.append((now, finish, v))
            lines = v['captions']
            for i, cue in enumerate(lines):
                start = now + round(cue['time'] * fps)
                end = finish if i+1 == len(lines) else now + round(lines[i+1]['time'] * fps)
                if not now <= start < end <= finish:
                    raise ValueError('Invalid caption timing at ' + name)
                captions.append((start, end, cue['line']))
            frames[finish-1] = pose(v, seated)
            now = finish-1
        if j+1 == len(names):
            break
        dest = names[j+1]
        route = tracks.get(frozenset((name, dest)))
        if route is None:
            if not visits:
                raise ValueError('Choose a connected pair in paths.json')
            now += 1
            cuts.append(now)
            continue
        path = route.get('seated', route) if seated else route
        duration = path['seconds']
        span = max(1, round(duration * fps))
        rev = route['to'] == name
        for row in path['samples'][1:-1]:
            t = 1 - row[0]/duration if rev else row[0]/duration
            frames[round(now + t*span, 5)] = tuple(row[1:])
        now += span
    # Adjacent samples must represent rotations on the same side of the
    # unit quaternion sphere, especially at the end of a reversed track.
    previous = None
    for frame, row in sorted(frames.items()):
        if previous is not None and sum(a*b for a,b in zip(previous, row[3:7])) < 0:
            row = (*row[:3], *(-v for v in row[3:7]), row[7])
        previous = row[3:7]
        keys.append((frame,row))
    return dict(fps=fps, last=now, keys=keys, cuts=cuts, stops=stops, captions=captions)


def srt(timeline):
    def time(frame):
        s, ms = divmod(round((frame-1)*1000/timeline['fps']), 1000)
        m, s = divmod(s, 60)
        h, m = divmod(m, 60)
        return f'{h:02}:{m:02}:{s:02},{ms:03}'
    return ''.join(f'{i+1}\n{time(a)} --> {time(b)}\n{textwrap.fill(t,52,break_long_words=False,break_on_hyphens=False)}\n\n'
                   for i,(a,b,t) in enumerate(timeline['captions']))


def check(root):
    places, tours, tracks = load(root)
    for v in places.values():
        if v.get('audio'):
            assert (Path(root)/v['audio']).is_file(), v['audio']
        if 'captions' in v:
            assert v['spoken']==' '.join(c['line'] for c in v['captions'])
    for track in tracks.values():
        for low in (False, True):
            path = track.get('seated',track) if low else track
            rows = path['samples']
            assert rows[0][0]==0 and abs(rows[-1][0]-path['seconds']) < 1e-6
            for k, row in [('from',rows[0]), ('to',rows[-1])]:
                expected = pose(places[track[k]],low)
                assert math.dist(expected[:3],row[1:4]) < 1e-5
                assert abs(expected[7]-row[8]) < 1e-5
                assert 1-abs(sum(q*z for q,z in zip(expected[3:7],row[4:8]))) < 1e-6
            for a,b in zip(rows,rows[1:]):
                assert 0 < b[0]-a[0] <= .083334 and all(map(math.isfinite,b))
                assert abs(math.hypot(*b[4:8])-1) < 1e-6 and 1 < b[8] < 179
    covered=set()
    for tid,tour in tours.items():
        covered.update(tour['stops'])
        for low in (False, True):
            tt = plan(root,tour['stops'],low)
            ks = dict(tt['keys'])
            end = 0
            for a,b,v in tt['stops']:
                for fr in [a,b-1]:
                    assert ks[fr][:3]==pose(v,low)[:3] and ks[fr][-1]==v['fovY']
            for a,b,t in tt['captions']:
                assert t and end <= a < b <= tt['last']+1
                end = b
            assert tt['last']==end-1
            assert len(tt['captions'])==sum(len(places[k]['captions']) for k in tour['stops'])
            assert all(f in ks and f-1 in ks for f in tt['cuts'])
            for (f1,v1),(f2,v2) in zip(tt['keys'],tt['keys'][1:]):
                assert f1<f2 and sum(x*y for x,y in zip(v1[3:7],v2[3:7]))>=-1e-6
            if not low:
                print(tid,len(tt['stops']),'stops,',len(tt['cuts']),'cuts,',
                      len(tt['captions']),'captions,',tt['last'],'frames')
    print(len(tracks),'camera paths and',len(covered),'distinct guided stops verified')


if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--metadata',type=Path,default=Path(__file__).resolve().parent)
    parser.add_argument('--tour',help='Supply a route ID to write its subtitles.')
    parser.add_argument('--seated',action='store_true')
    parser.add_argument('--srt',type=Path,help='New output path for the subtitle file.')
    args=parser.parse_args()
    if not args.tour:
        if args.srt:parser.error('Choose a tour with --tour')
        check(args.metadata)
    else:
        _, journeys, _ = load(args.metadata)
        if args.tour not in journeys or not args.srt:
            parser.error('Specify --srt and --tour with one of '+', '.join(journeys))
        timeline = plan(args.metadata, journeys[args.tour]['stops'],args.seated)
        with args.srt.open('x', encoding='utf-8') as f:
            f.write(srt(timeline))
        print(args.srt,len(timeline['captions']),'captions,',timeline['last'],'frames')
