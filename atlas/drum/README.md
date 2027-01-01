# The Rotunda drum

The twenty arches directly below the dome lining are a separate tier from the column arcade. A blind arch frames masonry, with a short return from the face of the wall to the stones at the back. One arch on the south-west side has a rail and a doorway. No access beyond that door is inferred.

Bay numbers here follow the modeller’s loop in [anastasis.mjs](../../tour/model/anastasis.mjs), plus one for visitors. Bay 01 faces the parvis, 06 faces the sanctuary, 11 faces north, 16 faces west. A 0-based index appears in the numerical files. The directions describe the model axes. The basilica is rotated with respect to true north.

## Observations

The estimate comes from the registered photographs described in [Beneath the Rotunda](../rotunda/README.md). All lengths are in a local reconstruction. The photographs include overlapping exposures, and many of the same cameras were used to estimate scale and pose. Numbers rounded to millimetres are useful for comparing the calculations. They do not imply millimetre accuracy in the building.

| Test | Result | Interpretation |
| --- | ---: | --- |
| Median recess from 37 comparisons in nine bays | 146 mm | 13 contributing camera frames |
| Median over nine bay medians | 146 mm | Reduces the influence of bays with many pairs |
| Recess after omitting one camera at a time | 143–147 mm | Sensitivity within the same network |
| Two sparse point fits, before rescaling | 147 and 140 mm | 1,009 and 873 features, shared cameras |
| Three supplementary comparisons in two bays | 141–152 mm | Fewer registered features in at least one view |
| Inner span and width of each arch ring | 1.59 and 0.38 m | Medians from fitted outlines |
| Door lintel depth from arch face | 0.66 m | Relative fit to four visible corners, 0.62–0.71 m in omission trials |

The released 5.1 geometry repeats a semicircle with a 1.712 m opening and 0.357 m recess. The proposed profile uses a pair of circular arcs. Their centres lie on the springing line on opposite sides of the arch centre. With half span *w* and a centre offset *a*, the radius is *w* + *a* and the rise is √(*w*² + 2*a w*). The median parameters suggest an inner rise near 0.95 m. The median across the nine photographs tests shape. A separate first-harmonic estimate of springing level around the drum gives a mean of 19.16 m with 43 mm residual scatter. The apparent tilt may belong to the camera network. Applying that tilt to the church would require further control.

