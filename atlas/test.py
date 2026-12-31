from pathlib import Path
import os
from test_host import browser,offline
with offline() as (p,errors):
 E=p.evaluate
 print(browser,E('[currentDraw.alive,drawn,viewOrder.length,studyIds.length,site.places.length]'),flush=True)
 p.screenshot(path=browser+'-overview.png')
 p.locator('[data-study="lowdoor"]').click()
 p.wait_for_function("()=>whenReady() && currentDraw.sel[0].k==='lowdoor'")
 print('lowdoor',E('[drawn,sampled]'))
 p.locator('[data-tab="cloud"]').click()
 p.locator('#settings').click()
 p.locator('#resolution').check()
 p.locator('#closePane').click()
 p.wait_for_function("()=>currentDraw.alive===193232")
 p.locator('[data-tab="plan"]').click()
 p.locator('#viewList').click()
 p.locator('[data-stop="tomb"]').click()
 p.locator('#visit').click()
 print('tour',p.locator('.slots a').first.get_attribute('href'))
 p.locator('#closePane').click()
 p.set_viewport_size({'width':390,'height':844})
 p.locator('#home').click()
 p.wait_for_function("()=>whenReady() && currentDraw.alive===528116")
 p.screenshot(path=browser+'-phone.png')
 print('end',errors)
 assert not errors
