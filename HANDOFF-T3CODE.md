# Aspen model home: handoff for a coding agent (T3 Code)

Goal of the next session: make the build film with **zero morphing and a perfectly constant orbit** by rendering it in real 3D from the model, instead of AI video. Everything you need is in this repo.

## Owner rules (binding, keep in every step)
- No credits spend without the owner's say-so. No deploy or public publishing until the owner says "deploy".
- Nothing from the private LA Rebuild project, `private-assets` or `docs-private` in any prompt, upload or file.
- No secrets, tokens or logins in any file you write or commit.

## 1. Get the files
```bash
git clone https://github.com/LuminousInk/aspen-model-home.git
cd aspen-model-home
```
The repo is private: use a GitHub login or token that has access to `LuminousInk/aspen-model-home`. Do not write the token into any file.
Total size is about 650 MB (largest single file under 100 MB, no Git LFS needed).

## 2. What is where
| Path | What it is |
|---|---|
| `models/aspen-with-site.glb` | House + site (street, driveway, yard, terrain). **The source of truth for geometry.** 63 MB |
| `models/aspen-house-furnished.glb` | House with furnished interiors (for the kitchen flythrough). 38 MB |
| `MASTER-PROMPT.md` | Full spec for the 3D build render: orbit, choreography table, look, QA gates, site integration. **Read this first.** |
| `references/equipment-ref-*.png` | The owner's equipment references (small tools, pallets, container, light stands; no heavy machinery). |
| `renders/keyframes/k0.png … k7.png` | AI keyframes of the build stages (cleared lot → piles → steel → clad → finished). Look reference only. |
| `renders/keyframes/s_c.png, s_f.png, s_m.png` | Finished Coastal / Farmhouse / Mid-Century styles. |
| `renders/keyframes/finished-ground-floor-removed.png` | **Target design**: second floor on grade, deck cantilevered on steel posts, no ground floor. |
| `renders/keyframes/i0–i2.png` | Interior stills (kitchen/living). |
| `renders/films/build-destutter-2k60-upscaled.mp4` | Current best "original" film, de-stuttered and upscaled to 2560×1440 60 fps. Still morphs (AI source). |
| `renders/films/build-destutter-720-master.mp4` | Same, 720p master before upscale. |
| `renders/films/overnight-V2-best-terrain.mp4` | AI video-edit pass with steadiest terrain (still morphs). |
| `renders/films/overnight-V3LOCK-most-faithful.mp4` | AI video-edit pass closest to the original (still morphs). |
| `renders/films/overnight-V1-rejected-redesign.mp4`, `single-take-30s-rejected.mp4` | Rejected attempts, kept for reference of what NOT to do. |
| `renders/films/interior-flythrough.mp4` | Current interior flythrough (14 s). |
| `renders/source-clips/c01–c08.mp4` | The 8 raw AI clips the film was cut from (720p, 24 fps). |
| `renders/overnight-anchors/` | Frames used to lock the AI edits + the overnight log with scores. |
| `site/` | The static website (vanilla JS, canvas + two `<video>`s, configurator). Film goes in `site/video/build.mp4`. |
| `scripts/render-pipeline/` | The earlier in-browser Three.js still renderer (`render.html` + `rdriver.py`). A starting point only; it has no animation. |
| `scripts/destutter.py` | Optical-flow retime + seam morph used on the AI film. |
| `scripts/score_video.py` | Objective scorer: flicker (temporal), terrain flicker (bg_temporal), jerk, camera-path match, sharpness. |
| `handoff/` | Earlier handoffs (Cowork, prompt bible, export report, Google Flow kit). |

## 3. Why the AI route is finished
Every AI attempt (8-clip stitch, 30 s single take, three video-edit passes) morphs the house and terrain, because the model re-invents geometry every frame. Video-edit can repaint but cannot hold geometry. Only a deterministic 3D render guarantees: same house dimensions every frame, terrain that never moves, and a mathematically constant orbit.

## 4. The job
Render the build film from `models/aspen-with-site.glb` in Blender (Cycles/EEVEE), Unreal or three.js. Follow `MASTER-PROMPT.md`. Key facts:
- **Camera:** one constant-speed orbit, no ease in or out. Position = (0.1 + R·sinθ, 7.6, 3.6 − R·cosθ), R = 38, θ linear in time, start at az 180° (ocean/deck side looking toward the street), look at the house centre. 26 s.
- **Orientation:** street at z = −25; garage doors face −Z (street); deck and sliders face +Z (ocean); monoslope roof 8°, rising toward +Z; driveway x 3.5–14; about 60 ft of front yard.
- **Design:** one monoslope roof for all styles; ground floor removed (second floor on grade, only the balcony on steel supports); no solar panels.
- **Construction:** steel only (helical piles, steel beams, light-gauge steel studs, metal deck and panels). No lumber. No heavy machinery. Each part visibly travels in and is placed; nothing fades in. The GLB's `home` group is merged by material, so piles, beams and studs must be built procedurally.
- **Look:** golden hour, warm low sun, one fixed terrain and planting (real-world scanned or high-quality vegetation assets; foliage was the biggest "AI tell"). No haze, no blur, no ghosting.
- **Output:** 2560×1440 minimum, 60 fps, plus a 4K master if feasible. Then encode for the site: `ffmpeg -i film.mp4 -an -c:v libx264 -preset slow -b:v 8500k -maxrate 11M -bufsize 16M -g 30 -bf 0 -pix_fmt yuv420p -movflags +faststart site/video/build.mp4` (~28 MB).

## 5. Check before you hand back
- `python3 scripts/score_video.py your.mp4` → jerk should be near 0 and temporal far lower than the AI films (AI best: bg_temporal 1.40 at 24 fps).
- Step through frames: house footprint identical across the orbit, no terrain movement, no popping plants.
- Open `site/index.html` from a local server (`python3 -m http.server` in `site/`) and confirm the film plays and the configurator still works.
- Commit to a branch, not `main`, and do not publish or deploy.

## 6. Links
- Repo: https://github.com/LuminousInk/aspen-model-home (private)
- Landing-page mockups (Design canvas, private to the owner): https://claude.ai/artifact/YXqkjjLxSMbYMFTNxCbawg