William Harvey’s [1935 structural survey](https://archive.org/details/churchofholysepu0000harv), printed pp. 25–26, item 20, refers to the upper blind arcade and proposes returning a niche from St Anne’s. Figure 106 shows the detached niche. This is a historical recommendation. It cannot identify a present-day aperture or establish the shape of the modern recesses.

## Method

1. **Registration.** Use the archived 21-view network, its original centre, rotation and radial lens model for each camera. A robust cylindrical fit to the features between 16.51 and 19.21 m observed in at least three photographs gives the wall frame. The rounded radius of 10.51 m is also the model radius. The second, 16-view network supplies a separate comparison. No transformation is applied to the model.
2. **Relief.** For each bay select photographs with seven or more feature observations in the lower band. One full-resolution original, onion3, was unavailable in this set. The other 16 eligible originals yield 214 candidate pairs across the drum. A test needs a change in tangent and vertical ray slopes of 0.25 to 1.32 per metre of radial depth. Rectify each frame at 135 pixels per metre and compare three strips on a 0.018 m grid. The central strip runs from −0.49 to +0.49 m of wall arc. The flanks span 1.13 to 1.56 m on each side. All strips sample heights of 16.45 to 19.06 m.
3. **Depth search.** Intersect each camera ray through a trial surface with the reference cylinder. Sample both rectified images at these intersections. Compare the locally filtered, contrast-normalised signals over displacements from −0.20 to +0.48 m in 0.01 m steps. Require at least 52% usable area per strip, a peak correlation of 0.25 or better, and a 0.035 margin over peaks at least 70 mm away. Refine a peak with the neighbouring two scores. Exclude searches ending near the limit and wall readings differing by more than 50 mm. Subtract the mean wall displacement from the centre. A photograph with a foreground obstruction can fail the check even if its camera is well registered.
4. **Supplement.** In the eleven other bays, retry with the same original set and at least 50% of each strip within the frame. Keep the photometric thresholds unchanged. Three additional pairs pass. They are shown separately. A lack of matches cannot be used as a measurement of zero.
5. **Shape.** Fit two edges and the shared centres to one rectified photograph per bay from a manually selected starting region. The score is the local contrast along both intrados and extrados with a weak penalty for large departures. For each bay, estimate shape again from the other eight and test in a different photograph. No camera used for fitting outlines is used for these checks. Let all shapes translate on the check view. Median edge contrast scores are 0.391 for the release, 0.832 for a resized semicircle and 1.323 for two arcs. The two arcs win in all nine tests. These are relative contrast scores affected by shadows, perspective and local texture. They are not probabilities or independent depth checks.
6. **Doorway.** The five views of bay 18 recorded in gate.json show a deeper opening. Four show the lintel. Align by crown and jambs and fit opposite visible lintel corners using the same cylindrical ray equation. The opening is assumed upright and parallel to the wall. The upper rail is fitted as a horizontal line. Projected frame thickness, a shadow boundary and the door itself can be hard to distinguish. The complete return depth and the connection to the roof remain uncertain.

## Repeat the calculations

Use Python 3.11 or newer with NumPy, SciPy, Pillow and OpenCV. The recorded run used NumPy 2.3.5, SciPy 1.17 and OpenCV 4.12. Run here with the two registered camera records in the sibling sources folder.

```sh
python assess.py
```

This checks every candidate count, stored match, parallax, retained score, comparison and local door fit. It independently fits both point networks and checks that the ray intersections project back to the original pixel positions. The assertions use the stored rounded values. Individual OpenCV implementations can differ in the last digits.

The rectified details are crops of Wikimedia Commons originals. Each retains the source's licence. [originals.json](originals.json) provides the file titles, authors, years, source links, original pixel sizes, licence links and SHA-256 values. [images.json](images.json) identifies the camera for each redistributed crop. The camera parameters were fitted using 1,280-pixel study copies. For the full image pass, place the corresponding original JPEGs under originals using their short keys as filenames or set DRUM_IMAGES to that directory. The code reads the originals locally and checks each digest. The original full-resolution files are separate from the repository.

```sh
python relief.py
python extension.py
python tracearch.py
python compare.py
python gate.py
python assess.py
python catalog.py --out assets
```

The contact sheet produced by tracearch.py is local diagnostic output. The source images have been cylindrically reprojected and cropped. Black corners are outside the original frame. No missing stones have been painted in.

## Examine the three-dimensional section

Open [Twenty arches below the dome](http://127.0.0.1:3000/drum.html) on the local server or use the separate single-file drum.html in a browser. Start with bay 18. Choose **Exterior** to see the door on the roof side. The two doors are shown in their estimated positions. The surviving evidence here does not resolve the passage between them.

Drag to turn the model and shift-drag to pan. **Full ring** shows the whole tier. Pick a surface on the ring to select its bay. Use **M** to measure points on the visible surfaces, **C** to compare profiles and **P** for a circular plan. **Show evidence** includes the source of the depth reading, a section diagram and the original camera pairs. The photograph at the right always looks toward the inner wall. The image credits include a link to the original and its licence.

The viewer includes the original 25,760 inner triangles and the 62,834-triangle alternative. Both use the same 7,720 exterior triangles. The exterior extraction replays upperDrum to identify the surfaces, then checks the quantized triangles against the released Rotunda mesh. Only matched source triangles are used. The hatched faces seal the display cuts on a 54° sector. They have no measurement data and cannot be selected. The viewer reuses the WebAssembly renderer source from the arcade study, with its own directional light, shadow map and ambient shading. Model ruler readings are straight-line distances. They use the geometry active when the points were picked.

The five door details include four views of the lintel. Six distinct check photographs supplied the nine blind-arch comparison crops. The displayed outlines on those crops are predictions from other bays, translated as in the contrast test. The two supplementary bays show the median locations of the three comparison strips. Eight other bays have a photograph but no local depth estimate.

To build from the distributed assets, run these commands inside atlas/drum. The Python builder requires NumPy and Pillow. The HTML contains embedded fonts. The single-file version also carries the compressed geometry, texture maps, photograph details, resources and credits.

```sh
python build.py
python build.py --local drum.html
```

To repeat the mesh extraction after installing the tour dependencies, run `node release.mjs ../../tour assets`. The optional assets directory takes precedence over tour/dist/drum when rebuilding. The builder verifies source files and geometry extracts by SHA-256. The 35 image details can be regenerated with catalog.py using the separate full-resolution photographs.

With Python Playwright and its browsers installed, run the following. Use CHROMIUM for a custom executable path, AXE_PATH for a local axe.min.js and SHOTS for an optional screenshot directory.

```sh
python test_study.py chromium
DRUM_HTML=drum.html python test_study.py webkit
DRUM_HTML=drum.html python test_study.py firefox
```

## Compare the photographs and surfaces

Choose **Compare 3D** on a photograph. The divider reveals the unrolled photograph at left and a ray-projected view of the selected 3D surface at right. Drag it or focus the handle and use arrow keys, Home and End. Switch profiles with **C**. The comparison is independent of the angle and light of the cutaway. Both models use the same placement. The current bay, photograph, divider and placement are in the URL. For example, open [the fourth doorway detail](http://127.0.0.1:3000/drum.html#bay=18&split=0.5).

Every sample column uses a vertical plane through the camera centre and a point on the reference cylinder. Intersect the visible triangles with this plane, interpolate reciprocal horizontal range along the segment and recover barycentric coordinates before shading. A ray that hits no triangle displays dark hatching. A single camera transform applies across the section. The surface colours come from the model materials.

Camera only uses the common cylinder and network registration. The optional local fit applies a rigid placement to both profiles. A supplementary bay moves along the face normal by the median wall offset. The nine checked bays also rotate to the arch centre and translate vertically to the estimated spring height. In the second photograph this includes the translation for the held-out two-arc estimate. The doorway uses the mean crown and jamb position, then the same two-coordinate grid offsets as the lintel fit. Neither model is scaled. Eight bays have no local fit. These placements test the appearance of the geometry and share observations with the estimates.

The WebAssembly program in compare.cpp includes the orthographic renderer from the arcade. The additional cylinder projection operates on the same in-memory vertices. To reproduce with LLVM and LLD 19, use the following in atlas/drum.

```sh
sh compile.sh
cmp assets/view.bin ../../tour/dist/drum/view.bin
PROJECTIONS=1 python test_study.py chromium
```

The projection test uses the original forward ray equation in photo.js to locate a selection of hit points from the inverse renderer in the camera grid. It checks all 35 photographs in both profiles and both placement modes. A small numerical error describes only this round trip. A close image match can still hide incorrect dimensions.
