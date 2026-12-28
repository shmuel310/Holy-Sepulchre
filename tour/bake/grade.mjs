import fs from 'node:fs'
import {courtLevel} from '../model/roofFrame.mjs'
// 10 samples/m in a compact height field. Units are millimetres.
const grid=new Int16Array(401*501)
for(let j=0;j<501;j++)for(let i=0;i<401;i++)grid[i+j*401]=Math.round(1000*courtLevel(-20+i*.1,-20+j*.1))
fs.writeFileSync('bake/grades.bin',grid)
