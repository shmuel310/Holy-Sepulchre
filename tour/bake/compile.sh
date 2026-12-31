#!/bin/sh
set -e
g++ -O3 -std=c++17 bake/thumbnail.cpp -l:libwebp.so.7 -o bake/thumbnail
g++ -O3 -std=c++17 bake/chart.cpp -l:libwebp.so.7 -o bake/chart
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/light.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/light
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/visible.cpp -l:libembree4.so.4 -o bake/visible
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/spherical.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/spherical
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/plates.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/plates
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/strata.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/strata
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/drawing.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/drawing
g++ -O3 -march=native -std=c++17 -fopenmp bake/shaftstone.cpp -l:libwebp.so.7 -o bake/shaftstone
for pattern in pantile district; do
  g++ -O3 -ffast-math -march=native -std=c++17 bake/$pattern.cpp -l:libwebp.so.7 -o bake/$pattern
done
for diagnostic in audit voids compare clearance sight enclosure terrace coverage chapelFloor daylight parvis; do
  g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/$diagnostic.cpp -l:libembree4.so.4 -o bake/$diagnostic
done

