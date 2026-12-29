"""App bar visibility at desktop, tablet, phone and landscape sizes."""
from views import *
import json
small=['320x568','320x652','360x740','375x667','390x844','414x896','430x932','540x720','568x320','590x360','667x375','740x360','844x390','915x412','915x515']
large=['720x960','721x960','768x1024','820x1180','1024x768','885x620','900x580','912x653','999x606','1061x745','1180x720','1240x700','1311x720','1366x768','1536x864','1920x1080']
out=Path('tests')/os.getenv('OUT','sl4')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('CHROMIUM','/usr/bin/chromium'),args=['--disable-gpu'])
 pg=page_for(b,390,844)
 errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto('http://localhost:3000/?reduced&stills')
 pg.wait_for_selector('body.ready',state='attached',timeout=120000)
 pg.evaluate('document.fonts.ready')
 pg.evaluate("""()=>{
   atlas.settings.cc=true;atlas.settings.muted=true
   window.checkLook=(state)=>{
    let q=s=>document.querySelector(s)
    if(state==1)atlas.visit('chapel-of-the-angel','guide',{initial:true})
    else if(state==2)atlas.visit('courtyard',null,{initial:true})
    document.body.classList.remove('static')
    const caption=q('#captions')
    caption.hidden=state!==1
    if(state===1)caption.textContent='The Holy Sepulchre is the name of both the Tomb and the church that shelters it.'
    const sphere=q('#open-sphere'),a=sphere.getBoundingClientRect()
    const plan=q('#lower [data-go=plan]'),b=plan.getBoundingClientRect()
    const issues=new Set()
    const overlap=(x,y)=>Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1
    if(!a.width||a.left<0||a.right>innerWidth||a.bottom>innerHeight)issues.add('not visible')
    if(overlap(a,b))issues.add('plan')
    for(const el of document.querySelectorAll('#rail button,#tools button,#modes,#now,#captions,#credit,#hints,#hero .pill,#meta button')){
       if(!state&&el.closest('#now')||state&&el.closest('#hero'))continue
       const rect=el.getBoundingClientRect()
       const label=el.dataset.go||el.id||el.parentNode.id||el.className
       if(overlap(a,rect))issues.add('sphere/'+label)
       if(overlap(b,rect))issues.add('plan/'+label)
    }
    for(const el of [sphere,plan]){
       const box=el.getBoundingClientRect(),top=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
       if(!el.contains(top))issues.add('blocked-'+el.dataset.go+'-'+top?.id)
    }
    return {a:[a.x,a.y,a.width,a.height],b:[b.x,b.y,b.width,b.height],issues:[...issues]}
   }
 }""")
 data={}
 for state in [0,1,2]:
   for size in sys.argv[1:] or small+large:
    w,h=map(int,size.split('x'))
    pg.set_viewport_size(dict(width=w,height=h))
    pg.wait_for_timeout(35)
    d=pg.evaluate('s=>checkLook(s)',state)
    data[str(state)+'-'+size]=d
    if d['issues']:
     print(state,size,','.join(d['issues']),flush=True)
    if size in os.environ.get('SHOTS','').split(','):
      pg.wait_for_timeout(280)
      pg.screenshot(path=out/(str(state)+'-'+size+'.jpg'))
 (out/'areas.json').write_text(json.dumps(data,indent=1))
 print(len(data),'checks,',len(errors),'errors')
 assert not errors and not any(v['issues'] for v in data.values())
 b.close()
