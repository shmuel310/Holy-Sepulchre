// Standalone illustrated guide and measurement sample. Run from the project root.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {tours,byId,stops,narrated,readingTimes} from '../../src/stops.mjs'
import {spheres} from '../../src/sphereStops.mjs'
import {staticCredits} from '../../src/staticCredits.mjs'
import {build} from 'esbuild'
import {arches} from './arches.mjs'
import {findView} from './find.mjs'
const data=p=>JSON.parse(read(p))
const src=k=>data('tour/src/'+k+'.json'),perStop={...src('durations'),...readingTimes},samples=src('helena-metrics'),history=src('helena-fourth')
const drawings=src('drawings'),west=drawings.find(d=>d.name==='parvis')
const icon=read('tour/src/index.html','utf8').match(/<svg viewBox="0 0 50[\s\S]*?<\/svg>/)[0]
const embed=(p,mime='image/webp')=>'data:'+mime+';base64,'+read(p).toString('base64')
const image=k=>embed('tour/dist/data/'+(k==='jerusalem'||k==='vertical'?'':'views/')+k+'.webp')
const lib=await build({entryPoints:['tour/src/library.js'],bundle:true,format:'esm',platform:'node',write:false,logLevel:'silent'})
globalThis.window={}
const {credits:sourceCredits,references}=await import('data:text/javascript;base64,'+Buffer.from(lib.outputFiles[0].contents).toString('base64'))
const download=(key,label)=>{
 const path=key==='quarter'?'tour/dist/data/quarter.json':'tour/src/licenses.json'
 return '<a download="'+key+'.json" href="'+embed(path,'application/json')+'">'+label+'</a>'
}
const credits=staticCredits(sourceCredits(),{
 database:download('quarter','Map data'),licenses:download('licenses','Software licences')
})

const number=n=>n.toLocaleString('en-US'),pad=i=>String(i).padStart(2,'0')
const target=' target="_blank" rel="noopener"'
const href=(id,sphere=false)=>(sphere?'church-360.html#panorama-':'church-3d.html#')+id
const link=(id,label,round=false)=>'<a href="'+href(id,round)+'"'+target+'>'+label+' ↗</a>'
const item=(id,route)=>{
 const key=id+'?tour='+route
 return '<li><a href="'+href(key)+'" data-model="'+href(key)+'" data-sphere="'+href(key,true)+'"'+target+'>'+byId[id].title+'</a></li>'
}
const shots=[
 ['courtyard','The south courtyard','Stand on the worn paving and look towards the two doors. The low buildings west of the court contain a second sequence of chapels.'],
 ['portals','The twin portals','Follow the bands of chevron carving around the two arches. The medieval builders paired these entrances. Today visitors pass through the left opening.'],
 ['west-leaf','Inside the door','A split in a broad timber board runs behind the dark iron fittings. This detail draws on a three-dimensional record made by Moshe Caine.'],
 ['rotunda','Anastasis','The white light at the top of the Rotunda is surrounded by twelve groups of golden rays. The shrine of the Tomb stands below.'],
 ['winged-lamp','The winged lamp','Read around the stone marking the Station of the Holy Women. Above the second inscription, a figure with hands joined in prayer supports a lamp between its wings.'],
 ['tomb','The burial chamber','Marble covers the rock bench that Christians venerate as the place where Jesus lay. During the conservation work of 2016, part of the limestone was briefly exposed.'],
 ['iconostasis','The Royal Doors','Find the Virgin and Child on the left and Christ on the right. Between them, the marble steps curve forward and a vine runs across the curtain.'],
 ['eagle-inlay','An eagle in the floor','Branches fill the corners around the eagle. Earlier photographs show longer tail feathers. The reconstruction follows Israel Zeller’s 2021 photograph.'],
 ['calvary','The rock of Calvary','The uphill walk ends by the Greek Orthodox altar. A silver disc beneath it surrounds the opening where pilgrims can reach the rock.'],
 ['rock-window','The cleft in the rock','In the Chapel of Adam a dark frame surrounds a fissure. The rock continues up to the Crucifixion altar on the floor above.'],
 ['saint-helena','St Helena','Four columns frame the mosaic. Here, a reconstruction made from photographs and a mobile laser scan tell slightly different stories about the shape of the building.'],
 ['ship-stone','A ship on the wall','Below St Vartan, near the corner, a case protects a drawing about 66 cm long. The room is generally closed to visitors. This is a virtual visit.'],
 ['quarry-floor','Beneath St Vartan','The digital section drops through the chapel floor. The positions of walls and surviving earthen surfaces follow an archaeological interpretation of several building phases.'],
 ['michael-door','The way to Deir es-Sultan','A small door on the east of the courtyard leads up through two Ethiopian chapels. The route shows the doors open. Actual access varies.'],
 ['bell-loft','Behind the bells','A Matson Collection photograph shows the profile of the bells against the city. The present roof and fittings make this a different view.'],
 ['cupola','The little cupola','Above an eight-sided base, shafts of brick and stone divide the windows. Look for pierced screens in the arches. The model shows their appearance in 2007.'],
 ['saint-john','St John on the parvis','A wellhead stands near the centre of a nearly square room. The openings on either side lead under the bell tower and into the longer chapel of St James.'],
 ['james-screen','Pictures within pictures','Follow the spiral columns to the curling arches above the icons. Two smaller images stand on ledges in front of the pictures beside the central doors.']
]
function route(t,i){
 const keys=t.stops,first=keys[0]
 if(!keys.length||!keys.every(k=>byId[k]&&perStop[k]>0&&spheres.includes(k)))throw Error(t.id)
 const seconds=Math.round(keys.reduce((v,id)=>v+perStop[id],0))
 const count=keys.filter(k=>spheres.includes(k)).length
 const voices=keys.filter(k=>narrated.some(n=>n.id===k)).length
 const start=first+'?tour='+t.id
 return `<details class="route" data-route="${t.id}"><summary><span class="index">${pad(i+1)}</span><span>${t.title}<small>${keys.length} stops · ${count} in 360°</small></span><time>${Math.floor(seconds/60)}:${pad(seconds%60)}</time></summary>
 <div><p>${t.detail}. ${voices===keys.length?'Each stop has a recording.':voices===0?'Follow the timed captions.':(voices===1?'One stop has a recording.':voices+' stops have recordings.')+' The others use timed captions.'}</p>
 <ol>${keys.map(k=>item(k,t.id)).join('')}</ol>
 <p>${link(start,'Start in 3D')} &nbsp; ${link(start,'Start in 360°',true)}</p></div></details>`
}
function chart(s,label){
 const [n,e,p,a,b]=samples[s].metrics.all,[,c,d]=history[s].all
 return `<section class="chart"><strong>${label}</strong><small>${number(n)} points</small>
 <table><thead><tr><th>Model</th><th>Median</th><th>95th pct.</th></tr></thead>
 <tbody>${[['Earlier',e,p],['Version 4',c,d],['Version 5',a,b]].map(([k,u,v])=>'<tr><th scope="row">'+k+'</th><td>'+u.toFixed(2)+'</td><td>'+v.toFixed(2)+'</td></tr>').join('')}</tbody></table></section>`
}
const proof='Field guide'
const plateImg=(suffix,alt,extra='')=>'<img '+extra+' alt="'+alt+'" src="'+embed('tour/dist/data/plans/folio-parvis'+suffix+'.webp')+'">'
const plateRoot='tour/dist/data/rt/views'
const view=k=>embed(plateRoot+'/'+k+'.webp')
const lighting=()=>`<section class="paper" id="lighting">
<div class="chap"><span>02</span><h2>Reading the light</h2></div>
<p class="lead">Look at the arches above the closed doors. Drag the line across the two images to see how the light reaches the carved recesses and the paving.</p>
<figure>
<div class="over rays">
<img src="${view('courtyard-rt')}" alt="Courtyard under lamplight, with ray-traced shadows and reflections">
<img src="${view('courtyard-tour')}" alt="Moving tour view from the same position in the courtyard">
<span class="handle"></span><input type="range" id="light-wipe" aria-label="Compare courtyard lighting" min="0" max="100" value="49"></div>
<figcaption><span>Left · Interactive tour</span><span>Right · ThreeRT, 32 passes</span></figcaption>
</figure>
<div class="duo"><div><p>These are two renderings of one view. The walking model uses light calculated in advance. The compact ThreeRT renderer traces additional rays to refine shadows and reflections. It selects a smaller part of the church, so the outlines of fine details can change.</p>
<p>${link('threert-courtyard','Compare all nine views')}</p></div><div><p>The lamp positions and brightness are estimates. Compare the model with Hynek Moravec’s photograph from 2006. The study shows 187 matched features around the entrance. They help locate the camera but cannot establish a precise dimension for the building.</p>
<p>${link('parvis-night','See the photograph and camera matches')}</p></div></div>
<div class="subline"></div>
<h2>A closer look at St Helena</h2>
<p class="lead">Notice the shape of the capitals and the warm metal of the chandelier. Light bouncing off the marble affects the detail that you can see in the bronze.</p>
<figure>
<div class="over rays">
<img src="${view('saint-helena-rt')}" alt="Capitals, lamps and hanging chandelier in St Helena, rendered with compact ThreeRT">
<img src="${view('saint-helena-tour')}" alt="The same view in the walking model of the chapel">
<span class="handle"></span><input type="range" id="chapel-wipe" aria-label="Compare the rendering of St Helena" min="0" max="100" value="49"></div>
<figcaption><span>Left · Interactive tour</span><span>Right · ThreeRT, 32 passes</span></figcaption>
</figure>
<p>In the ${link('saint-helena','3D chapel')}, open <strong>Light study</strong> or press <strong>G</strong>. Try Daylight, Low sun and Lamplight, then choose <strong>Inspect</strong> to magnify a detail. Use <strong>Render with ThreeRT</strong> to make a still. Choose CPU preview without WebGPU or Quick preview with hardware WebGPU. The comparisons in this guide work offline without WebGPU.</p></section>`
const content=`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Church of the Holy Sepulchre · ${proof}</title>
<style>@font-face{font-family:Atlas;src:url('${embed('tour/dist/data/display.woff2','font/woff2')}') format('woff2');font-display:swap}@font-face{font-family:Sans;src:url('${embed('tour/dist/data/sans.woff2','font/woff2')}') format('woff2');font-display:swap;font-weight:100 1000}${read('tour/bake/illustrated/guide.css','utf8')}</style></head>
<body><a class="skip" href="#main">Skip to guide</a>
<header><div class="brand">${icon}Sacred Atlas</div><nav><a href="#walk">Rooms</a><a href="#arches">Evidence</a><a href="#routes">Tours</a><a href="#find">Find</a></nav></header>
<main id="main">
<div class="cover"><picture><source media="(max-aspect-ratio: 7/8)" srcset="${image('vertical')}"><img alt="The two domes above the Old City, seen from the south in the model" src="${image('jerusalem')}"></picture><div class="covercopy">
<p>Jerusalem &nbsp;·&nbsp; ${proof}</p><h1>Church of the<br>Holy Sepulchre</h1>
<span>${shots.length} views &nbsp; / &nbsp; ${tours.length} guided tours</span></div></div>
<section class="paper"><div class="intro"><div><h2>From the roofs <br>to the bedrock</h2>
<div class="tools">${link('courtyard?tour=guide','Start in 3D')}${link('courtyard?tour=guide','Start in 360°',true)}</div>
<p class="small">Save <strong>church-3d.html</strong> or <strong>church-360.html</strong> beside this guide, then choose the matching link. The 3D file needs internet. The guide and 360° tour work offline.</p></div>
<div><p>The stairs on either side of the courtyard lead to places easy to miss. Turn west to explore three Greek chapels. Head east to climb through two Ethiopian chapels towards the roof.</p>
<p>The tour also descends beneath St Helena to a ship drawn on an ancient wall. The reconstruction brings together evidence from different dates. It includes places that can be closed to the public.</p>
</div></div>
<div class="totals">${[[stops.length,'Viewpoints'],[tours.length,'Guided tours'],[spheres.length,'Panoramas'],[narrated.length,'Recordings']].map(([n,k])=>'<span><b>'+n+'</b>'+k+'</span>').join('')}</div></section>
<section id="walk" class="night"><div class="paper">
<div class="chap"><span>01</span><h2>Inside the model</h2></div>
<p class="lead">Choose a view, then select the picture to inspect the details. Use the arrow keys to move between rooms.</p>
<div class="stage" role="group" aria-label="${shots.length} views of the reconstruction">
<div class="frame"><button id="enlarge" aria-label="Enlarge this view">${shots.map(([k,t],i)=>'<img alt="'+t+'" '+(i?'hidden loading="lazy"':'')+' src="'+image(k)+'">').join('')}<span class="overlay" aria-hidden="true">⤢</span></button></div>
<div class="rail"><div class="controls"><button id="prev" aria-label="Previous picture">←</button><output>01 / ${shots.length}</output><button id="next" aria-label="Next picture">→</button></div>
<div class="caption" aria-live="polite">${shots.map(([k,t,b],i)=>'<div'+(i?' hidden':'')+'><h3>'+link(k,t)+'</h3><p>'+b+'</p></div>').join('')}</div></div></div>
<div class="choices" aria-label="Choose a room">${shots.map(([k,t],i)=>'<button data-view="'+i+'" aria-pressed="'+(i===0)+'"><span>'+pad(i+1)+'</span>'+t+'</button>').join('')}</div>
</div></section>
${lighting()}
${arches(link)}
<section class="paper" id="measure">
<div class="chap"><span>04</span><h2>How wide is St James?</h2></div>
<p class="lead">Vincent and Abel’s 1914 plan places the chapel on the right. A written dimension and a distance scaled from the drawing give different answers. Drag the divider to see how the model fits.</p>
<figure>
<div class="over">${plateImg('','Vincent and Abel, figure 93, plan of the three chapels with east at the top')}${plateImg('-cut','Section through the model at the same scale','id="section"')}<span class="handle"></span><input type="range" id="reveal" aria-label="Reveal the section through the model" min="0" max="100" value="49"></div>
<figcaption><span>Left · Model, about 1.5 m above floor</span><span>Right · 1914, fig. 93 · East up</span></figcaption></figure>
<div class="duo"><p>The drawing gives a width of <strong>5.63 m</strong> for St James. Read against its own scale bar, the room is about <strong>5.95 m</strong> wide. We used the written value. The discrepancy remains visible along the outer wall.</p>
<div class="readings"><table><caption>Dimensions in metres</caption><thead><tr><th>Span</th><th>Label</th><th>Scaled</th><th>Model</th></tr></thead><tbody>${west.measures.map(m=>'<tr><th scope="row">'+m.label.replace(' · ',' ')+'</th><td>'+m.ref.toFixed(2)+'</td><td>'+m.plot.toFixed(2)+'</td><td>'+m.now.toFixed(2)+'</td></tr>').join('')}</tbody></table></div></div>
<p class="fine">Source · H. Vincent and F.-M. Abel, <i>Jérusalem nouvelle</i>, p. 139, figure 93. University of Toronto, Robarts Library, via the <a href="${references.vincent[3]}" target="_blank" rel="noopener">Internet Archive</a>. The complete viewer compares ${drawings.reduce((n,o)=>n+o.measures.length,0)} spans across eight drawings. ${link('drawing-parvis','Compare this plan')}</p>
<div class="subline"></div>
<h2>Two scans of St Helena</h2>
<p class="lead">How far is each recorded point from the nearest model surface? Each table uses the same set of points for all three models. Distances are unsigned, in millimetres.</p>
<div class="duo">${chart('stereo','Reconstruction from photographs')}${chart('lidar','iPad LiDAR')}</div>
<p>The median gap decreased for the photographs and rose slightly for the mobile scan. The laser data record two profiles on parts of the lower stair. One digital stair cannot follow both.</p>
<p>We used Moshe Caine’s scans to help shape the model. We levelled the floor, fitted four shafts and increased the scale of the photographic cloud by 2.67%. These figures measure a local fit. No independent survey establishes the accuracy of the whole church. ${link('traces','Inspect both traces')}</p>
</section>
<section class="paper" id="routes"><div class="chap"><span>05</span><h2>Plan a visit</h2></div>
<p class="lead">Choose a route and open any stop. Times include the recordings and timed readings. Allow extra time to look around.</p>
<div class="format"><label for="tour-format">Open stops in</label>
<select id="tour-format"><option value="model">3D tour</option><option value="sphere">360° tour</option></select>
<a href="#find">Find a viewpoint ↓</a></div>
<p id="travel-tip" aria-live="polite"></p>
${tours.map(route).join('')}
${findView(embed,href)}
</section></main>
<footer class="paper"><details class="credits"><summary>Sources, adaptations and licences</summary><div><p>Additional renderings use the compact integration of <a href="https://github.com/meshy-dev/ThreeRT" target="_blank" rel="noopener">Meshy ThreeRT</a>, MIT. <a download="THIRD-PARTY-RT.txt" href="${embed('tour/rt/THIRD-PARTY-RT.txt','text/plain')}">Download renderer notices</a>.</p>${credits}</div></details>
<div class="foot"><span>Sacred Atlas · ${proof}</span><a href="#main">Back to top ↑</a></div></footer>
<dialog aria-label="Enlarged view"><button id="close" aria-label="Close enlarged view">×</button><div class="scroll"><img alt=""></div>
<div class="bottom"><button data-turn="-1" aria-label="Previous picture">←</button><span aria-live="polite"></span><button data-turn="1" aria-label="Next picture">→</button><button id="scale" aria-pressed="false">Zoom</button></div></dialog>
<script>${read('tour/bake/illustrated/guide.js','utf8')}</script></body></html>`
const file=process.argv[2]||'illustrated-guide.html'
write(file,content)
console.log(file,content.length,shots.length,drawings.length,tours.length)
