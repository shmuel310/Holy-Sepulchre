# Church of the Holy Sepulchre
## Jerusalem • Fifth edition • Model, cameras and guided films

Use **church.glb** for 3D editing. Use the separate HTML tour for the interactive visit, narration, photo comparisons, section planes and walking routes. The model combines contemporary photographs with earlier surveys and conservation records. It represents several dates. Measurements describe a reconstruction and cannot be used as field control.

### Measuring the two entrances

The [Edicule study](tour/bake/elevation/README.md) uses a local origin of (3.258, 0, 0). The [south façade](tour/bake/portals/README.md) uses (20, 0, 24.165). Both viewers use the church axes east, up and south. Exported readings store local and church coordinates in metres. Fine and coarse photographic samples can share inputs. Only the reference camera ray yields the recorded depth difference. A nearest point on the mesh can lie on a different surface.

The registered comparisons retain the original mesh and texture. Use the optional [lamp fitting](tour/bake/fittings/README.md) to inspect one interpretation of the July 2018 arrangement. It is separate from the main GLB.

### Detail cameras in the HTML tour

When **Frame detail** is active, the exported PNG records the full position and orientation plus the reduced vertical field of view and off-axis shift. To project a point on the saved frame back into the original study, let (x, y) be image fractions from the upper left. Look up `detail` in the Description field. The corresponding fractions are `u + side × (x − 0.5)` and `v + side × (y − 0.5)`. The [lens notes](tour/rt/fidelity/README.md#framing-a-detail) give the conventions for using the optional wider source lens. Image resolution cannot establish the accuracy of a depicted object.

### Evidence atlas

The [St Helena study](tour/bake/surveyRoom/README.md) uses the same 183 chapel groups and 1,204,011 triangles as the visit. Each of the four shafts has a section at 1 mm intervals from 810 to 2,380 mm above the chapel floor. The sections follow the changing centre of the shaft. A 551 mm east–west chord through the northwest column at 1.4 m is an example of a model reading. Neither the interval between sections nor the displayed precision is a survey tolerance. The two source clouds helped shape the model.

[The carved doorway](tour/bake/doorway/README.md) isolates 332,534 triangles from the detailed chapel mesh, including the floor and passage for horizontal cuts. It preserves the existing vertex positions, texture coordinates and surfaces. A hatch closes the drawing of a cut but has no measurable depth. The frontal sample grid and photographic control points remain separate data. For each local position `[north, up, east]`, the stored church position is `[east − 0.79, up, −north]`. Subtract 0.112 m from `up` for a height above the chapel floor.

The [Edicule section study](tour/bake/sections/README.md) uses a chapel datum 0.112 m above the main floor. It derives two plans and a doorway profile from the released geometry. You can transfer any measured span to the scene using the exported world coordinates. The printed passage outlines and the reconstructed soffit differ. No mesh vertices were changed to make them match.

The [landmark study](tour/bake/landmarks/README.md) retains the marked pixels and the fitted cameras for three locations. The tour can place the 42 eligible points on the original 3D scene. Of the 330 distances, 139 have corresponding reference spans from the model construction. The model and the photo fit share inputs. Compare those readings in the same view, especially before interpreting apparent differences of millimetres.

The [measurement companion](atlas/README.md) overlays retained observations on drawings, floor plans and registered camera views. These are model-frame comparisons. The imagery and constrained resection do not establish absolute accuracy. The 3D ruler snaps to stored samples and does not alter any geometry. The nine image masks were traced against the full bake geometry and use the same camera parameters as the ThreeRT comparison plates.

The [Rotunda registration study](atlas/rotunda/README.md) compares the same features in two camera networks using the original image positions. The 513 mm median difference between reconstructed positions falls to about 25 mm on withheld pairs after a diagnostic similarity fit. Shared cameras limit this check. No diagnostic transform has been applied to the model. The direct camera renders use the existing mesh and 21-view lens solution.

[The arch of lamps](tour/bake/elevation/METAL.md) is a separate optional GLB of the Edicule entrance decoration. Its 36 selectable parts use the original church axes and dimensions in metres. The photograph constrains the view from the front. Mounting depths and hidden profiles are estimated. For an integrated view, [the optional lamp layer](tour/bake/fittings/README.md) fits the backs of the castings to the original Edicule while preserving the sight lines in the July 2018 photograph. It adds a folded inscription band, moves one light and suppresses only the corresponding old fittings. The independent GLB still uses its own profiles. Do not merge it directly into the church without checking overlaps.

The [drum study](atlas/drum/README.md) estimates a 146 mm median recess in the upper tier. Two arcs follow the photographed edges more closely than the original semicircle in nine held-out views. The south-west bay contains an opening with a rail and a closed door. An average profile in the remaining unmeasured bays is an interpretation. The ring axis and main levels remain in the original model frame. Select the optional [photographic profile](tour/bake/drum/README.md) in the HTML tour to compare both versions. The editing model retains the original drum. The [section viewer](http://127.0.0.1:3000/drum.html) uses 7,720 exterior triangles in common between profiles. The hatching fills the section cuts for display. These faces are excluded from measurement.

The [arcade study](atlas/supports/README.md) extracts 16 supports from the fine web mesh. It measures 205 horizontal sections and compares the shapes of two shafts with the eight dimensions used to reconstruct them. The second reading of Harvey's Plate I leaves the horizontal scale and support centres unchanged. Angles and coordinates in this study refer to drawing axes.

### Getting started

1. Extract the whole folder and keep CREDITS.html with the GLB. The model is a large binary glTF 2.0 file. Use a current desktop version of Blender with its glTF importer enabled, or another viewer with EXT_texture_webp and KHR_materials_unlit support.
2. In Blender, use **File → Import → glTF 2.0**. Keep separate vertices at texture seams. Choose a camera and set the render size to 1440 × 900. For example, choose **02 The south courtyard**, then use the menu View → Cameras → Set Active Object as Camera with the camera selected.
3. Use Material Preview or Rendered view and Standard colour management. The angular pale background, atmospheric distance, directional reflections, depth adaptation, lamp halos and animated controls of the HTML tour are separate from this file. Solid view is useful for inspecting the masonry. Geometry is in architectural groups, subdivided by layer and surface. Hide a roof group to look inside.

The model can take several minutes and many gigabytes of memory to load. On systems with limited memory use the HTML tour or rebuild a smaller model from the editable project, using the instructions below.

### Optional camera setup in Blender

The included Python script imports the file in a new background Blender instance. It needs no network access and only uses Blender's bundled Python. Run from the extracted directory, with Blender available on the command line. The output filename must be new.

```sh
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --visit courtyard --save courtyard.blend
```

For a guided movement in a new file, supply a pair of stops listed in paths.json. The script creates a separate animated camera at 24 frames per second. It leaves the static cameras in place. Use the timeline's play button or scrub through the frames.

```sh
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --visit chapel-of-the-angel --to tomb --save into-the-tomb.blend
```

For a single still, replace the save option with `--render courtyard.png --width 1440 --samples 4`. Rendering requires additional memory. The sky outside the church is a solid world colour in this setup. Use the complementary web tour for the complete treatment of light.

### Additional guided camera tracks

Use **guided-cameras.zip** alongside the original **church-model.zip** for the 16-tour edition. The original archive remains usable on its own. Keep both extracted folders side by side and run commands from **Guided-cameras**. Detailed [checks and build instructions](tour/bake/CONNECTIONS.md) are included with the source.

```sh
python tour_sequence.py
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --file ../Holy-Sepulchre/church.glb --tour terraces --seated --save above-the-chapels.blend
```

The following timings use the extended paths at 24 fps. The package contains 161 walks and 20 flights. Five of the flights connect ground and rooftop viewpoints. All five have standing and seated variants, as do all walking tracks. Each SRT file matches its tour at either height.

| Tour | ID | Stops | Time | Voice clips | Captions | Cuts |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| The essential tour | `guide` | 13 | 6:07 | 13 | 47 | 0 |
| Reading the architecture | `architecture` | 16 | 7:18 | 9 | 55 | 2 |
| Chapels and communities | `chapels` | 8 | 4:48 | 8 | 27 | 0 |
| The northern chapels | `north` | 12 | 4:08 | 12 | 36 | 0 |
| Inside the Edicule | `inside` | 12 | 4:14 | 6 | 39 | 0 |
| Below the church | `below` | 10 | 3:38 | 3 | 32 | 0 |
| Under St Vartan | `excavations` | 9 | 3:29 | 0 | 27 | 3 |
| Through the Ethiopian chapels | `passage` | 10 | 4:34 | 0 | 30 | 0 |
| The bells and the two domes | `sky` | 13 | 6:32 | 1 | 40 | 0 |
| Three chapels on the parvis | `western` | 18 | 8:55 | 0 | 54 | 0 |
| The rock of Calvary | `golgotha` | 11 | 4:43 | 3 | 33 | 0 |
| Around the Rotunda | `witnesses` | 5 | 2:28 | 0 | 15 | 0 |
| The choir and three chapels | `choir` | 6 | 3:01 | 0 | 18 | 0 |
| Along the north aisle | `inlays` | 9 | 3:31 | 5 | 27 | 0 |
| Above the chapels | `terraces` | 9 | 4:28 | 0 | 27 | 0 |
| The complete visit | `complete` | 33 | 13:47 | 33 | 109 | 0 |

### Render a guided film with the original model archive

The two included scripts use the cameras and recordings from the visit. Run either command in the extracted folder. A guided film in Blender has a camera scene with movement and a second scene with sound, stop headings and captions in the video sequencer. Play it with the Timeline. Render a frame with **F12**. For a movie choose your output folder, select FFmpeg Video with an MPEG-4 container, H.264 video and AAC audio, then use **Render → Render Animation**. Allow for the memory cost of a detailed scene and the time to render thousands of frames. A finished movie is not included.

```sh
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --tour guide --save introduction.blend
blender --background --factory-startup --python-exit-code 1 --python prepare_blender.py -- --tour western --seated --save parvis.blend
```

The default eye level is standing. Use `--seated` for a lower walking view, `--silent` to omit available speech or `--no-captions` for a picture without lettering. The scripts preserve the shared mesh and original static cameras. On a saved tour they pack the supplied typefaces and selected recordings into the blend file. Narrated stops use synthetic speech. Other stops allow time to read. A cut marks a transfer between unconnected views. Only the sampled transitions indicate a continuous route.

Each itinerary includes a matching SubRip file in **subtitles/**. Timings begin at frame 1 (zero seconds) and assume 24 frames per second. Keep cuts and pauses when editing, or retime the subtitles. The same timings apply at both eye heights. Generate a fresh file with `python tour_sequence.py --tour guide --srt introduction.srt` or check all itineraries with `python tour_sequence.py`. These two commands use Python 3.10 or later and the standard library. No running copy of Blender is needed for them.

| Film | ID | Stops | Time | Voice clips | Captions | Cuts |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| The essential tour | `guide` | 13 | 4:31 | 13 | 47 | 4 |
| Reading the architecture | `architecture` | 16 | 5:38 | 9 | 55 | 7 |
| Chapels and communities | `chapels` | 8 | 2:21 | 8 | 27 | 5 |
| The northern chapels | `north` | 12 | 4:08 | 12 | 36 | 0 |
| Inside the Edicule | `inside` | 12 | 4:14 | 6 | 39 | 0 |
| Below the church | `below` | 10 | 3:38 | 3 | 32 | 0 |
| Under St Vartan | `excavations` | 9 | 3:29 | 0 | 27 | 3 |
| Through the Ethiopian chapels | `passage` | 10 | 4:34 | 0 | 30 | 0 |
| The bells and the two domes | `sky` | 13 | 6:32 | 1 | 40 | 0 |
| Three chapels on the parvis | `western` | 18 | 8:55 | 0 | 54 | 0 |
| The complete visit | `complete` | 33 | 10:57 | 33 | 109 | 9 |

### What is in the model

The full mesh has **16,110,274 triangles**, 2,322 draw groups, 1,121 materials and 372 embedded image maps. The file retains the float32 positions, normal directions and UV seams of the model before web compression. The exporter skips 25 duplicate triangles on the carved door, using double-sided materials. Some unreferenced vertices remain in the buffers. Blender imports 13,189,409 referenced vertices. It imports 135 perspective cameras, comprising one overview and 134 stops.

The origin is the central axis of the Rotunda at the main pavement. One unit is one metre. In the glTF file X increases towards the sanctuary, Y points up and Z increases towards the entrance court. Blender converts (X, Y, Z) to (X, −Z, Y). A shifted local coordinate system is used for the Edicule in the modelling code. Its position is already accounted for in the GLB.

The display export stores an approximation of the tour lighting in linear vertex colours. It includes the light from the sky, lamps and sun. The image maps and these colours multiply together. Roughness, optical effects and tone mapping are approximations. To change the lighting start with a PBR rebuild. The independently editable building generator is in the separate project ZIP. After rebuilding the geometry there, run these commands in its tour directory. They need Node.js, Python, NumPy and Pillow built with WebP support.

```sh
node bake/transfer.mjs
python bake/transfer.py --out bake/export/church.glb
python bake/transfer.py --relight --out bake/export/relight.glb
python bake/transfer.py --draft --limit 768 --out bake/export/draft.glb
python bake/transfer.py --area chamber edicule --out bake/export/shrine.glb
```

The optional relight version uses 783 local lights and one directional source, interpretive intensities and tangent-space normal maps. The consuming application generates tangents. Adjust the world light and exposure to suit the renderer. The optional draft uses the initial movement mesh. The default export includes all surfaces. When selecting an area the adjacent geometry is absent. Expect open boundaries, especially through doorways.

### Camera and evidence files in the original model archive

| File | Contents |
| --- | --- |
| visits.json | The eleven itineraries, stop IDs and descriptions, standing and seated camera positions, vertical fields of view, photo and source references |
| paths.json | 153 guided links (141 floor-level and 12 aerial) sampled in seconds, including both endpoints. Columns are time, position XYZ, camera quaternion XYZW and vertical field of view in degrees. The optical axis points down local −Z. Each link may be reversed. |
| voice/, subtitles/, display.woff2, sans.woff2 | 33 recorded stops, 11 timed subtitle files and fonts. The fonts' licences are supplied with the archive. |
| references.json | Publication links and 52 notes on what is documented, reconstructed or uncertain |
| accuracy.json | Local image-based comparison statistics for three entrances. They do not establish whole-building accuracy. |
| carvings.json, helena-metrics.json | Source and registration data for the object studies and two point clouds from St Helena |
| CREDITS.html, photos.json, maps.json, licenses.json | Sources, modifications, licences and author credits across the complete visit |
| quarter.json | Local footprint database derived from OpenStreetMap |
| SHA256SUMS | Integrity checks for this archive. On Linux run `sha256sum -c SHA256SUMS`. |

### Attribution and use

Retain the authors, source links, licence notices, modifications and attribution records in CREDITS.html with the model and any adaptations. Individual photographs, artworks, scans, maps and software have separate terms, including Creative Commons ShareAlike requirements. Moshe Caine's door scan, two stone studies and two St Helena point clouds are credited under CC BY 4.0. The model includes a registered part of the door scan. The other object studies can be viewed separately in the HTML tour. Map data © OpenStreetMap contributors, ODbL, https://www.openstreetmap.org/copyright. The context buildings are schematic. There is no blanket licence for all third-party materials. Many photographs in the register are for comparison only.
