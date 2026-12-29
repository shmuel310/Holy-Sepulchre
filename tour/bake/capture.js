import vault from '../src/vault.json' with {type:'json'}
import lowDoor from '../src/lowdoor.json' with {type:'json'}
import east from '../src/eastface.json' with {type:'json'}
import photo from '../src/portico.json' with {type:'json'}
import {createWorld,V} from '../src/engine.js'
import {cuts,landmarks,station,opening,upright,frameIntro,exposure,pose,stopView,sectionView,setCamera} from '../src/studio.js'
import {stops} from '../src/stops.mjs'
import {shrineWest,chapelDatum,register120,register130} from '../model/measures.mjs'
async function boot(){
 const c=document.querySelector('canvas')
 let w=await createWorld(c)
 window.w=w
 window.all=stops.map(s=>s.id)
 window.shoot=(id,scale=1)=>{
   let section=id.startsWith('cut-')&&id.slice(4),s=station(id)
   let u=section?sectionView(section):s?stopView(id):frameIntro()
   if(id==='jerusalem')u=pose(opening.pos,opening.look,opening.frame)
   if(id==='vertical')u=pose(upright.pos,upright.look,upright.frame)
   let walk=s&&!s.type?1:0,cut=section?cuts[section].cut:200
   w.renderer.setSize(innerWidth*scale,innerHeight*scale,false)
   if(id.startsWith('vault-')||id==='facade'||id==='control'||id==='ring'||id==='shrine'||id==='lowdoor'){
    const low=id==='lowdoor',isEast=id==='shrine'||low,isVault=id.startsWith('vault-')||id==='ring',geo=isVault?{ref:vault.matches[id.slice(6)]||vault.cameras[id.slice(6)],frameOriginInChurch:[0,0,0]}:low?lowDoor:isEast?east:photo
    const {R,centre,params:[f,cx,cy,k],width:W,height:H}=id==='control'||id==='ring'?window.alternate:geo.ref
    const lift=([x,y,z])=>isEast?V(z,y,-x):V(x,y,z)
    const cam=new w.T.PerspectiveCamera(2*Math.atan(.5*H/f)*180/Math.PI,W/H,.06,520)
    cam.quaternion.setFromRotationMatrix(new w.T.Matrix4().makeBasis(lift(R[0]),lift(R[1]).negate(),lift(R[2]).negate()))
    cam.position.copy(lift(centre).add(V(...geo.frameOriginInChurch)))
    cam.setViewOffset(W,H,W*.5-cx,H*.5-cy,W,H)
    cam.userData.warp=k
    cam.userData.clip=low?.089:isVault?.06:isEast?.179:Math.max(.15,centre[2]*.43)
    w.render({walk:1,exposure:id==='ring'&&window.alternate.exposure|| (isVault?1.291:isEast?1.334:1.053),captureCamera:cam})
    return true
   }
   if(id.startsWith('openrooms')||id==='openroof'||id==='openroof-lit'||id.startsWith('long')){
    // A common parallel projection for the two cleared views of Fig. 5.
    const plan=id.startsWith('openrooms'),live=id.startsWith('long')
    const [yaw,pitch,roll,ppm,x,z,width,height]=plan?
     [0,Math.PI/2,.016399,79.2852,255.979,141.773,544,290]:
     [.4249,.4815,.0221,136.9708,460.3343,828.7164,957,930]
    const ortho=live?new w.T.OrthographicCamera(-6.21,6.21,8,-8,.04,45):new w.T.OrthographicCamera(-x/ppm,(width-x)/ppm,z/ppm,(z-height)/ppm,.04,45)
    ortho.rotation.set(-pitch,yaw,roll,'YXZ')
    if(live)ortho.rotation.set(-.079,id==='long'?0:.336,0,'YXZ')
    ortho.position.set(0,0,13).applyQuaternion(ortho.quaternion).add(V(-shrineWest,0,0))
    if(live){ortho.position.y+=6.24;ortho.position.x+=.344}
    w.renderer.setClearColor(0xeee7da,1)
    w.render({walk:0,cut:plan?(id.endsWith('-lit')?1.337:1.028):50,crossCut:plan?200:live?(id==='long'?.05:.369):.31,context:false,exposure:1.19,captureCamera:ortho,onlyShrine:true,roomsOnly:!live,cleared:!id.endsWith('-lit'),uncapped:!live})
    w.renderer.setClearColor(0xebe4d5,0)
    return true
   }
   if(id==='study120'||id==='study130'){
    const h=id==='study120'?1.2:1.3
    const {x,z,ppm,width,height}=h===1.2?register120:register130
    const ortho=new w.T.OrthographicCamera(-x/ppm,(width-x)/ppm,z/ppm,(z-height)/ppm,.04,45)
    ortho.position.set(-shrineWest,12,0)
    ortho.rotation.x=-Math.PI/2
    w.renderer.setClearColor(0xeee7da,1)
    w.render({walk:0,cut:h+chapelDatum,context:false,exposure:1.12,captureCamera:ortho,onlyShrine:true,uncapped:true})
    w.renderer.setClearColor(0xebe4d5,0)
    return true
   }
   setCamera(w.camera,u)
   w.render({walk,cut,exposure:exposure(u,walk,cut)})
   console.log(id,w.renderer.info.render.triangles)
   return true
 }
 window.view=(p,t,fov,cut=200,walk=0,exposure=1,fast=false)=>{
   setCamera(w.camera,pose(p,t,fov))
   w.render({cut,walk,exposure,fast})
 }
 document.body.classList.add('ready')
}
boot().catch(e=>{console.error(e.stack);document.body.classList.add('fail')})
