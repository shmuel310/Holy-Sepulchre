// Reference details from the modelling instructions in model/portals.mjs.
// Unlike check marks from the elevation, these must resolve to actual
// surfaces in the packed geometry, including the quantisation of each face.
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {bind,facadeRenderer,meshKey,replay} from '../../src/portals/fabric.mjs'
import {decodeReader,roomFile} from '../../src/surveyRoom/bundle.mjs'
import {areaBase} from '../../src/surveyRoom/prefix.mjs'
import {openMesh} from '../../src/mesh.mjs'
import {sum,separation,subtract} from '../../src/surveyRoom/geometry.mjs'

const root=fileURLToPath(new URL('../../',import.meta.url))
const load=k=>readFileSync(join(root,'dist',k))
const reader=process.argv.slice(2).find(k=>!k.startsWith('--'))
const {binary}=decodeReader(reader?readFileSync(reader):load(roomFile))
const mesh=await facadeRenderer(binary)
const base=areaBase(openMesh(gunzipSync(load('data/stone.bin'))),'facade')
await bind(mesh,base,load('data/zones/parvis.bin'))
const result={}
function test(id,point,title){
 const {hit,metres}=mesh.closest({xyz:point,mm:1})
 const code=meshKey(hit)
 const {xyz,material,part}=replay(mesh,code)
 const worst=separation(point,xyz)*1000
 console.log(id,material,part,worst.toFixed(3),xyz.map(q=>q.toFixed(4)).join(','))
 result[id]={point,xyz,material,part,code,title}
 assert.ok(Math.abs(metres-worst*.001)<.00001&&worst<.12)
 assert.equal(material,{j:'lime',c:'chalk',l:'weathered'}[id[0]])
}
for(const [j,side]of [-1,1].entries()){
 const k=side<0?'West':'East'
 const x=side*2.51
 test('j'+j,[x-1.472,4.352,side<0?-1.052:-1.246],k+' opening · left return')
 test('j'+(j+2),[x+1.472,4.352,side<0?-1.052:-1.246],k+' opening · right return')
}
// The topmost plate is 0.253 * 2.024 wide and 0.253 * 2.05 deep.
// Sample the outer corner of its front edge, midway up its 28 mm height.
for(const [i,x] of [-4.193,-.827,.827,4.193].entries()){
 const outer=i===0||i===3
 const p=[x+(i%2?-1:1)*.253*1.012,4.352-(outer?.009:.014)-.628*.009,
          -1.073-(outer?.008:0)+.253*1.025]
 test('c'+i,p,(i<2?'West':'East')+' abacus · '+(i%2?'right':'left'))
}
const lower=[2.466,10.169,.025],upper=[2.445,12.319,-.656]
for(let i=1;i<=5;i++){
 const centre=sum(lower,subtract(upper,lower),(i-.26)/5.53)
 for(const side of [-1,1])test('l'+(2*i-2+(side>0)),
   sum(centre,[.224*side,0,.0445]),'Rung '+i+' · '+(side<0?'west':'east'))
}
if(process.argv.includes('--inspect'))process.exit(0)
const file=join(root,'bake/portals/anchors.json')
const dump=JSON.stringify(result,null,1)+'\n'
if(process.argv.includes('--check'))assert.equal(dump,readFileSync(file,'utf8'))
else writeFileSync(file,dump)
