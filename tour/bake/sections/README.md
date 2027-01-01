# Reading the Edicule in section

Open [Inside the Edicule](http://127.0.0.1:3000/#survey) and choose **Plan ruler**. The [low passage at 1.20 m](http://127.0.0.1:3000/#survey?height=120&span=middle&layer=both&source=model) is a useful starting point. On the left is the burial chamber. On the right is the Chapel of the Angel. North is up. In the elevation, you are looking west, so north is on the right.

Choose a reading or place two marks. Select a number in either column to see its endpoints. **See in cutaway** transfers the pair at the same height into the 3D tour. **Plan** there returns to the drawing. For a custom measurement, the selected layer identifies the source. In an overlay, free marks refer to the drawing. **Snap to edge** uses the cut mesh. Drag a mark to adjust it. The arrows and Enter also work, with Shift for smaller movements. The target button recentres a measurement after zooming.

## Sources and coordinate system

| Height above chapel floor | Published drawing | Size in pixels | Pixels per metre | Pixel at local origin |
| --- | --- | --- | --- | --- |
| 1.20 m | [Lampropoulos et al., 2022, Fig. 2](https://doi.org/10.3390/heritage5010004) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 2094 × 1567 | 233.5 | 1046, 785.6 |
| 1.30 m | [Georgopoulos et al., 2017, Fig. 14](https://doi.org/10.5194/isprs-archives-XLII-5-W1-487-2017) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | 693 × 529 | 78 | 346, 265 |

The published images have been cropped and converted for the viewer. Each uses its own printed metre bar. The existing registration in [measures.mjs](../../model/measures.mjs) converts eastward and southward pixel offsets to local X and Z. The model origin of the Edicule is 0.79 m west of the Rotunda centre. Its chapel datum is 0.112 m above the main floor. Thus a local pair (x, z) at height h appears at (x − 0.79, h + 0.112, z) in the scene.

The circles, corners and bench edges in [planReadings.mjs](../../src/planReadings.mjs) are visual estimates. A pixel corresponds to approximately 4.3 mm or 12.8 mm. Ink width, hatching, registration, reconstruction and the subject of each drawing matter more than the number of decimals in an export. Some marks are conventions for masonry below the section. The lower drawing helped constrain the model. Agreement does not independently verify it.

## What the lines mean

[generate.mjs](generate.mjs) intersects 1,958,789 triangles across 140 opaque fixed groups of the detailed shrine with planes at Y = 1.312 and 1.412 m. It uses the same decoded vertex positions as the viewer. The study excludes glazing, separate neighbouring structures, animated effects and loose fittings. It includes backing faces. A line can therefore belong to a surface that is normally hidden. Shaft centres come from opposite extrema of the section of each circular shaft. All twelve rings have 24 sides. Two of them stand forward of the drawn circles near the carved door.

The two cuts have 10,231 and 10,787 segments. SEC1 stores display coordinates as signed 16-bit integers in steps of 0.2 mm. The preset calculations precede that rounding. [catalogue.json](catalogue.json) records the input hashes, endpoints and the sampled doorway profile. JSON exports preserve source attribution, pixel positions, 3D coordinates and a link. The upright diagram shows the widest uninterrupted band in a straight westward view, ignoring gaps of 0.5 mm or less. It samples heights from 0.960 to 1.300 m every 5 mm within a lateral window from −0.320 to 0.396 m.

| Measurement at 1.20 m | Width |
| --- | ---: |
| Drawn passage, 0.40 m west of the local origin | about 0.66 m |
| Model section along that line | about 0.47 m |
| Straight view under the carved lip, X from −0.07 to 0.28 m | about 0.15 m |
| Straight view through both ends, X from −1.12 to 0.28 m | about 0.11 m |

The model has an opening at 1.240 m and none at 1.245 m in this test. The second published diagram still shows a passage at 1.30 m. The diagrams document masonry. The reconstructed soffit is a photographic interpretation. Neither justifies a claim about the precise height of the opening, safe clearance or accessibility.

## Rebuild and check

Run from `tour/` with the detailed mesh and the original study images available in `dist/data/`. Use `node bake/sections/generate.mjs` to regenerate the section file and catalogue after a geometry revision. Review changes to all counts and registrations before replacing the evidence.

```sh
node bake/sections/generate.mjs --check
node bake/sections/check.mjs
node bake/sections/companion.mjs /tmp/edicule.html
```

For a separate geometric check, use the complete opaque reference captured by the [ThreeRT study](../../rt/fidelity/README.md). The Python test uses NumPy to intersect rays with triangles in the YZ projection. Its 406,688 rays test both projection depths at all 71 heights. With 0.125 mm spacing, all 114 open bands agree within 0.063 mm at both edges. The other 28 bands are closed. This is a numerical consistency check on the same mesh.

```sh
node rt/fidelity/capture.mjs /tmp/sep-reference generate
python bake/sections/rays.py /tmp/sep-reference
cd ..
python tests/planRuler.py chromium
python tests/offlinePlan.py /tmp/edicule.html chromium
```

Repeat the browser tests with `webkit`. The standalone page embeds the four comparisons, drawing scales, cut lines and door profile. Place it next to `church-3d.html` for the optional links into the tour. The separate 3D download requires internet access for geometry. The two updated offline editions include the plan ruler directly.
