"""Cross-check the single-file editions against the local distribution."""
from pathlib import Path
import hashlib


def check_assets(page, root):
    root = Path(root)
    files = {file.relative_to(root).as_posix() for file in (root / 'data').rglob('*')
             if file.is_file() and file.suffix != '.woff2'}
    study = {key for key in files if key.startswith('data/doorway/')}
    assert len(study) == 8
    study.add("data/helena-reader.bin")
    study.update(["data/elevation/metal-reader.bin", "data/elevation/metalwork.webp"])
    study.update(["data/elevation/mounted.bin", "data/elevation/relief.webp", "data/rt/lamplight.bin"])
    counts = page.evaluate('[book.count, book.entries(), book.inline ?? 0]')
    assert counts[0] == len(files) and counts[1] >= counts[2], (counts, len(files))
    assert page.evaluate("""async () => {
        const {type} = await book.wait('data/doorway/views.webp')
        return type
    }""") == 'image/webp'
    for path in sorted(study):
        expected = hashlib.sha256((root / path).read_bytes()).hexdigest()
        actual = page.evaluate("""async path => {
            const data = await book.bytes(path)
            const hash = await crypto.subtle.digest('SHA-256', data)
            return Array.from(new Uint8Array(hash), x => x.toString(16).padStart(2,'0')).join('')
        }""", path)
        assert actual == expected, path


def check_lamp_views(page):
    page.evaluate('location.hash="lamp-2?profile=original"')
    page.wait_for_function('()=>atlas.ctrl.state.lamp===2&&!atlas.ctrl.locked&&!w.fittings')
    camera = 'w.camera.position.toArray().concat(w.camera.quaternion.toArray(),w.camera.fov)'
    eye = page.evaluate(camera)
    silver = "w.objects.find(m=>m.entry.m==='medallions').shaders[0].uniforms.img.key"
    assert page.evaluate(silver) == "surface/medallions"
    page.click('[data-go=lamp-estimate]')
    page.wait_for_function('()=>w.fittings&&!atlas.ctrl.pendingFittings')
    assert page.evaluate(camera) == eye
    assert page.evaluate(silver) == "elevation/relief"
    assert page.evaluate('w.objects.filter(x=>x.entry.fittings&&x.visible).length') == 16
    page.click('[data-go=lamp-original]')
    page.wait_for_function('()=>!w.fittings')
    assert page.evaluate(camera) == eye
    assert page.evaluate(silver) == "surface/medallions"
    assert page.evaluate('!w.objects.some(x=>x.entry.fittings&&x.visible)')
    print('Packaged lamp study and same-camera comparison passed', flush=True)


def check_doorway(page):
    page.evaluate('location.hash="doorway?view=angel23&page=photos&show=compare&layer=threert&pick=p0~p11"')
    page.wait_for_selector('.dw-canvas[data-ready="true"]')
    assert page.locator('[data-d-input=layer]').input_value() == 'threert'
    assert page.locator('.dw-point').count() == 2
    page.click('[data-d-action=launch]')
    page.wait_for_function('()=>atlas.ctrl.ruler.active && atlas.ctrl.ruler.pair?.doorway')
    distance = float(page.locator('#ruler').get_attribute('data-metres'))
    assert abs(distance - .065011) < .000003, distance
    page.click('.ru-source')
    page.wait_for_selector('.dw-canvas[data-ready="true"]')
    assert page.locator('[data-d-input=layer]').input_value() == 'threert'
    print('Verified packaged doorway, 65 mm reference, ruler and return', flush=True)


def check_helena(page):
    page.evaluate('location.hash="st-helena?page=section&column=nw&mm=1400&beam=ew&scan=stereo"')
    page.wait_for_selector('.hr[data-ready="yes"][data-height="1400"]')
    page.locator('[data-hr=measure]').first.click()
    page.wait_for_function('()=>document.querySelectorAll(".hr-point").length===2')
    assert page.locator('.hr [data-id=span]').first.inner_text() == '551 mm'
    page.locator('[data-hr=launch]').first.click()
    page.wait_for_function('()=>atlas.ctrl.ruler.active && atlas.ctrl.ruler.pair?.chapel')
    distance = float(page.locator('#ruler').get_attribute('data-metres'))
    assert .551 < distance < .552, distance
    page.click('.ru-source')
    page.wait_for_selector('.hr[data-ready="yes"][data-view=section][data-height="1400"]')
    page.wait_for_function('()=>document.querySelectorAll(".hr-point").length===2')
    assert page.locator('.hr [data-id=span]').first.inner_text() == '551 mm'
    print('Verified the 1,400 mm section, shaft reading and return', flush=True)
