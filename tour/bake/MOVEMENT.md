# Detail during guided movement

The moving view retains nearby sections of the original stonework, railings and fittings once their rooms have loaded. This affects walking, aerial movement and guided connections. The viewer uses the same vertex buffers, textures and lighting. Low power keeps the smaller movement mesh. Stationary views, section cuts, ThreeRT and the measuring tools retain their existing geometry.

For a visual check, take **The choir and three chapels** and follow the aisle out of the sanctuary, or go from Calvary to the Chapel of Adam. Look at the diagonal grilles, the turned balusters, the left wall of the stair and the arch framing the mural. In **Adaptive**, the polished rail in the sanctuary uses 10,794 triangles while moving past it instead of 564. It uses all 14,578 when stationary. Loading a room is still asynchronous.

## What the checks measure

The file **movingDetails.mjs** selects 85 named material groups. Region masks use the same 19 areas as the renderer. The 33 partial selections are runs of complete triangles counted in the decoded original index, in submission order. Adjacent runs may include a few extra faces to avoid cutting small courses of stone. Together the partial arrays require up to 1,034,400 additional bytes before GPU upload. The viewer discards them with the room on devices that unload distant rooms. The camera and room visibility tests evaluated front and rear intersections, retained original surfaces and the cost in extra faces per region.

The index order check guards against using the stored ranges on regenerated meshes. If a group is changed, the renderer falls back to its regular movement level. The audit verifies all selected faces in their original group and winding. It also corrupts a copy of each selected index in memory to check the fallback.

The depth test below uses the actual quantized positions and decompressed indexes from **dist/data**. The comparison assumes that all 14 room packets are resident. It tests the regional visibility masks before final frustum and object rejection. Clear glass does not write depth and is excluded from both intersection meshes. Texture alpha, reflections and illumination are outside this test. The reference is the stationary model. Distances describe rendering differences within a reconstruction and are independent of building measurement accuracy.

At a 16 by 10 aspect ratio, the test uses the vertical FOV of each camera and forwards rays with the same basis as the renderer. A large gap means that the moving surface lies more than the greater of 0.42 m or 17% of the reference depth behind the first opaque surface. Missing backgrounds count as gaps. The denominator includes reference intersections within 48 m along the camera axis. Ordinary uses the first movement mesh, detailed uses the enhanced room mesh when available. Both use the original aerial mesh outdoors.

| Test | Reference hits | Standard before | Standard after | Detailed before | Detailed after |
| --- | ---: | ---: | ---: | ---: | ---: |
| 7,810 intermediate views at 96 × 60 | 43,542,188 | 189,153 | 115,012 | 86,538 | 42,394 |
| 6,635 views including stops at 88 × 55 | 31,077,608 | 136,117 | 81,842 | 62,868 | 30,299 |

These are counts of large gaps, not a percentage of the building measured. A few views have slightly worse results. In 11 selected browser comparisons at 1,184 × 740, the mean frame time on this machine rose from 50 to 52 ms in standard software movement. The detailed comparison rose from 54 to 55 ms. The sample covers especially challenging views on the guided routes. Performance depends on the renderer and device.

## Reproduce

Run the Node check from the tour directory. It needs installed dependencies and the checked-in distribution. Building and comparing geometry for the other tests also requires a working C++17 compiler, OpenMP and Embree 4. Choose an empty temporary folder with at least 1 GB free. The binary input is kept outside the project. The comparison can take several minutes.

```sh
node bake/movement.mjs
work=$(mktemp -d)
node bake/movement.mjs "$work/groups"
g++ -O3 -std=c++17 -fopenmp bake/movement.cpp -lembree4 -o "$work/movement"
INTERVAL=363 IN_BETWEEN=1 node bake/sampling.mjs "$work/half" --probes-only
"$work/movement" "$work/groups" "$work/half.probes" 96 > "$work/half.tsv"
INTERVAL=421 node bake/sampling.mjs "$work/all" --probes-only
"$work/movement" "$work/groups" "$work/all.probes" 88 > "$work/all.tsv"
```

The four lines of the report match the four result columns above. The TSV adds the view identifier, region and smaller depth differences. From the project root run **python tests/movement.py** and **python tests/movement.py webkit** to check the served 3D tour. Both tests compare the moving and stationary indexes, then switch to Low power and back to Adaptive.
