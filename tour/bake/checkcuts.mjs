import {cutTriangles} from '../src/caps.js'
import fs from 'node:fs'
const records=JSON.parse(fs.readFileSync('bake/scene.json')).sections
let counts=[]
let n=0
const check=(...x)=>{if(!x.every(Number.isFinite))throw Error('Invalid triangle');n++}
for(let i=-105;i<=396;i++){
 n=0;cutTriangles(records,i/10,false,check);counts.push(n)
}
console.log(Math.max(...counts),'triangles max over',counts.length,'cut heights')
