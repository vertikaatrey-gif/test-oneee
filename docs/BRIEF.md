# Build: interactive 3D web app of a concrete villa

## 1. Goal

Build a browser app where a visitor can explore the house in `reference/house.png` in real-time 3D. It opens on the exact view in that image, then lets the visitor orbit, walk around, change the time of day and inspect features.

`reference/house.png` is the source of truth for the look. Open it before writing code and again at every checkpoint. Where this brief and the image disagree on appearance, follow the image.

The image shows only the front. Do not invent elaborate rear or interior design: keep the back plain board-marked concrete with simple glazing, and interiors as shallow lit rooms seen through glass.

## 2. Stack

- Vite, React, TypeScript (strict)
- three.js with @react-three/fiber, @react-three/drei, @react-three/postprocessing
- zustand for UI state
- Fully static, no backend. `npm run build` must produce a deployable `dist/`.
- All assets are local in `public/`. No runtime CDN calls. Use only CC0 textures, HDRIs and models, and list each source in `CREDITS.md`. If you cannot download assets, generate them procedurally.

## 3. Coordinate system and hero camera

Units are metres. **+X** right, **+Y** up, **+Z** towards the viewer. `y = 0` is the ground-floor plinth. `z = 0` is the main ground-floor glazing line. The origin is roughly below the centre of the entrance.

Hero camera, recovered from the image (it is a shifted lens, so verticals stay vertical):

- Position `(-2.25, 1.6, 40)`, looking straight along -Z with no pitch
- Vertical FOV `32.5` degrees at aspect `1690 / 931`
- Lens shift up by 25.3% of frame height: `camera.setViewOffset(w, h, 0, -0.253 * h, w, h)`

At other aspect ratios, keep the whole house in frame. When the visitor leaves the hero view, animate the shift to zero, then call `clearViewOffset()`.

## 4. Geometry

Dimensions are estimated from the image. Put them all in `src/house/dimensions.ts` as named constants, with no magic numbers in components. Tune against the image, but keep the relationships described.

### Main massing

| Element | X | Y | Z | Notes |
|---|---|---|---|---|
| Left fin wall | -19.6 to -18.0 | -0.5 to 10.1 | 2 back to -8 | Full-height blade, runs front to back |
| Upper-left block | -18.0 to -2.3 | 4.5 to 10.2 | 1 back to -8 | Mostly blank concrete, floats over carport and living room |
| Vertical joints in that block | -13.8, -9.9, -6.0 | above the slit | 1 | Dark recessed shadow gaps, about 6 cm wide |
| Horizontal slit window | -17.0 to -4.4 | 6.0 to 6.3 | 1 | Thin, recessed, warm light inside |
| Pier left of living room | -12.0 to -10.2 | 0 to 4.5 | 0.3 | Solid concrete |
| Living room glazing | -10.2 to -1.8 | 0 to 4.4 | 0 | Slim black mullions, curtains, sofa behind |
| Entrance glazing | -1.8 to 1.8 | 0 to 5.6 | 0 | Taller bay with warm vertical light strips |
| Upper central glazing | -2.3 to 2.5 | 6.3 to roof | -1 | Recessed behind the basin tree |
| Upper wall right of centre | 2.4 to 5.8 | 5.8 to roof | 0 | Blank concrete |
| Ground pier right of entrance | 1.8 to 4.0 | 0 to 4.4 | 0 | Solid concrete |
| Ground windows, right | 4.0 to 5.9 and 6.7 to 10.4 | 0 to 4.4 | 0 | Concrete pier between |
| First-floor windows, right | 6.7 to 10.4 and 11.3 to 13.2 | 5.9 to 8.2 | 0 | Concrete pier between |
| Curved balcony band | 1.7 to 16.5 | 4.4 to 5.8 | front edge about 2 | Bows gently forward in plan; hanging plants along the right half |
| Upper canopy / terrace slab | 2.8 to 12.4 | 7.8 to 8.4 | front edge about 2.5 | Tapers to a thin point at its left end; shrubs on top |
| Right fin block | 13.0 to 14.6 | 0 to 9.7 | 1 back to -8 | Stops below the roof, leaving an open gap |

