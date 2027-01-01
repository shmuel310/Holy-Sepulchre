# Guided movement

The development viewer adds 20 walks and eight flights. See the south stair from Calvary, follow the passage out of the tomb or descend from the cupola into Deir es-Sultan. The plan of a route shows travel time before starting. **Skip** brings the selected stop into focus and starts its guide. **Next stop** continues past it. For a shorter visit, turn off **Extended routes**. For instant changes turn on **Reduce motion**.

The 161 walking links use the mapped floors at standing and seated eye heights. Twenty aerial links include five arrivals at ground level. Fifteen are entirely airborne. The animation reverses on **Previous**. These are virtual camera movements through a model. They do not imply access, headroom or permission to move between these places in the real building.

Of 178 transitions in 16 itineraries, 173 have continuous paths. Two gallery moves on the architecture route and three on the excavation route use fades. The gaps avoid an unverified passage or a collision. Camera changes affect neither the geometry nor the historic interpretation.

## Checking the paths

Use the tour directory for the Node scripts after installing dependencies. The full-scene tests additionally need the local scene build and the Embree utilities compiled as in the existing bake.

```sh
node bake/cameras.mjs
node bake/connections.mjs
node bake/connections.mjs --clearance | bake/clearance > /dev/null
node bake/connections.mjs --sight | bake/sight > /dev/null
```

The walking test covers 440,384 positions including both directions. On the new links, the three viewport sizes and two eye heights where applicable give 190,959 paired forward and reverse comparisons. The full mesh queries use the 94,879 samples with distinct camera configurations. Three aspect ratios share the same walk but have different airborne control points. The smallest sampled eye clearance was 0.232 m and the shortest central sight line was 0.482 m to the nearest millimetre. These distances use sampled geometry in the model. The full-mesh search for objects near the eye stops at half a metre. Run the interactive tests from the repository root.

```sh
python tests/approaches.py
python tests/approaches.py webkit
```

To sample only the new links for movement mesh comparisons, use `APPROACHES=1` with `bake/sampling.mjs` and select the same MOVEMENT prefix for sampling and coverage. The reduced geometry can omit small elements in motion. The stationary views retain their original cameras.

## Blender

Extract **guided-cameras.zip** alongside the original **church-model.zip**. Leave the folders named **Guided-cameras** and **Holy-Sepulchre**. The new folder has a README with file paths and runtimes. The original GLB and credits remain in Holy-Sepulchre. The camera archive is self-contained for timing and subtitle work.

To build this companion from the tour directory, supply the original model ZIP as the second argument. Use a new output filename.

```sh
node bake/transfer.mjs bake/export
python bake/camera_pack.py bake/export /path/to/church-model.zip /path/to/guided-cameras.zip
```

The packer checks the original mesh digest, 135 GLB cameras, 153 earlier tracks, 33 narration files, both sets of timelines and the timing of the subtitles. It includes the original font licences and updated credits. In a new metadata export the 161 walks and five arrivals have alternate seated tracks. Existing tracks keep their original samples. The guide includes 16 subtitle files timed at 24 fps. The stand-alone HTML and Blender use the same paths. Playback timing differs slightly because of interpolation, frame boundaries, and fades in the HTML viewer.
