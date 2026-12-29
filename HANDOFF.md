# Church of the Holy Sepulchre · Jerusalem

**Fourth edition · 29 December 2026**

[Open the tour](https://shmuel310.github.io/Holy-Sepulchre/) · [Inside the Edicule](https://shmuel310.github.io/Holy-Sepulchre/#edicule?tour=inside) · [Below the church](https://shmuel310.github.io/Holy-Sepulchre/#eastern-stair?tour=below) · [The two chambers in section](https://shmuel310.github.io/Holy-Sepulchre/#cutaway-lengthwise)

Run `node tour/serve.mjs` locally with Node.js 24. See [README.md](README.md) for setup and [the illustrated report](docs/progress.html) for comparisons.

## What changed

The Edicule has a revised Chapel of the Angel, central case, low passage, vaulted burial chamber, bench, window onto the rock and lamp assemblies. Fifteen lamps hang in the chapel and 43 in the chamber. An adjustable longitudinal cut runs through both rooms. Toggle furnishings to see the underlying surfaces. The gallery above the Rotunda, the south entrance, the route to St Helena and the lower stair have also been revised. The gallery and some stair links are virtual. The seated viewpoint changes eye height and makes no claim about physical access.

The site has 86 viewpoints, including 80 for walking and six exterior views, seven floor plans, seven guided routes, 33 synthesised English recordings, 20 timed readings and 170 caption cues. The complete visit links all voiced stops. The other itineraries include readings such as the stone case. There are 564 photographic references. The full-detail browser mesh has 13,393,046 triangles. A lighter mesh is used for movement, and 11 detail packets load by area.

Press **P** for the plan, **V** for a panorama, **I** to inspect a detail, **T** to measure, **C** for captions and **H** for controls. On a small main-floor plan, zoom to reveal additional labels or use the complete stop list. Press **[** and **]** for the previous and next stops. Open the menu to change the eye height or use fixed views.

## How much confidence to place in the measurements

The model draws on William Harvey’s structural survey, Charles Coüasnon’s architectural study, published horizontal sections, NTUA documentation, Moshe Caine’s 3D records and photographs from several dates. The source register and studies in the tour distinguish published measurements, dimensions taken from the model and inferred parts. Lighting, some furnishings, decoration, occluded surfaces, the city context and connections between levels remain interpretive. Dates span restoration work.

The following results measure agreement with data used to build and align the model. Each row is local. Depth differences along photographic rays and distances to the nearest triangle answer different questions. The latter include the furnishings. All distances in the table are millimetres.

| Area and source | Measure | Matched samples | Median | 95th percentile |
| --- | --- | ---: | ---: | ---: |
| South façade | Absolute depth difference | 931,088 | 21.4 | 140.0 |
| Edicule exterior, east face | Absolute depth difference | 64,458 | 25.0 | 139.1 |
| Low passage surround | Absolute depth difference | 193,232 | 3.7 | 45.5 |
| St Helena, photographic point cloud | Distance to surface | 2,711,072 | 23.4 | 223.9 |
| St Helena, iPad LiDAR | Distance to surface | 3,000,000 | 86.7 | 318.9 |

At the outer Edicule entrance 254 samples had no matching intersection. At the low door the median was 2.9 mm for the 159,594 samples used to model the relief and 23.8 mm for the 33,638 excluded observations. Both groups share the same image alignment. At St Helena, the median for the lower stair section was 8.1 mm in the photographic record and 245.1 mm in the mobile scan. The mobile scan’s northern column section became less consistent after revision, with a median of 116.4 mm against 109.6 mm before.

**No independent control survey establishes a tolerance for the church as a whole.** The ruler measures the reconstruction. Do not use these results for construction, conservation work, surveying or physical access decisions.

## Verification and follow-up

- The standing and seated route tests sampled 212,424 positions on 106 links in both directions. All seven itineraries were exercised at desktop and phone sizes, including captions and changes of stop.
- Comparing full-detail browser vertices with their floating-point source gave a 0.682 mm root mean square displacement and a 0.301 mm 95th percentile over 11,008,015 vertices. The maximum of 9.410 mm was in the surrounding city. These figures measure encoding changes only. All 13,393,046 triangles retained their winding and connectivity.
- The GLB passed the Khronos validator without errors or warnings. The export excludes 25 duplicate triangles on the carved door and contains 13,393,021 triangles. The Blender 4.3.2 import was checked with the scripted camera movement in both directions.
- Layout tests covered 11 plan sizes. Further checks covered horizontal and vertical measurements, both one-metre bars, keyboard navigation, focus restoration and automated accessibility checks. Real screen readers and sustained performance on a physical phone remain unverified.
- In a clean Chromium profile with 20 Mbps download and 55 ms simulated latency, the opening image took 0.84 s at 390 × 844 and 1.96 s at 1440 × 900. The first guided stop appeared in 2.06 and 3.02 s respectively. Full 3D controls became available after 12.6 and 13.8 s. Direct links to the burial chamber and Edicule displayed their initial views in 1.66 and 1.45 s. These are single runs on a four-core cloud machine using software rendering. They cannot predict a particular visitor’s device.
- Chromium 156, WebKit 26.5 and Firefox 153 each played and sought through all 33 tracks using a virtual audio output. Firefox and WebKit also completed desktop and phone-size walkthroughs from the south courtyard through the entrance, into the burial chamber and on to the cutaway. The 3D and 360° guides switched to timed text after a simulated output failure. The first panorama was checked on screen before and after turning the view.
- The offline tests verified the embedded files, served one document to Chromium and then disconnected it. Direct file navigation was unavailable in the managed browser. Some mobile file previews disable scripts. In that case use the hosted tour or a local server.

