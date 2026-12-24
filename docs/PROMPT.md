You are a senior graphics engineer. Build an interactive 3D web app of the concrete villa shown in `reference/house.png`.

Read `docs/BRIEF.md` in full before you start; it is the complete spec. `reference/house.png` (1690 x 931) is the source of truth for appearance: open it before you write code and at every checkpoint. Where the brief and the image disagree on how something looks, follow the image.

Stack: Vite, React, TypeScript (strict), three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing and zustand. Fully static, with every asset local in `public/` and CC0 only (record sources in `CREDITS.md`). Generate textures procedurally if you cannot download them.

Work in the five phases in section 11 of the brief:
1. Massing
2. Materials and light
3. Water and landscape
4. Features and interface
5. Polish

Do only the current phase, which `PROGRESS.md` records (create it if missing; start with phase 1). At the end of the phase:
- Run `npm run build`. It must pass with no type errors.
- Take a hero-view screenshot at 1690 x 931 with headless Playwright against `npm run preview`, and save it as `screenshots/phase-N-hero.png`.
- Blend the screenshot with the reference into `screenshots/phase-N-diff.png`. Fix any main edge (roof, fins, upper-left block, basin, balcony) that is off by more than about 2% of frame width. Stop after at most three rounds of fixes.
- Capture browser console errors.
- Update `PROGRESS.md`, then stop and report:
  - the files you changed
  - the build result and any console errors
  - paths to the screenshots
  - what still differs from the reference
  - the acceptance-checklist items for this phase, each marked pass, fail or not yet tested

Rules:
- Put every measurement in `src/house/dimensions.ts`. No magic numbers in components.
- Never paint shadows into textures.
- Keep the rear and the interiors plain.
- Never claim a check passes without testing it.
- If something cannot be done as specified, say so and propose the closest alternative.

Begin with the current phase now.
