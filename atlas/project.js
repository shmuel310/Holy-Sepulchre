function renderScene(fast){
 if(!mapUI.clientWidth||!mapUI.clientHeight)return
 cf=viewFrame()
 const {w,h,cx,cy,sw,sh,ppm,cloud,plan}=cf
 activeImage(cloud?'':plan?'plan-'+v.plan:v.plate)
 if(!cloud){
  Object.assign(surface.style,{width:sw+'px',height:sh+'px',left:cx-sw/2+'px',top:cy-sh/2+'px',opacity:v.visible&&v.active.length&&v.flat?.4:1})
 }
 updateOrientation()
 const ratio=Math.max(.72,Math.min(window.devicePixelRatio||1,2.25,Math.sqrt(3450000/(w*h))))
 const W=Math.round(w*ratio),H=Math.round(h*ratio),count=W*H
 if(plot.width!==W||plot.height!==H||!buf){
  plot.width=W;plot.height=H
  buf=ctx.createImageData(W,H);bytes32=new Uint32Array(buf.data.buffer)
  zbuf=new Float32Array(count);idbuf=new Int32Array(count)
 }
 bytes32.fill(0);zbuf.fill(1e8);idbuf.fill(0)
 coords=[];sampled=0;drawn=0
 const sel=v.visible&&v.active.length&&needBlocks().map(([,b])=>cache.get(b[0])).filter(Boolean)||[]
 const alive=sel.reduce((n,b)=>n+b.n,0)
 const stride=fast?Math.max(1,Math.ceil(alive/160000)):1
 const type=cardsColor(cloud,false).map(pack),gap=cardsColor(cloud,true).map(pack)
 const tx=cf.right,ty=cf.down,tz=cf.forward
 const wx=tx[0]*ppm*ratio*.001,wz=tx[2]*ppm*ratio*.001
 const hx=ty[0]*ppm*ratio*.001,hy=ty[1]*ppm*ratio*.001,hz=ty[2]*ppm*ratio*.001
 const dx=tz[0]*.001,dy=tz[1]*.001,dz=tz[2]*.001
 const isGap=v.colour==='gap',isSet=v.colour==='source',natural=v.colour==='natural',bands=v.bands,flags=v.category
 const outside=v.visible&&!cloud&&(v.clips||plan)
 const minX=outside?Math.max(0,Math.round(ratio*(cx-sw/2))):0
 const maxX=outside?Math.min(W,Math.round(ratio*(cx+sw/2))):W
 const minY=outside?Math.max(0,Math.round(ratio*(cy-sh/2))):0
 const maxY=outside?Math.min(H,Math.round(ratio*(cy+sh/2))):H
 for(let j=0;j<sel.length;j++){
  const b=sel[j],{k,x,y,z,n,d,col,flag,method,div,origin,wide}=b
  const [a0,b0,c0]=project(origin)
  const offu=a0*ratio,offv=b0*ratio
  const unit=pack(tone(k,cloud)),kind=method==='scan'?1:wide?2:0
  const low=Math.ceil((v.spanY[0]-origin[1])*1000-.0001),high=Math.floor((Math.min(cf.clip,v.spanY[1])-origin[1])*1000+.0001)
  const jcode=(j+1)<<20,manual=wide&&k!=='john'&&k!=='james'
  const hitDist=10*div,nearDist=50*div,midDist=100*div
  const small=viewName()==='church'||cf.c.span>38
  const r=clamp((wide?1.14:small?.80:.92)*ratio*v.weight*(fast&&stride>2?1.08:1),.5,5)
  const pixel=r<1?0:Math.min(4,Math.max(1,Math.floor(r)))
  const side=pixel===1?1:pixel*pixel+1
  const visiblePoint=wide?v.cameraMin:0
  const allBands=bands===31
  let used=0,eligible=0
  for(let i=0;i<n;i+=stride){
   const Y=y[i]
   if(Y<low||Y>high)continue
   const label=flag?flag[i]:0
   if(wide&&(label&1023)<visiblePoint)continue
   const mark=manual&&(label&32768)
   if(flags==='auto'&&mark||flags==='manual'&&!mark||flags==='rejected'&&!(k==='lowdoor'&&label===1)||flags==='kept'&&!(k==='lowdoor'&&label===0))continue
   const abs=d[i]<0?-d[i]:d[i]
   const group=d[i]===-32768?4:abs<=hitDist?0:abs<=nearDist?1:abs<=midDist?2:3
   if(!allBands&&!(bands&(1<<group)))continue
   const X=x[i],Z=z[i],depth=c0+dx*X+dy*Y+dz*Z
   if(depth<cf.front)continue
   eligible++
   const u=offu+wx*X+wz*Z
   if(u<minX||u>=maxX)continue
   const t=offv+hx*X+hy*Y+hz*Z
   if(t<minY||t>=maxY)continue
   const U=u|0,T=t|0
   used++
   const pos=T*W+U,dd=depth
   if(dd>=zbuf[pos])continue
   const color=group===4?gap[4]:isGap?gap[group]:isSet?unit:natural&&col?rgb565[col[i]]:mark?type[3]:type[kind]
   const id=jcode|(i+1)
   zbuf[pos]=dd;bytes32[pos]=color;idbuf[pos]=id
   if(!pixel)continue
   for(let p=-pixel;p<=pixel;p++){
    const row=(T+p)*W+U
    if(T+p<minY||T+p>=maxY)continue
    for(let q=-pixel;q<=pixel;q++){
     if((q===0&&p===0)||U+q<minX||U+q>=maxX||p*p+q*q>side)continue
     const dst=row+q
     if(dd>=zbuf[dst])continue
     zbuf[dst]=dd;bytes32[dst]=color;idbuf[dst]=id
    }
   }
  }
  sampled+=eligible;drawn+=used
 }
 ctx.putImageData(buf,0,0)
 plot.style.opacity=cloud?1:v.alpha
 currentDraw={ratio,W,H,sel,idbuf,fast,alive,drawn,sampled}
 drawLocations()
 const total=v.active.reduce((s,k)=>s+meta[k].count,0)
 const status=fast?'Moving…':v.visible?(v.active.length?fnum(drawn)+' in frame · '+(v.full||alive===total?'all':'sample'):'Choose data'):'Points hidden'
 el('count').textContent=status
 el('count').title=fnum(drawn)+' records project inside this frame, including overlaps. '+fnum(alive)+' loaded of '+fnum(total)+' selected. Change detail level.'
 if(!fast&&v.visible&&alive>0&&!drawn&&!v.cams&&whenReady()&&v.mode==='cloud'&&!hold){
    hold=true;notice('No points in view. Reset the figure or check the slice.',3800)
 }else if(drawn)hold=false
 drawid++
}
