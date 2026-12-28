#!/bin/bash
set -e
mkdir -p assets
while read name src size detail; do
 convert ../research/m/$src.jpg -strip -resize ${size}x -quality 84 assets/$name.webp
 if [ -f ../research/m/${src}_N.jpg ]; then convert ../research/m/${src}_N.jpg -strip -resize ${detail}x -quality 77 assets/${name}N.webp; fi
done <<'FILES'
ash white_sandstone_blocks_02 1024 768
block sandstone_blocks_05 1024 768
rubble white_sandstone_bricks_03 1024 768
old old_stone_wall_02 1024 768
wash sandstone_blocks_04 768 512
clay clay_roof_tiles_03 768 512
pave concrete_pavement 1024 512
floor marble_01 768 512
tile marble_tiles 768 512
rock rock_face_03 768 512
grain grey_plaster_02 768 512
marble marble_rock_02 1024 512
wood lacquered_cherry_wood 768 512
veneer rosewood_veneer_02 768 512
metal metal_plate_02 768 512
bronzed rusty_metal_03 768 512
vintage medieval_wood 768 512
era old_sandstone_02 768 512
ancient large_sandstone_blocks_01 1024 768
burn worn_mossy_plasterwall 896 512
chipping rough_plaster_broken 768 512
smut plastered_stone_wall 768 512
spall plaster_stone_wall_01 768 512
mortar rough_plaster_brick_02 896 512
buff grey_plaster_03 640 512
FILES
