"""Check the five field routes against their timed captions and model points.

Run from the project root. ENGINE may be chromium, firefox or webkit.
Set EXHAUSTIVE=1 for every detail and every photograph, or LIVE=1 for 3D.
"""
from pathlib import Path
import json, os, subprocess
from entry4 import production
from views import browser, sync_playwright

engine = os.getenv('ENGINE', 'chromium')
live = bool(os.getenv('LIVE'))
all_photos = bool(os.getenv('EXHAUSTIVE'))
out = Path(os.environ['OUT']) if os.getenv('SAVE_READINGS') else None
if out:
    out.mkdir(parents=True, exist_ok=True)
spec = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {tours,stops,readingTimes,narrated} from './tour/src/stops.mjs'
import {cues} from './tour/src/cues.mjs'
import {readFileSync as read} from 'node:fs'
const load=k=>JSON.parse(read('tour/src/'+k+'.json'))
const notes=load('details'),photos=load('photos')
const routes=tours.filter(t=>t.short)
const places=Object.fromEntries(stops.map(({id,title,fieldGuide,reading,text})=>[id,{
  title,fieldGuide,reading,text,lines:cues[id],
  details:notes[id].map(d=>({...d,caption:photos[d.source]?.title}))
}]))
console.log(JSON.stringify({routes,places,counts:[tours.length,stops.length,
 new Set(tours.flatMap(t=>t.stops)).size,narrated.length,Object.keys(readingTimes).length,
 Object.values(notes).flat().length]}))
