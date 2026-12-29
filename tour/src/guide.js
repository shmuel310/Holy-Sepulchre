import {cues} from './cues.mjs'
import spokenTimes from './durations.json'
import {readingTimes as chamberTimes} from './insideGuide.mjs'
import {arcadeTimes} from './ringGuide.mjs'
import {descentTimes} from './descentGuide.mjs'
import {doorNote} from './timber.mjs'
const readingTimes={[doorNote.id]:doorNote.length,...chamberTimes,...arcadeTimes,...descentTimes}
const durations={...spokenTimes,...readingTimes}
import {resource,bytes} from './engine.js'
import {clamp} from './navigation.mjs'
import {icon} from './icons.js'
const $=e=>document.querySelector(e)
export const total=t=>t.stops.reduce((sum,k)=>sum+durations[k],0)
export const padded=i=>String(i).padStart(2,'0')
export const clock=s=>Math.floor((s||0)/60)+':'+padded(Math.floor((s||0)%60))
export {durations}
export function button(action,name,symbol,cls='',extra=''){
 return `<button aria-label="${name}" data-go="${action}" data-tip="${name}" class="${cls}" ${extra}>${icon(symbol)}</button>`
}
export function toggle(btn,label,svg,on){
 if(!btn)return
 if(label!==btn.getAttribute('aria-label')){
   btn.setAttribute('aria-label',label)
   btn.dataset.tip=label
 }
 if(svg&&!btn.querySelector('.i-'+svg))btn.innerHTML=icon(svg)
 if(on!==undefined)btn.setAttribute('aria-pressed',String(!!on))
}
export function createGuide(settings,{notify,goNext,highlight=()=>{}}){
 const audio=new Audio()
 audio.preload='auto'
 let key=null,planned=0,ending=0,virtual=false
 let totalTime=0,cursor=0,playing=false,start=0,done=false,raf=0
 let sourceKey=null,resumeAt=0,ready=null,generation=0
 const cache=new Map()
 function preload(id){
   if(!spokenTimes[id]||cache.has(id))return cache.get(id)
   let path='data/voice/'+id+'.mp3'
   let url=window.book?'':resource(path)
   // Keep these short clips seekable, even when served without range support.
   const promise=url.startsWith('data:')?Promise.resolve(url):bytes(path)
      .then(arr=>URL.createObjectURL(new Blob([arr],{type:'audio/mpeg'})))
      .catch(()=>url)
   cache.set(id,promise)
   return promise
 }
 function prepare(id,time=0){
  stop()
  done=false;key=id
  if(!key||!durations[key])return
  totalTime=durations[id];cursor=+time||0
  if(readingTimes[id]){
   virtual=true
   ready=null
   resumeAt=0
   update()
   return
  }
  resumeAt=cursor
  const current=id,stamp=++generation
  ready=preload(current).then(src=>{
    if(key!==current||stamp!==generation)return
    if(audio.getAttribute('src')!==src||audio.error){
      sourceKey=current;audio.src=src;audio.load()
      if(resumeAt>0)audio.currentTime=resumeAt
      return
    }
    if(audio.readyState>=1){
      audio.currentTime=resumeAt;resumeAt=0
    }else if(resumeAt>0)audio.currentTime=resumeAt
  })
  audio.muted=settings.muted
  virtual=false
  update()
 }
 // Keep the playback position independent of the screen refresh rate.
 // A complex scene can leave the last painted caption several frames behind.
 function position(){
   return !virtual&&!done&&audio.currentTime>=0&&key&&key===sourceKey&&audio.readyState>0&&!resumeAt?audio.currentTime:cursor
 }
 function halt(){
  clearTimeout(ending);ending=0
  cancelAnimationFrame(raf);raf=0;planned++
  cursor=position()
  playing=false;audio.pause()
 }
 function pause(){halt();update()}
 function stop(){
  generation++;halt();key=null;cursor=0;totalTime=0;done=false;virtual=false
  $('#captions').hidden=true
  highlight(null,-1)
 }
 // A device can disappear after play() resolves. Continue from the last
 // displayed position. Some media engines jump currentTime to the end
 // when reporting a failed output, even if several captions remain.
 function continueReading(){
  if(!key||virtual||done||!playing)return
  virtual=true;planned++;audio.pause();resumeAt=0
  start=performance.now()
  notify('Audio unavailable · Showing captions')
  tick()
 }
 function play(){
  if(!key||!durations[key])return
  if(done||cursor>totalTime-.065){cursor=0;done=false;if(!virtual)audio.currentTime=0}
  playing=true
  start=performance.now()
  if(virtual){tick();return}
  const n=++planned
  Promise.resolve(ready).then(()=>{if(n===planned&&playing&&!virtual)return audio.play()}).catch(e=>{
    if(n!==planned||e.name==='AbortError')return
    if(e.name==='NotAllowedError'){
     playing=false;update()
     notify('Press play to hear the guide')
    }else continueReading()
  })
  tick()
 }
 function tick(){
  cancelAnimationFrame(raf)
  if(!playing||!key)return
  if(virtual){
    let t=performance.now();cursor+=(t-start)/1000;start=t
    if(cursor>=totalTime){ended();return}
  }else if(!audio.error&&audio.readyState>0&&sourceKey===key&&!resumeAt)cursor=audio.currentTime
  update()
  raf=requestAnimationFrame(tick)
 }
 function ended(){
   if(!key)return
   halt();cursor=totalTime;done=true;update()
   if(settings.auto)ending=setTimeout(()=>{ending=0;goNext()},1520)
 }
 function seek(value){
   clearTimeout(ending);ending=0
   done=false;cursor=clamp(value,0,totalTime)
   if(!virtual){if(sourceKey===key&&audio.readyState>=1){audio.currentTime=cursor;resumeAt=0}else resumeAt=cursor}
   update()
 }
 function update(){
  const cap=$('#captions')
  if(!key||!durations[key]){cap.hidden=true;return}
  const scrub=$('#scrub')
  const t=cursor
  if(scrub){
    let ratio=clamp(t/totalTime)
    scrub.value=ratio*1000
    scrub.style.setProperty('--time',ratio*100+'%')
    scrub.setAttribute('aria-valuetext',clock(t)+' of '+clock(totalTime))
    const label=$('#counter')
    const line=clock(t)+' / '+clock(totalTime)
    if(label.textContent!==line)label.textContent=line
    const labelText=virtual?'reading':'narration'
    toggle($('#narrate'),(playing?'Pause ':done?'Replay ':'Play ')+labelText,playing?'pause':done?'reset':'play')
    const cc=$('#toggleCC')
    if(cc)cc.disabled=virtual
    toggle(cc,virtual?'Showing timed text':settings.cc?'Hide captions':'Show captions','cc',settings.cc||virtual)
    toggle($('#toggleAuto'),settings.auto?'Turn off autoplay':'Turn on autoplay','auto',settings.auto)
  }
  const now=cues[key]?.filter(p=>p.time<=t).at(-1)
  const reading=virtual
  cap.hidden=!((settings.cc||reading)&&now&&scrub&&(!done||settings.auto||reading))
  if(!cap.hidden&&cap.textContent!==now.line)cap.textContent=now.line
  highlight(!done&&scrub&&now&&(playing||t>0)?key:null,now?cues[key].indexOf(now):-1)
 }
 function sound(){
  audio.muted=!!settings.muted
  toggle($('[data-go="sound"]'),settings.muted?'Unmute narration':'Mute narration',settings.muted?'mute':'volume',!settings.muted)
 }
 audio.addEventListener('error',()=>{if(key===sourceKey&&audio.error)continueReading()})
 audio.addEventListener('ended',()=>{if(!virtual&&key===sourceKey&&audio.ended&&!audio.error)ended()})
 audio.addEventListener('loadedmetadata',()=>{
  if(key&&!virtual&&sourceKey===key&&Number.isFinite(audio.duration)){
    totalTime=audio.duration
    audio.currentTime=resumeAt
    cursor=resumeAt;resumeAt=0;update()
  }
 })
 sound()
 return {get key(){return key},get reading(){return virtual},get duration(){return totalTime},get time(){return cursor},get position(){return position()},preload,get playing(){return playing},get ended(){return done},get pending(){return !!ending},get element(){return audio},prepare,pause,stop,play,seek,update,sound,
 toggle(){if(playing)pause();else play()},
 restart(){seek(0);play()},
 auto(){clearTimeout(ending);ending=0;settings.auto=!settings.auto;update()},
 caption(){settings.cc=!settings.cc;update()},
 markup(id){
   if(!durations[id])return ''
   const read=!!readingTimes[id]
   return `<section class="audio" aria-label="${read?'Timed reading':'Audio guide'}">
     ${button('play',read?'Play reading':'Play narration','play','round gold','id="narrate"')}
     <div class="times"><input id="scrub" aria-label="${read?'Reading position':'Narration position'}" type="range" min="0" max="1000" step="1" value="0">
      <span id="counter">0:00 / ${clock(durations[id])}</span></div>
     <div class="guide-function">
     ${button('detail','Inspect a detail','zoom','','id="inspect" aria-keyshortcuts="I" aria-haspopup="dialog"')}${button('restart','Replay from start','reset')}${read?'<span class="reading-tag">Text</span>':button('cc','Show captions','cc','','id="toggleCC"')}${button('auto','Turn on autoplay','auto','','id="toggleAuto"')}
     </div></section>`
  }
 }
}