### Roof (signature element 1)

One thin, tilted concrete plane shaped like a blade, not a flat slab:

- Top-surface corners: front-left `(-16, 10.6, 1.5)`, front-right tip `(13.5, 11.7, 7)`, back-right `(14.5, 11.7, -8)`, back-left `(-16, 10.6, -8)`
- About 0.35 m thick with a crisp edge
- It rises to the right, and the front overhang grows from almost nothing at left to a deep, sharp prow at right
- The large soffit is visible from the ground and has concrete panel lines
- Circular oculus: centre `x 0.1, z 0.4`, radius `2.5`, a true hole with visible slab thickness and sky through it
- Walls that meet the roof are clipped to its underside, with no gaps or poke-through. The right terrace and right fin stay open below it.

### Basin, tree and waterfall (signature element 2)

- Round concrete basin shaped like a shallow inverted cone: centre `(-0.2, 5.5)` in XZ, top radius `4.0` at `y 6.4`, bottom radius `3.3` at `y 5.4`
- Cantilevers from the facade; join it with a concealed neck slab running back to `z = -1`
- Ring of warm LED light inset in the underside, just inside the bottom edge
- Tree planted towards the rear of the basin (`z` about 3) and leaning back, crown reaching up to the oculus, top at about `y 10.9`
- Waterfall drops from the centre of the underside in a narrow sheet about 1 m wide
- It lands in a rough, hollowed rock bowl directly below: about 3.9 m wide and 1.9 m tall, from the water level up, with an irregular broken rim

### Carport

- Open bay under the upper-left block, `x -18 to -12`, about 9 m deep, with vertical glazing at the back right
- The left fin wall has two arched openings along its length: one at `z 1.5 to -2.9`, about 2.9 m high, and a narrower one at `z -3.8 to -6.2`, about 2.5 m high
- Two or three black sedans, generic and unbranded

### Site

- Dark reflecting pool: `x -14 to 10.5`, `z 1 to 19.5`, water at `y -0.6`
- Stone forecourt in front of the pool at `y -0.5`; driveway to the carport on the left
- Four broad floating concrete slabs step from the forecourt to the entrance, passing left of the rock bowl. They lie within `x -7 to -1.6`; the nearest front edge is at `z 18`, then about 13, 9 and 4. Tops rise gradually from `-0.35` to `0`. Each has a shadow gap above the water.
- Large natural boulder in the pool: centre about `(5.2, 15)` in XZ, 3.3 m wide, 1.3 m tall
- Right boundary wall at about `x 10.5`, from `z 1` to `z 20`, top rising from `y 3.1` to `y 4.0` towards the viewer, with a long horizontal opening at `z 6 to 12`, `y 0 to 1.9`
- Lower left boundary wall beyond the fin, about 4.5 m high, with a thin canopy
- Planting: fern-filled island at about `x -15 to -9`, `z 5`; a small layered tree in front of the living room; a wide bonsai-like tree in front of the right windows; low shrubs at the front left corner; larger trees behind the house and framing the top corners of the hero view

## 5. Materials

- **Concrete:** warm grey, fair-faced. Panel grid of fine joints and small round tie holes at regular spacing. Subtle tonal variation, light staining, roughness about 0.8. Use world-space or triplanar mapping so panels keep the same size on every surface and never stretch. This finish decides whether the app looks right, so spend time on it.
- **Glass:** clear with a slight warm tint and visible sky reflection; interiors must be readable. Black metal frames.
- **Water:** dark, nearly still, with real reflections of the house and small ripples. Stronger ripples around the rock bowl.
- **Waterfall:** animated streaks from a shader, soft edges, light spray and foam at the base. It must not look like a flat scrolling texture.
- **Rock:** displaced geometry with angular facets, not a smooth sphere.
- **Foliage:** instanced, with varied leaf colour and a gentle wind sway.

## 6. Light

Default is golden hour, as in the image: low warm sun from the upper left and in front of the facade, long dappled tree shadows raking diagonally across the upper-left block, blue sky with thin cloud, and warm interiors.