"""]))
assert spec['counts'] == [16, 134, 134, 33, 101, 397], spec['counts']
places = spec['places']
fields = {k for k, v in places.items() if v.get('fieldGuide')}
assert len(fields) == 32
assert [t['id'] for t in spec['routes']] == ['golgotha', 'witnesses', 'choir', 'inlays', 'terraces']
assert {k for t in spec['routes'] for k in t['stops'] if k in fields} == fields
assert all(len(places[k]['details']) == 3 for k in fields)
errors = []

def setup(b, url, width, height):
    p = b.new_page(viewport={'width': width, 'height': height}, has_touch=width < 900)
    p.set_default_timeout(30000 if live else 12500)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    def local(route):
        req = route.request.url
        if req.startswith((url, 'blob:', 'data:')):
            route.continue_()
        else:
            errors.append('outside request ' + req)
            route.abort()
    p.route('**/*', local)
    return p

def capture(p, name):
    if out:
        p.screenshot(path=out/(engine + '-' + name + '.jpg'), quality=88)

def bounded(p, selectors):
    result = p.evaluate("""selectors=>selectors.flatMap(s=>{
        const e=document.querySelector(s),r=e?.getBoundingClientRect()
        if(!r||!r.width||r.left<-.6||r.top<-.6||r.right>innerWidth+1||r.bottom>innerHeight+1||
           s==='#captions'&&e.scrollWidth>e.clientWidth+2||
           e.matches('button')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return [[s,r?.toJSON(),e?.scrollWidth]]
        return []
    })""", selectors)
    assert not result, (p.url, p.viewport_size, result)

def select(p, tour):
    k = tour['id']
    card = p.locator('.route-card[data-tour="'+k+'"]')
    assert p.locator('.route-card').count() == 16
    assert ('reading' if tour['textOnly'] else 'Audio and text') in card.text_content()
    card.click()
    assert p.locator('.itinerary').evaluate_all('a=>a.map(b=>b.dataset.visit)') == tour['stops']
    assert p.locator('.itinerary .duration').all_text_contents().count('Read') == sum(
        bool(places[key].get('reading')) for key in tour['stops'])
    p.locator('[data-start="'+k+'"]').click()

def arrived(p, tour, key):
    p.wait_for_function("""([id,route])=>window.atlas?.context.active===id&&
        atlas.context.tour===route&&atlas.guide.key===id&&!atlas.ctrl.locked""",
        arg=[key, tour['id']])
    assert '#'+key+'?tour='+tour['id'] in p.url, p.url
    p.locator('#narrate').wait_for()
    assert p.locator('#now h2').text_content() == places[key]['title']
    if key in fields:
        p.locator('#captions').wait_for()
        assert p.locator('.reading-tag').text_content() == 'Text'
        bounded(p, ['#now', '#captions', '#narrate', '#inspect'])

def inspect(p, key, index, source):
    d = places[key]['details'][index]
    frame = p.locator('.detail-frame img')
    frame.wait_for()
    assert frame.get_attribute('alt') == d['name']+' in the reconstruction'
    frame.evaluate('m=>m.decode()')
    assert p.locator('.detail-note p').text_content() == d['text']
    assert p.locator('.detail-source').get_attribute('data-image') == d['source']
    assert not p.evaluate('atlas.guide.playing')
    if source:
        p.locator('.detail-source').click()
        img = p.locator('.lightbox figure img')
        img.wait_for()
        assert img.get_attribute('alt') == d['caption']
        img.evaluate('m=>m.decode()')
        p.locator('.photo-bar [data-detail]').click()
        frame.wait_for()
        assert frame.get_attribute('alt') == d['name']+' in the reconstruction'

def details(p, key, deep):
    data = places[key]
    p.locator('#now [data-go=script]').click()
    lines = p.locator('#modal [data-line]')
    assert lines.count() == 3
    assert p.locator('#modal .detail-links [data-detail]').count() == 3
    assert data['text'] in p.locator('#modal').text_content()
    for j, row in enumerate(data['lines']):
        a = lines.nth(j)
        assert row['line'] in a.text_content()
        assert float(a.get_attribute('data-line')) == row['time']
        if j:
            assert '&at='+str(row['time']) in a.get_attribute('href')
    lines.nth(1).click()
    p.wait_for_function("line=>document.querySelector('#captions').textContent===line",
                        arg=data['lines'][1]['line'])
    p.locator('#inspect').click()
    inspect(p, key, 1, deep)
    if deep:
        for j in [0,1,2]:
            p.locator('.detail-pagination [data-detail="'+str(j)+'"]').click()
            inspect(p, key, j, j != 1)
        if key in ('cupola','crucifix','eagle-inlay'):
            capture(p, key+'-detail')
    p.locator('.detail-foot [data-go=close]').click()
    p.locator('#modal').wait_for(state='hidden')

def panorama(p, tour, key):
    p.keyboard.press('v')
    p.locator('.sphere.pan-ready[data-id="'+key+'"][data-route="'+tour['id']+'"]').wait_for()
    head = p.locator('.pan-top .eyebrow').text_content()
    assert tour['short'] in head and 'undefined' not in head, head
    p.locator('[data-pan=listen]').click()
    p.locator('.pan-speech:visible').wait_for()
    assert p.locator('.pan-speech').text_content() == places[key]['lines'][0]['line']
    p.locator('[data-pan=listen]').click()
    p.locator('[data-pan=about]').click()
    assert p.locator('[data-pan=target]').count() == 3
    p.locator('[data-pan=target]').last.click()
    p.locator('.pan-pin').wait_for()
    if tour['id']=='terraces':
        capture(p, 'pano-'+str(p.viewport_size['width']))
    p.keyboard.press('Escape')
    if p.locator('.sphere').is_visible():
        p.keyboard.press('Escape')
    p.locator('.sphere').wait_for(state='hidden')
    arrived(p, tour, key)

def automatic(p, url):
    t = spec['routes'][0]
    k = t['stops'][0]
    at = places[k]['lines'][-1]
    p.goto(url+'#'+k+'?tour='+t['id']+'&at='+str(at['time']))
    arrived(p, t, k)
    assert p.locator('#captions').text_content() == at['line']
    assert not p.evaluate('atlas.guide.playing')
    p.keyboard.press('i')
    inspect(p,k,2,False)
    p.keyboard.press('Escape')
    p.locator('#toggleAuto').click()
    p.locator('#narrate').click()
    p.wait_for_function('atlas.guide.playing && atlas.guide.reading')
    p.evaluate('atlas.guide.seek(atlas.guide.duration-.18)')
    arrived(p,t,'calvary')
    p.wait_for_function('atlas.guide.playing&&!atlas.guide.reading&&atlas.guide.element.currentTime>0.12')
    p.evaluate('atlas.guide.seek(atlas.guide.duration-.18)')
    arrived(p,t,'calvary-vault')
    p.wait_for_function('atlas.guide.playing && atlas.guide.reading')
    assert p.evaluate('atlas.guide.element.paused')
    p.locator('#toggleAuto').click()
    p.locator('#narrate').click()
    assert not p.evaluate('atlas.guide.playing')
    p.keyboard.press(']')
    arrived(p,t,'prothesis')
    p.keyboard.press('[')
    arrived(p,t,'calvary-vault')
    print('Reading links, keyboard and autoplay across recording boundaries passed',flush=True)
    p.close()

def exercise(p, url, size):
    p.goto(url+'#tours', wait_until='domcontentloaded')
    p.locator('.route-card').first.wait_for()
    for t in spec['routes']:
        select(p, t)
        for i, key in enumerate(t['stops']):
            if i:
                p.locator('#now [data-go=next]').click()
            arrived(p, t, key)
            if key in fields:
                if not i:
                    capture(p, size+'-'+t['id'])
                    panorama(p, t, key)
                if size == 'wide' or not i:
                    details(p, key, all_photos or not i)
            else:
                assert p.locator('#toggleCC').is_visible()
        p.locator('#now [data-go=next]').click()
        p.locator('#modal [data-go=routes]').click()
        print(size, t['id'], len(t['stops']), 'stops', flush=True)
    p.close()

with production() as base, sync_playwright() as pw:
    if engine == 'chromium' and live:
        b = browser(pw)
    else:
        opts = {}
        if engine == 'chromium':
            opts.update(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
                        args=['--disable-gpu','--disable-webgl'])
        if engine == 'webkit' and os.getenv('PLAYWRIGHT_WEBKIT'):
            opts['executable_path'] = os.environ['PLAYWRIGHT_WEBKIT']
        b = getattr(pw,engine).launch(**opts)
    url = base + ('?portable&eco&reduced' if live else '?stills&reduced')
    try:
        sizes = [(1350,888,'wide'),(375,812,'narrow'),(767,362,'short')]
        if live or os.getenv('SMALL'):
            sizes = sizes[:1]
        for w,h,name in sizes:
            page = setup(b,base,w,h)
            exercise(page,url,name)
        page = setup(b,base,887,650)
        automatic(page,url)
        assert not errors, errors
    except Exception:
        print('errors',errors,'page',page.url,flush=True)
        if not page.is_closed():
            capture(page,'failure')
        raise
    finally:
        b.close()
print('Verified field guide',engine,spec['counts'])
