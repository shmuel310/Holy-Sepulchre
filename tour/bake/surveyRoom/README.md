# Inside St Helena

Start `node tour/serve.mjs` from the repository root. Choose **Studies → Inside St Helena**. These links use the default local address.

- [See the whole descent](http://127.0.0.1:3000/#st-helena?at=descent) and the stairs to the Chapel of the Finding. Pick **Across the dome** to see a section.
- [Turn the northwest capital](http://127.0.0.1:3000/#st-helena?at=nw&detail=capital). Switch to **Relief** to compare the carving under several directions of light.
- [Measure the northwest shaft](http://127.0.0.1:3000/#st-helena?page=section&column=nw&mm=1400&beam=ew&scan=stereo). Choose **Read diameter** to mark the ends of a 551 mm model chord. Choose **View in 3D** to cut the column at the same level.
- [Compare a photographic point with a LiDAR point](http://127.0.0.1:3000/#st-helena?at=descent&layer=compare&scan=lidar&both=1&all=1&pick=s1n7w~lhg9t&frame=1). The two readings are about 487 mm apart. Open **Evidence atlas** to locate both points in the broader cloud. In the study, undo the second pick and choose **Nearest surface**. This puts the other end of the ruler on a shaft face, about 44 mm from the first observation.

Drag to turn, Shift-drag to pan and scroll or pinch to zoom. With the drawing focused, arrows turn, Shift-arrows pan and Enter picks at the centre. Home resets the camera. If the two endpoints are behind stone or outside a cut, their pins still project onto the drawing. **Frame the selected points** opens a local crop. **Show context** restores the rest of the chapel. The scale applies to the drawing plane. The distance, rise and horizontal components use the two positions in space.

## Evidence

The interactive drawing uses the same 183 chapel groups as the tour. All 985,146 detailed vertices and 1,204,011 triangles are decoded from `stone.bin` and `zones/chapel.bin`. The visible model omits clear glass. The closest-point calculation includes all faces, even furniture and glass. A hatched section closes the drawing only and cannot be picked. The moving preview may use fewer triangles. Selection and section readings use the detailed geometry.

The four masks identify 39,504, 41,232, 61,264 and 62,176 faces in NW, SW, NE and SE order. They were recovered by generating just the supports with `helenaSupports()`, rounding the coordinates with each release group's frame, then matching all three positions of each triangle and its material to the release. The masks only select existing faces. Geometry, textures, surface normals and colours come from the release.

Moshe Caine's [2022 photogrammetry](https://doi.org/10.5281/zenodo.10308131) and [2021 iPad LiDAR](https://doi.org/10.5281/zenodo.10368580) are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The tour already contains 2,711,072 and 3,000,000 points respectively, in the two preview and two remainder packets. The changes include alignment to the chapel floor and column locations, about 2.7% enlargement of the photographic cloud, colour resampling and millimetre rounding. LiDAR retains the source scale. Both acquisitions informed the reconstruction. Registration, scale, coverage and the geometry chosen for comparison all affect the results. A numerical check on the viewer cannot establish a survey tolerance for the building.

The coordinates are metres east, up and south. Add [68.328, −5.006, 5.622] to local positions to recover church coordinates. A model pick carries its one-based face number and two barycentric weights in millionths on vertices 2 and 3. A scan pick carries its zero-based source ordinal, with the preview before the remainder. The JSON includes both coordinate frames. The atlas uses its own stratified preview. `index.mjs` reversibly converts between the two orders with one offset per stratum. The atlas link is available when **all** picks are scan records.

## Understanding the sections

The four shaft profiles use plane intersections with the detailed triangles at every whole millimetre from 810 through 2,380 above the floor. The horizontal axes meet at the current, slightly shifting shaft centre. A diameter joins the intersections on opposite sides of that centre. The outlines in a saved section come from the intersected surfaces.

The coloured returns in the drawing lie within 60 mm above or below the cut. A point can belong to nearby furnishings. The square search region is 1.36 m across. Each radial difference compares the observation with the reference radius at its own height. A positive value is farther from the axis. The reported 5th, 50th and 95th percentiles include observations within 130 mm of that radius. A 10° sector counts as covered if at least six returns are within 45 mm. Across the full shaft height the photographic set covers 36 of 36 sectors at each column. LiDAR covers 21, 14, 19 and 27 sectors respectively. Changing the cut changes the band counts.

**Nearest surface** searches the detailed mesh from a rounded observation. The archived field was computed before rounding and is itself rounded to millimetres. The two readings can differ. In 462 checks the largest discrepancy was 1.045 mm. The independent Embree check differed from the viewer calculation by at most 0.00114 mm. These numbers test computation and data conversion.

## Reproduce

The checked-in reader is sufficient to visit the study. To rebuild, install the tour dependencies and use Node 24 and Clang with the wasm32 linker. The reference build used LLVM 19. Start in the repository root.

```sh
work=$(mktemp -d)
src=tour/bake/surveyRoom
node "$src/isolate.mjs" "$work"
cmp "$work/release.json" tour/src/surveyRoom/release.json
sh "$src/build.sh" "$work/inspect.wasm"
node "$src/profiles.mjs" "$work"
node "$src/nearest.mjs" "$work"
node "$src/index-check.mjs"
node "$src/pack.mjs" "$work" --check
node "$src/companion.mjs" "$work/st-helena.html"
```

To record a deliberate reader revision, omit `--check` from the pack command. Compiler or package versions can affect the compiled bytes. Check the manifest before replacing any released data. The pack contains the WebAssembly rasterizer, compressed face labels and bundled worker. It contains no duplicated church mesh or scan. The one-file study includes the relevant mesh streams, maps, point records and indices. Put it beside `coverage-map.html` and `church-3d.html` to enable the two optional destinations.

The profile check covers 6,284 sections, 50,272 diameters and 100,544 endpoint checks. The largest width difference from the design profile is 0.106 mm and the largest endpoint replay discrepancy is under 0.0001 mm. `index-check.mjs` checks all 5,711,072 conversions. To recompute the independent nearest-surface comparison, install Embree 4 development files and an OpenMP C++17 compiler. This writes the reference report at `nearest.json`.

```sh
g++ -std=c++17 -O3 -fopenmp -ffp-contract=off "$src/compare.cpp" -lembree4 -o "$work/compare"
node "$src/nearest.mjs" "$work" "$work/compare"
```

The browser tests start a loopback server. Install Playwright and its Chromium and WebKit browsers. Set `PLAYWRIGHT_CHROMIUM` or `PLAYWRIGHT_WEBKIT` if their executables are elsewhere.

```sh
python tests/stHelena.py chromium
python tests/helenaAtlas.py webkit
ROOM_HTML="$work/st-helena.html" ROOM_LOCAL=1 python tests/stHelena.py chromium
HELENA_BOOKS="$work" python tests/helenaAtlas.py chromium
```

The last command requires both companion HTML files in the same directory. `ROOM_LOCAL=1` also tests operation without worker creation. Repeat each command with the other browser engine for release checks.