- Directional sun with soft shadows, plus sky or HDRI ambient light
- ACES or AgX tone mapping and sRGB output
- Restrained post-processing: ambient occlusion, light bloom on lamps only, antialiasing
- The dappled shadows must come from tree geometry or a light cookie, not be painted into the concrete

## 7. Features

1. **Hero view** on load, with a slow, very small camera drift that stops on interaction.
2. **Orbit:** damped, limited so the camera never goes below ground or inside solids.
3. **Walk:** eye height 1.6 m, WASD plus mouse on desktop and a thumb stick on touch, with simple collision. The visitor can walk over the stepping slabs to the entrance.
4. **View presets:** Hero, Entrance and waterfall, Under the roof, Carport arches, Terrace, Aerial. Smooth transitions of about 1.5 s.
5. **Time of day:** slider from morning to night that drives sun, sky and exposure. Interior lights, LED ring and slit window fade on at dusk.
6. **Concrete finish:** warm grey (default), light, charcoal.
7. **Lift roof:** animates the roof upward to reveal the plan below, and back.
8. **Hotspots:** five small markers with a title and one sentence each: roof and oculus, basin, waterfall, concrete, arches. Hidden when occluded.
9. **Water on/off** and **sound on/off**. Sound is off by default.
10. **Save image:** downloads a PNG of the current view without UI.

## 8. Interface

- The house fills the screen. Keep the UI small: one slim bottom bar, icons with text labels, collapsible.
- Neutral off-white and dark grey, one clean sans-serif, no gradients or glass-effect cards.
- Real loading progress, then a soft fade into the hero view.
- Works on mobile, by keyboard, with visible focus states. Respect `prefers-reduced-motion`.
- If WebGL is unavailable, show the reference image with a short message.

## 9. Code structure

```
src/
  house/      dimensions.ts, Roof, Basin, UpperBlock, RightWing, Carport, Glazing, Interiors
  site/       Pool, SteppingSlabs, Boundary, Planting, Rocks, Cars
  materials/  concrete, glass, water, waterfall
  scene/      Lighting, Sky, Effects, cameras/
  ui/         BottomBar, Hotspots, Loader
  state/      store.ts
```

**Optional real model:** if `public/model/house.glb` exists, load it in place of the procedural `house/` components and keep all other features. Map materials by name, and lift the object named `Roof` for the roof feature.

## 10. Performance

- 60 fps on a mid-range laptop and at least 30 fps on a recent phone
- Instance foliage and repeated parts, merge static geometry, cap pixel ratio at 2
- Three quality levels chosen automatically, with a manual override. Low quality reduces shadows, reflections and post-processing first.
- Initial download under 15 MB

## 11. Build order

Work in phases. At the end of each one, run the build, take a hero-view screenshot at 1690 x 931, compare it with the reference, fix what is off, then stop and report before continuing.

1. **Massing:** plain grey geometry, hero camera, and a dev-only overlay of the reference image with an opacity slider (toggle with `O`).
2. **Materials and light:** concrete, glass, sky, sun, shadows, interiors.
3. **Water and landscape:** pool, waterfall, rocks, trees, planting, cars.
4. **Features and interface:** everything in sections 7 and 8.
5. **Polish:** performance, mobile, accessibility, `README.md`.

## 12. Acceptance checklist

Report pass or fail for each, with screenshots:

- [ ] In the hero view, main edges (roof, fins, blocks, basin, balcony) fall within about 2% of frame width of the reference
- [ ] Roof is one tilted, tapering plane with a sharp right-hand prow and a true circular hole
- [ ] Basin visibly floats, with its tree rising towards the oculus and water falling into the rock bowl
- [ ] Concrete panel size is consistent everywhere, with tie holes and no stretching
- [ ] Diagonal dappled shadows fall across the upper-left block
- [ ] Pool reflects the actual house
- [ ] No gaps, z-fighting or walls poking through the roof from any preset
- [ ] All ten features work on desktop and touch
- [ ] Performance targets are met, with measured numbers
- [ ] `npm run build` passes with no type errors and no console errors at runtime

Do not claim a check passes without testing it. If something cannot be done as specified, say so and propose the closest alternative instead of silently simplifying it.
