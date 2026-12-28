#!/bin/bash
set -e
mkdir -p assets
while read stem name w; do
 convert ../research/$stem.jpg -auto-orient -strip -resize "${w}x>" -quality 88 assets/$name.webp
done <<'FILES'
f71 anoint 1280
f31 christ 1024
ph89 tombrelief 1140
ph30 gatepainting 1280
ph46 inscribed 840
records/ref-angel14 angelcarving 1080
records/ref-tomb36 tombscript 600
records/ref-tomb49 burial 1220
records/ref-tomb50 risen 1080
w18 cross 1152
ph43 nailing 1024
ph61 relief 512
b41w helen 550
ph93 coptic 512
paint0 icon 360
paint1 icon2 460
paint2 icon3 440
paint3 icon4 480
FILES
