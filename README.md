# Aspen model-home page

Private repo. Everything another Claude instance needs to build the Aspen 3D build render and finish the site.

**Start here:** read `MASTER-PROMPT.md` (the full task), then `handoff/` (original spec).

| Path | What |
|---|---|
| `MASTER-PROMPT.md` | Master prompt: deterministic 3D build render, then Higgsfield restyle |
| `handoff/` | HANDOFF-COWORK, PROMPT-BIBLE, EXPORT-REPORT |
| `handoff/google-flow/` | Google Flow / Veo handoff: 4 chained 8 s clips (about 40 credits), prompts, keyframes, QA checklist, paste-ready text |
| `models/` | `aspen-house-furnished.glb` (~40 MB), `aspen-with-site.glb` (~66 MB) |
| `references/` | The owner's 3 equipment reference screenshots |
| `site/` | Current static site (vanilla JS, `video/`, `frames/`, `opener/`). Serve with `python3 -m http.server` |
| `scripts/` | Old Three.js headless render pipeline (Playwright + SwiftShader), helpers |

**New:** see [HANDOFF-T3CODE.md](HANDOFF-T3CODE.md) to pull all 3D files and renders.

## Owner rules (binding)
No credits spend. No deploy or public publishing until the owner says "deploy". Nothing from the private LA Rebuild project, `private-assets` or `docs-private` in any prompt, upload or file. No secrets in files.

## Notes
- The GLBs are under GitHub's 100 MB per-file limit (the larger one is over the 50 MB warning size). Keep the repo private.
- Large intermediate renders and AI clips are not in the repo (they stay out of git); regenerate them.
