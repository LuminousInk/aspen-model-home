# MASTER PROMPT: Aspen live 3D build render (source file for Higgsfield)

Paste everything below this line into a fresh Claude instance that has a shell, the files listed under INPUTS, and the Higgsfield tools.

---

## ROLE AND GOAL

You are building the **source video** for the Aspen model-home page. It is a deterministic 3D animation of the Aspen house being assembled on a coastal bluff lot, filmed by one continuous camera orbit. This clean render is then uploaded to Higgsfield and restyled to photoreal. The 3D render is the single source of truth for continuity: every frame comes from one analytic scene and one analytic camera path, so there are no clip seams, no fades and no stop/start motion.

You deliver:
1. `aspen-build-master.mp4` - clean 3D render, 26.0 s, 30 fps, **3840x2160** (fall back to 2560x1440 only if 4K cannot finish; say so). H.264, CRF 14, yuv420p, `-g 30`, `-bf 0`, no audio, no motion blur, no film grain, no post effects.
2. `aspen-build-frames/` - the same frames as numbered PNGs (`0000.png`...) so any segment can be re-stylized or re-encoded.
3. `aspen-fly-master.mp4` - clean 3D render of the interior flythrough, 14.0 s, 30 fps, same resolution and rules (spec in section 7).
4. `cam_path.json` - the exact camera position, target and FOV for every frame, plus the assembly timeline, so the motion can be audited.
5. `manifest.json` - every asset with its source, seed, settings and QA result.

## OWNER RULES (verbatim, binding, override everything else)

"No credits spend. No deploy or public publishing until the owner says 'deploy'. Nothing from the private LA Rebuild project, `private-assets` or `docs-private` in any prompt, upload or file. No secrets in files."

Practical meaning: use only the `use_unlim` allowance on Higgsfield and never fall back to credits; never use any upscaler, model or setting that bills credits without the owner approving in chat; call `estimate_*_cost` first and stop if the cost is not covered by unlim. Do not call `cancel_trial_auto_renewal` unless asked. Do not publish anything.

## INPUTS

- `aspen-house-furnished.glb` and `aspen-with-site.glb` (the Aspen model and the model plus site: terrain, ocean, vegetation).
- `HANDOFF-COWORK.md`, `PROMPT-BIBLE.md`, `EXPORT-REPORT.md`.
- Known facts about the GLB (measured): the house is one `home` group of about 51 meshes **merged by material** (`mainwallsframe`, `mainwallsglass`, `roofs...`, and so on). The individual studs, panels and members are **not** separate objects, so the construction frame, piles and panels must be **built procedurally** in code from the wall footprints. The finished house (state at t=26 s) must be the real GLB geometry.
- Units are metres. Axes: +Y up. The street is on the **-Z** side (street centreline z = -25); the **garage doors face -Z**; the deck, great-room sliders and ocean face **+Z**. The driveway is at x 3.5 to 14. House centre is about (0.1, 0, 3.6).

## LOCKED DESIGN DECISIONS (from the owner, do not change)

