import {build} from 'esbuild'
import fs from 'node:fs'
fs.writeFileSync('dist/render.html','<!DOCTYPE html><html><meta charset="utf-8"><style>*{margin:0}html,body{width:100%;height:100%;overflow:hidden}canvas{width:100%;height:100%;display:block;}body{background:#5d564c}</style><body><canvas></canvas><script src="shoot.js"></script>')
await build({entryPoints:['bake/capture.js'],outfile:'dist/shoot.js',bundle:true,format:'iife',minify:true,target:'es2020'})
