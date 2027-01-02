"""Check that a pair keeps its original atlas addresses in both directions."""
from pathlib import Path
from urllib.parse import urljoin, urlsplit, parse_qs
from contextlib import nullcontext
import os, sys
from entry4 import production
from playwright.sync_api import sync_playwright

engine = sys.argv[1] if len(sys.argv) > 1 else 'chromium'
source = os.getenv('STUDY_URL')
suites = [
    ('face', 'eastface', ['eastface0.205', 'eastface1.376'], 'toEast',
     'east-study', '.ee-stage canvas[data-view=high]', '.ee a[href*="atlas.html#atlas"]'),
    ('south', 'portico', ['portico0.7', 'portico4.115406'], 'toEntrance',
     'portals-study', '.pv-stage canvas[data-layer=depth]', '.pv [data-pv-link=atlas]')
]

def params(url):
    return parse_qs(urlsplit(url).fragment.split('?', 1)[1])

with (nullcontext(source) if source else production()) as origin, sync_playwright() as pw:
    options = {}
    if engine == 'chromium':
        options.update(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                       args=['--disable-gpu', '--disable-dev-shm-usage'])
    elif path := os.getenv('PLAYWRIGHT_' + engine.upper()):
        options['executable_path'] = path
    browser = getattr(pw, engine).launch(**options)
    page = browser.new_page(viewport=dict(width=1330, height=890))
    page.set_default_timeout(130000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None)
    try:
        for plate, key, pair, name, study, canvas, back in suites:
            start = origin + 'atlas.html#atlas?mode=cloud&full=1&plate=' + plate
            page.goto(start + '&active=' + key + '&study=' + key + '&measure=' + '|'.join(pair),
                      wait_until='domcontentloaded')
            link = page.locator('#' + name)
            page.wait_for_function('() => measure.points.length === 2')
            page.locator('#measures').click()
            link.wait_for(state='visible')
            target = link.evaluate('a=>a.href')
            assert urlsplit(target).fragment.startswith(study + '?'), target
            assert params(target)['pick'] == ['~'.join(pair)], target
            assert page.evaluate('measure.points.map(pointCode)') == pair
            print('Atlas link', key, target, flush=True)
            page.goto(origin + '?portable&eco&reduced#' + urlsplit(target).fragment,
                      wait_until='domcontentloaded')
            page.wait_for_selector(canvas + '[data-quality=full]')
            saved = page.locator(back).first.evaluate('a=>a.href')
            assert params(saved)['measure'] == ['|'.join(pair)], saved
            assert urlsplit(saved).path == urlsplit(urljoin(origin, 'atlas.html')).path
            page.goto(saved, wait_until='domcontentloaded')
            page.wait_for_function('() => measure.points.length === 2')
            page.locator('#measures').click()
            link.wait_for(state='visible')
            assert page.evaluate('measure.points.map(pointCode)') == pair
            assert not errors, errors
            print('Return link', key, pair, flush=True)
    except Exception:
        print('Browser', errors, page.url, flush=True)
        page.screenshot(path=Path(os.getenv('OUT', '.')) / 'transfer-error.jpg')
        raise
    finally:
        browser.close()