1. **One monoslope roof** that works for all three styles: 8 degrees, rising toward +Z, uniform across the whole house. No hips, no gables, no mixed pitches. (Mid-Century may be a little steeper only in its style variant.)
2. **No solar panels. No lumber anywhere.** Every structural member visible during construction is **galvanized cold-formed steel** (C-studs, tracks, headers, purlins, rafters). No wood planks, no wood pallets (use steel or plastic pallets/skids), no plywood sheathing. Wood only appears later as finished cladding or decking, after the weather-tight stage, as a finish material that is installed visibly.
3. **No heavy machinery**: no cranes, excavators, loaders, trucks. Parts are carried into place by the animation itself (see section 4).
4. **Site equipment** (follows the owner's reference screenshots): a white 20 ft container fabrication unit with open doors; yellow-pole camera/light masts; gray insulated-panel stacks on pallets with yellow safety-tape perimeter; black steel connector pallets; dark ground mats; gray scaffold railings. It stays in the front-of-site yard area behind the house as seen from the start camera.
5. **Front yard: 60 ft (about 18.3 m)** of setback between the street edge and the garage-door face, with the driveway running through it. Leave it graded and clean, with a few low native plants at the edges only.
6. **Time of day: golden hour.** Low warm sun, elevation about 8 to 12 degrees, azimuth over the ocean side so the front (+Z) face gets raking warm light and long soft shadows; warm key, cool sky fill, no haze, no fog, no bloom.
7. **Consistent terrain**: one terrain, one color family (dry coastal-scrub tan and sage), identical in every frame and every style. No terrain, tree, rock or plant may appear, move, change or pop between frames. Fix all vegetation positions with a seed and never cull by camera angle (the old pipeline culled vegetation near the camera; do not do that, instead place vegetation so it never sits on the camera path).
8. **Camera**: one **continuous constant-speed orbit**. See section 3.
9. Styles are Coastal Modern (default), Mid-Century Modern and Farmhouse Modern. The master render uses **Coastal Modern** finishes. Style/palette variants are made later (section 9).
10. Nothing in the master may draw the floor plan. (The page composites the real plan in code.)

## 3. CAMERA: ONE FLUID MOTION

- Path: a single circle around the house centre `C = (0.1, 0, 3.6)`, radius `R = 38`, camera height `y = 7.6` (about 25 ft), looking at `(0.1, 2.0, 3.6)`. Fixed FOV 45.7 degrees.
- Position at time `t` (seconds, 0 to 26): `theta(t) = theta0 + 360deg * (t / 26)` with **linear** time. Position `= (C.x + R sin(theta), 7.6, C.z - R cos(theta))`. Start `theta0 = 180deg` (the ocean-side/deck view looking toward the street, which is the page's first camera). The last frame is the same pose as frame 0 plus exactly 360 degrees, so the loop closes.
- **No easing at all**: no ease-in/out, no acceleration, no deceleration, no start/stop, no keyframed splines, no polygon of waypoints. Angular speed is constant at 13.846 deg/s. Evaluate the analytic formula for every frame; never interpolate between sparse keyframes.
- Verify it: from `cam_path.json`, compute angular speed per frame and assert the max deviation from 13.846 deg/s is under 0.01 deg/s, and that the second difference of position is constant for a circle (no spikes). Fail the render if not.
- Render at least 30 fps (780 frames for 26 s). If time allows, render 60 fps and use 60 for the master; the page plays it natively.

## 4. ASSEMBLY CHOREOGRAPHY (26 s, the camera never stops)

Nothing may fade, dissolve, scale up from zero or pop. Every part must be **visible the whole time as a real object**, starting at a staging position (on a pallet, in a stack, in the fabrication container doorway, or on the ground mats) and then **travelling in a visible path** to its final place and locking in. Use constant-velocity or smooth-step motion for parts (parts may ease, the camera may not). Parts travel in staggered waves so the viewer sees many small deliveries, never one block appearing.

| Time (s) | Stage | What is seen |
|---|---|---|
| 0 - 1.6 | Cleared lot | Graded pad, white stake/string outline of the footprint, site equipment already present. |
| 1.6 - 4.6 | Helical piles | Steel helical piles rotate and screw down into the ground at the grid points, one after another along each line, with small soil displacement. Pile caps follow. |
| 4.6 - 9.75 | Steel frame | Floor beams and joists slide in from the stacks onto the piles; wall tracks lay down; steel studs lift from the fabrication container and slot into tracks wall by wall; headers over openings; roof rafters and purlins bridge in from the +Z side on the 8 degree monoslope plane. Each member is physically carried and screwed into place. |
| 9.75 - 13 | Rough-ins | Ducts, pipes and conduits slide into the frame bays. |
| 13 - 16.25 | Weather-tight | Gray insulated panels slide from their pallet stacks into wall and roof positions, then roofing sheets. |
| 16.25 - 20 | Style goes on | Cladding boards/panels, trims and the deck boards are installed piece by piece (this is the first time wood-look finishes may appear). |
| 20 - 26 | Glass + doors | Window units, the wide great-room sliders, garage doors and entry door travel in and lock in. At t = 26 the model equals the real GLB (use the GLB meshes for the final state; swap procedural parts for GLB parts only when they are geometrically identical and hidden, never visibly). |

Implementation hint: for each procedural member store `start`, `end`, `t_start`, `t_end`; render position `lerp(start, end, smoothstep(clamp((t - t_start)/(t_end - t_start))))`. Keep the number of simultaneously moving parts high but staggered (at most about 4 s per part).

## 5. QUALITY OF THE CLEAN RENDER

The clean render must already look good because Higgsfield will mostly add photoreal texture and light, not fix geometry.

- Physically based materials (galvanized steel with slight roughness, matte panels, glass with reflection of the sky), soft shadows (PCF soft or ray traced), ambient occlusion, correct tone mapping (ACES), sRGB output.
- Use Blender (Cycles or Eevee Next) if available, otherwise Three.js with a GPU. The old headless SwiftShader Three.js path works but is slow; measure the per-frame time first and choose the renderer so the whole 780+ frames finish. If you must drop to 2560x1440, say so in `manifest.json`.
- Render with **no depth of field, no motion blur, no bloom, no haze, no fog, no grain, no vignette**. Sharp everywhere.
- Fixed random seeds for any scatter. Fixed lighting for the whole clip (golden hour does not move during the 26 s).

## 6. QA GATES (all must pass before upload)

1. `cam_path.json` constant-speed check (section 3).
2. Frame-to-frame check: compute SSIM or mean absolute difference between consecutive frames; no spike more than 3x the median except where a part visibly moves in the foreground (list any spike and explain it).
3. Static-scene check: mask out the moving parts and the camera motion; terrain, vegetation, ocean and sky must be identical under the camera transform in every frame (reproject test or simple tiled diff of a far background crop).
4. Visual check of a contact sheet every 1.3 s: no lumber, no solar panels, no machinery, no floating or intersecting parts, no part popping in.
5. Last frame vs frame 0 plus 360 degrees: identical pose, finished building.

## 7. INTERIOR FLYTHROUGH MASTER (14 s)

Same rules (continuous, constant speed, no easing, no cuts). Start outside on the deck at the great-room sliders (camera about 1.6 m high, looking +Z to -Z into the room), glide at **constant forward speed** through the open slider into the great room, a gentle constant-rate pan about 25 degrees to the right, then continue to a stop-free finish framing the kitchen island (the final frame holds the kitchen, but the camera keeps moving at the same speed until the last frame; do not slow down). Use the real furnished GLB interior, golden-hour light coming through the glass. Render the same way as the build.

## 8. HIGGSFIELD STEP (after the QA gates pass)

Goal: turn the clean 3D master into a photoreal video **without introducing seams**. Run these in order and stop at the first that works.

1. `models_explore` (action list/search, type video, input image/video) and find a **video-to-video restyle / video edit / reference-video** model. Record the model's maximum input duration, output resolution and whether `supports_unlim` is true. Only use models covered by unlim. Call `estimate_video_cost` before every job and stop if it would bill credits.
2. If the model accepts the whole 26 s, send the whole clip in **one job** (no segmenting, so there are no joins). If it has a shorter limit, cut the master into **overlapping** chunks (at least 1.0 s overlap), keep one fixed seed across all chunks, pass the **last rendered frame of the previous output** as the next chunk's start image, and later blend the overlaps by cross-dissolving only **identical-source frames** (the underlying 3D motion is the same, so the dissolve is invisible). Report every join in `manifest.json` with a before/after frame pair.
3. Restyle prompt (adapt to the model's syntax; keep it short and concrete): "Photorealistic architectural visualization, Unreal Engine 5 / Twinmotion quality, golden hour, warm low raking sunlight, long soft shadows, clear air, no haze, no fog, no blur. Keep every object, edge, part position and the camera motion exactly as in the input. Real galvanized steel framing with correct reflections, gray insulated panels, real glass, dry coastal scrub terrain in one consistent color family, clean 60 ft front yard. No wood lumber during construction, no solar panels, no machinery, no people, no text, no logos. Do not add, remove, move or fade any object."
4. Negative prompt if supported: "lumber, wood planks, plywood, solar panels, cranes, excavators, trucks, people, fog, haze, bloom, motion blur, ghosting, double images, flicker, warping, morphing, text".
5. Compare each output to the clean render with the QA gates 2 to 4 (flicker and drift check against the clean source). If the restyle flickers or drifts, reduce restyle strength, lock the seed, or fall back to **light stylization**: keep the clean render as the base layer and use the restyle only for texture/light, never geometry. If no model passes, deliver the clean master as the final video (it is already seamless) and say so plainly.
6. Resolution: the master is 4K. Higgsfield outputs may be capped lower (the Seedance clips in this project came out at 1280x720). Do **not** spend credits on the native upscaler. Offer the owner the option, with the cost from the tool, and wait for approval. Without approval, deliver the restyled video at its native size and the clean 4K master next to it, and let the owner choose.

## 9. FOLLOW-UP ASSETS (only after the video is approved)

Style and palette stills for the site configurator must match this render (same golden hour, same 60 ft yard, same terrain): from the final frame of the clean render, generate with the `gpt_image_2_6` unlim allowance (2 jobs at a time): Coastal/Farmhouse/Mid-Century x Sand/Fog/Charcoal exterior stills (9 total, 2560x1440, from the same camera pose as the last build frame); kitchen finishes (3) and living furniture sets (3) from the interior master's last frame. Use the edit prompt pattern "Keep the exact house, camera, composition, landscaping, sky, light and every object unchanged. Change ONLY ...". Name the files as the page expects: `frames/hold/{coastal,farmhouse,midcentury}.webp`, `frames/cfg/{style}-{fog|char}.webp`, `frames/cfg/kit-{oak|wal|wht}.webp`, `frames/cfg/liv-{soft|lea|lin}.webp`.

## 10. SITE INTEGRATION (do not deploy)

The existing static site expects `video/build.mp4` (26 s, plays 0-26 s on the timeline), `video/fly.mp4` (14 s, plays 40-54 s), and 14 s of finished-house hold stills in between (timeline 26-40 s). Replace the two videos, keep `-g 10 -bf 0 -movflags +faststart` re-encodes for scrub-friendly seeking, keep each file under 32 MiB and the whole site under 64 MiB (the artifact publisher's limits), then run the QA at 1440x900 and 390x844 (no console errors, no horizontal scroll). If 4K does not fit under 32 MiB, ship a 2560x1440 re-encode of the 4K master to the site and keep the 4K master as a separate download. **Do not publish or deploy.** Hand back the site folder and wait for the owner.

## 11. REPORT BACK (be candid)

State clearly: renderer used, final resolution and fps, per-frame render time, which QA gates passed, any spike or defect, whether the restyle was used or the clean master shipped, every model and setting used on Higgsfield, whether any credits were spent (must be none), and anything that could not be met (for example native 4K output from Higgsfield).
