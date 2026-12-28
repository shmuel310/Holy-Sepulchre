g++ -O3 -ffast-math -march=native -std=c++17 -fopenmp -I${EMBREE_INCLUDE:-../scratch/deps/usr/include} bake/audit.cpp -l:libembree4.so.4 -o bake/audit
node bake/routes.mjs && ./bake/audit && python3 bake/audit.py && python3 bake/openings.py
./bake/audit --seated && python3 bake/audit.py --seated && python3 bake/openings.py --seated
