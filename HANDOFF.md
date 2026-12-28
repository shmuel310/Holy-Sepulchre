# Church of the Holy Sepulchre | Handoff
28 December 2026 · Edition 3 · Jerusalem

See the [README](README.md) for local viewing, offline HTML export and build instructions. Open the [illustrated report](docs/progress.html) from your checkout with the local server running on its default port. The [measurement report](studies/entrances/measurement-report.html) also works offline.

## What visitors can use

The model includes the exterior, city context, entrance court, principal chapels, Edicule chambers, lower levels, rooftop courtyard and cutaways. There are 67 viewpoints, including 61 with walking access. Five itineraries draw on 30 stops with synthesised English narration, about eight minutes of speech and 99 timed captions. The gallery contains 525 unique photographic sources.

The full-detail browser model contains 9,660,066 triangles. Movement starts with 1,564,461 triangles. The remaining detail loads by area. Both editions use the same geometry. Mouse, keyboard, touch controls, floor-plan links, a ruler, seated viewing height and fixed views are available. Press P for the plan, H for help or C for captions. The source README explains startup and rebuilding.

## Evidence and limits

The reconstruction uses William Harvey's structural survey, Charles Coüasnon's architectural study, the published 1.20 m horizontal section by Lampropoulos and colleagues, NTUA documentation and licensed photographs. The gallery and survey panels identify the sources and assumptions. The model represents multiple dates, including photographs taken before and after restoration. It does not establish today's arrangement of every furnishing or a fully surveyed record.

The two local photogrammetric checks compared 931,088 points at the south façade and 64,458 at the Edicule entrance with the full-detail mesh. Median differences in depth were 2.1 cm and 2.5 cm respectively. About 5% differed by more than 14 cm. The underlying photographs also informed reconstruction. These figures cannot establish accuracy elsewhere or replace independent survey controls. The in-app ruler reports model distances. No comprehensive registered laser scan of the entire church was available.

## Checks completed on the saved build

- The standing and seated camera checks stayed on the walking surface at 164,328 positions on 82 links in both directions.
- A 1,978-view geometry comparison guided repairs to the movement mesh. The camera could previously see through some ceiling blocks near the Prison of Christ. The repaired doorway was then inspected in the browser.
- The complete and northern itineraries were exercised with audio and caption checks. Audio seeking, automatic advancement and resuming after leaving a stop were verified.
- The floor plan was checked at 11 viewport sizes, including horizontal and vertical model measurements. The photo browser was checked for duplicate entries and forward and backward navigation.
- Each single-file edition was served as one document in Chromium and then disconnected. Walking, plan jumps, rooftop access, a northern route change, reference photos and both depth overlays worked with no outside file requests or reported application errors. The environment disallowed direct file navigation. Physical phone performance and other browsers remain unverified.

## Resume from here

The next task is to finish the inside of the Edicule. The current release already has a walkable Chapel of the Angel and burial chamber. The independent study of the doorway is ahead of the integrated model.

1. Start from edition 3. Leave the existing live site and offline copies intact while working in a separate build directory. See the project README.
2. Read the [doorway study notes](studies/edicule/README.md). Five partially overlapping photographs yielded 497 sparse points on the carved surround. The paired depth samples contain redundant observations and outliers. Inspect their support, mask occlusions and reconstruct only the reliably observed sculpture. Preserve the actual narrow opening and its changing headroom.
3. Revise the central pedestal, carved lintel, openings, lamps, silver relief and marble bench in `tour/model/chambers.mjs`. Model the glazed rock opening on the south wall opposite the bench, using the restoration photograph cited in the [photograph credits](studies/edicule/CREDITS.md) for visual reference only. Keep inferred portions labelled.
4. Recheck the 1.20 m plan, door clearances and both eye heights. Rebuild illumination, the movement and detail geometry, and the affected stills. Re-validate the photograph register, measurement studies and guided routes before replacing any release.
5. For a survey-grade request, obtain a documented, licensed scan or field-control network with known datum, dates and tolerances. Register the model, then check independent points held out of the fit and report residuals by part of the building.
