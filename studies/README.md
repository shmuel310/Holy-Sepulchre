# Entrance measurements and photographic sources

Use the [south façade](../tour/bake/portals/README.md), [Edicule entrance](../tour/bake/elevation/README.md) and [inner doorway](../tour/bake/doorway/README.md) guides for interactive readings. The [measurement atlas](../atlas/README.md) brings the studies, plans and tour stops together. [Edicule close-ups](edicule/README.md) describe a separate, higher density extraction of the relief. Keep the original camera and mask with each point set.

## Current model

The comparison in [accuracy.json](../tour/src/accuracy.json) traces rays against the complete 16,110,299-triangle church as decoded for the browser. It uses the following point sets. Coordinates are in metres.

| Area | Point set | Attempts | Model hits | Median absolute depth gap | 95th percentile |
| --- | --- | ---: | ---: | ---: | ---: |
| South façade | [south-entrance.ply](entrances/portico/south-entrance.ply) | 931,088 | 931,088 | 21.4 mm | 140.0 mm |
| Edicule east face | [edicule.ply](entrances/eastface/edicule.ply) | 64,712 | 64,458 | 25.0 mm | 139.1 mm |
| Low door to the burial chamber | [low-door.ply](entrances/lowdoor/low-door.ply) | 193,232 | 193,232 | 3.7 mm | 45.5 mm |

Each point defines a ray from its study's reference camera. The [comparison](../tour/bake/compare.cpp) tests the first intersection along that line within the local depth window. The gap is the difference in depth normal to the elevation, measured in the local frame. The 254 misses remain explicit. Statistics only cover rays with intersections. Occlusions, differently lit detail, foreground objects, estimated scale, common photographic inputs and changes over time all affect the result. A median over visible samples cannot establish the real-world accuracy of the church.

In the church frame X points east, Y up and Z south. For the south façade add (20, 0, 24.165) to the local XYZ. On both Edicule studies the local axes point north, up and east. For a point (x, y, z) add (z, y, −x) to the study origin. That origin is (3.258, 0, 0) for the east face and (−0.790, 0, 0) for the low door. Each folder includes its own metadata. Do not concatenate the PLY files without these transforms.

The [low door metadata](entrances/lowdoor/metadata.json) covers registration, view agreement and estimated scale. Its [retention file](entrances/lowdoor/retained.u8) holds one unsigned byte per PLY row. There are 159,594 ones marking samples retained for modelling. All 193,232 enter the overall check. This file preserves the distinction between points used for geometry and the larger set that passed photographic checks.

To reproduce the three comparisons use [retrace.py](../tour/bake/portals/retrace.py) as described in the [build guide](../tour/bake/portals/README.md#build-and-verify). It checks the PLY digests, decoded vertices and triangle order, every hit or miss and the regional statistics.

## Earlier entrance report

The [original archive](entrances/README.md), [browser metadata](entrances/browser.json), [historical comparison](entrances/compare.json) and its two sets of hit records use **9,660,066 triangles**. The south façade and east face source PLYs are unchanged. A triangle number only identifies a face within one decoded mesh in its original order. Never link a face ID from the earlier archive to today's model. Its verification program and checksums cover the original archive. Use the current scripts for the three-study comparison above.

## Sources and reuse

Keep the credits with each derivative. See the original [south façade](entrances/portico/sources.tsv), [east face](entrances/eastface/sources.tsv) and [low door](entrances/lowdoor/sources.tsv) camera registers for dates, author names, file links and the licence on each photograph. The image registers include repeat camera registrations. The overlapping images and exposure-adjusted colours in the estimated point sets are described in their metadata. The derived point sets are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The [independent 2018 comparison](entrances/photo/front91.json) lists its own source. See the [bibliography and transformation notes](entrances/README.md) for the published elevations, plans and geometric documentation.
