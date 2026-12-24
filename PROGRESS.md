# Progress

## Done (procedural model, phases 1–2 and part of 3)
- Full massing from `src/house/dimensions.ts`: tilted blade roof with a true oculus, left fin with two arches, upper-left block with slit window and joints, curved balcony band, tapered canopy, right fin, central bay, rear wall.
- Floating basin with LED ring, tree rising to the oculus, animated waterfall into a hollow rock bowl.
- Site: reflecting pool, forecourt, four floating stepping slabs, boulder, right boundary wall with opening, left boundary with canopy, two generic cars, instanced trees and shrubs.
- Triplanar board-marked concrete (panel joints and tie holes, same size on every surface), glass, warm lit interiors.
- Golden-hour sun with soft shadows; dappled shadows come from real tree geometry.
- Hero camera with shifted lens; orbit controls; Hero view, Lift roof, concrete finish and Compare photo (O key) in the bottom bar.

## Checked
- `npm run build` passes (strict TypeScript, no errors).
- Hero screenshot at 1690x931 overlaid on the reference: roof, fins, basin, balcony and windows line up closely by eye (`screenshots/hero-overlay.png`). Not yet measured numerically.
- No runtime console errors in headless Chrome.

## Not done yet
- Walk mode, view presets, time-of-day slider, hotspots, water/sound toggles, save image, loader.
- Post-processing (AO, bloom), quality levels, performance measurement, mobile testing.
- Pool reflection is weak; foliage leaves are coarse; cars are simple blocks.
