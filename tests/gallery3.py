from views import *
import json
with sync_playwright() as pw:
 b=browser(pw)
 for w,h in ((1178,724),(375,729)):
  p=page_for(b,w,h)
  p.set_default_timeout(20000)
  errors=[]
  p.on('pageerror',lambda err:errors.append(str(err)))
  p.goto("http://localhost:3000/?stills&reduced#magdalene",wait_until="domcontentloaded")
  p.wait_for_function('()=>window.atlas?.context?.active==="magdalene"')
  p.evaluate("()=>atlas.handle('gallery')")
  tiles=p.locator('.photoTile')
  keys=tiles.evaluate_all("ts=>ts.map(t=>t.dataset.image)")
  assert len(keys)==len(set(keys))
  photos=json.load(open('tour/src/photos.json'))
  assert len(set(photos[k]['href'] for k in keys))==len(keys)
  print(w,len(keys),'independent photographs',flush=True)
  p.locator('.finder input').fill('Mary Magdalene')
  assert p.locator('.photoTile:visible').count()>2
  p.locator('.finder input').fill('')
  def photo(i):
   p.wait_for_function('()=>document.querySelector(".imageWrap img")?.naturalWidth>0')
   title=p.locator('.captionTitle h2').inner_text()
   assert title==photos[keys[i]]['title'],(title,i,keys[i])
   assert int(p.locator('.photo-bar b').inner_text().split('/')[0])==i%len(keys)+1
  tiles.first.click();photo(0)
  for j,direction in [(1,'next'),(0,'prev'),(-1,'prev'),(-2,'prev'),(-1,'next'),(0,'next')]:
   p.locator('[data-go="photo-'+direction+'"]').click()
   photo(j)
  p.locator('.photo-bar [data-go=gallery]').click()
  for k in ['southwest-dome','greek-west','screen-foot','prison-grille','light-opening','door-register','above-tomb','lamp-rows']:
   if k not in keys:continue
   i=keys.index(k)
   tiles.nth(i).click();photo(i)
   p.locator('[data-go="photo-next"]').click();photo(i+1)
   p.locator('.photo-bar [data-go=gallery]').click()
  assert not errors,errors
  p.close()
 b.close()
