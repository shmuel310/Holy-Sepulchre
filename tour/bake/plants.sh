#!/bin/sh
set -e
node bake/sprigs.mjs
for name in sprig needles frond pepper pinnate cypressTip; do
 inkscape "bake/$name.svg" -w 1024 -h 1024 --export-background-opacity=0 --export-filename="bake/$name.png"
 convert "bake/$name.png" -resize 512x512 -quality 86 -strip "assets/$name.webp"
done
