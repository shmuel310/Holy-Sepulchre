#!/bin/sh
set -e
g++ -O3 -std=c++17 bake/thumbnail.cpp -l:libwebp.so.7 -o bake/thumbnail
g++ -O3 -std=c++17 bake/chart.cpp -l:libwebp.so.7 -o bake/chart
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/light.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/light
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/visible.cpp -l:libembree4.so.4 -o bake/visible
g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/spherical.cpp -l:libembree4.so.4 -l:libwebp.so.7 -o bake/spherical
for pattern in pantile district; do
  g++ -O3 -ffast-math -march=native -std=c++17 bake/$pattern.cpp -l:libwebp.so.7 -o bake/$pattern
done
for diagnostic in voids compare sight enclosure terrace coverage; do
  g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/$diagnostic.cpp -l:libembree4.so.4 -o bake/$diagnostic
done

