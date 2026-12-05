# Overnight improvement loop (free Higgsfield unlim only)

Owner rules: NO credit spend overnight (use_unlim: true on every job; if a job would bill credits, stop). No deploy or publishing. Nothing from private projects. No secrets.
Stop submitting new jobs at 07:00 PT (15:00 UTC) or if unlim expires (2026-12-05 22:51 UTC), whichever is first.
Concurrency: 1 video job at a time. Always seedance_2_5, mode video_edit, 720p, generate_audio false, bitrate_mode high.

## Inputs
- Master (de-stuttered, camera fixed): media 87be1137-2d28-4ff8-96c9-52377023a255 = /home/claude/aspen/work/gen7/master_720.mp4
- Style ref (finished Coastal still): job 8ecdb33c-5bf4-4224-9c78-b562687f6999

## Scoring (python3 -I /home/claude/aspen/scripts/score_video.py <cand> /home/claude/aspen/work/gen7/master_720.mp4)
Baseline master: temporal 2.032, bg_temporal 1.943, bg_p99 3.333, jerk 0.06, sharp 413.6
Accept a candidate as BEST only if: path >= 0.8 (camera preserved), jerk <= 0.55 (outputs are 24fps; master resampled to 24fps scores jerk 0.433, bg_temporal 2.063, sharp 404 = the fair baseline; master_24.mp4), bg_temporal lower than current best,
AND a visual check of a 12-frame contact sheet + 3 terrain crops shows no morphing hills, no plants popping, building and steel construction intact, no lumber/machinery.

## USER PRIORITY (00:01 PT): next job after V2 MUST be V3-LOCK. User said V1 is worse than the original; stress that house dimensions and terrain stay consistent and never shift. No external style images ever again.
V3-LOCK params (submit exactly): seedance_2_5, mode video_edit, 720p, generate_audio false, bitrate_mode high, use_unlim true,
 medias: video_references 87be1137-2d28-4ff8-96c9-52377023a255; image_references (frames of the original) 1f88d566-0555-478b-98a0-de1519b72b3a, 42cc6c97-f7f7-4d72-8ce9-f38bc562657c, e7c35ce1-4b79-43e8-b27c-ad2c4153b6bf, c3446110-7e13-44e8-a9bb-c9d780dd8dd9, 4aa75234-06d1-4c83-aa80-7858d970a098
 prompt: see V3-LOCK.txt in this folder.
After V3-LOCK, continue the queue below but every later prompt must reuse V3-LOCK's "keep identical" wording and the same anchor frames; drop V4's "fewer plants" idea and never add outside images.
Also: when judging, compare house geometry against the anchor frames; any change in footprint/proportions = reject.

## Variant queue (submit the next unrun one; mark each done with job id + scores + verdict in LOG below)
V1 (submitted 20:48 PT): long keep/change/constraints prompt + style ref. Job 9e94fb34-e891-4d8b-9bd1-764483a030fd
V2: SHORT prompt, no image ref: "Edit the video: same camera, same house and construction. Make the landscape one fixed real coastal bluff, photoreal drone footage, golden hour. Terrain and plants stay locked in place in every frame. No morphing, no flicker."
V3: video_edit on the CURRENT BEST output (refinement pass), short prompt: "Edit the video: keep everything identical. Only sharpen and stabilise the terrain and foliage into crisp real photographic detail that never changes between frames. No flicker."
V4: V1 prompt but with the style ref replaced by NO ref and the words "matte, dry summer grasses, few large live oaks, simple quiet terrain" (fewer small plants = less to morph).
V5: repeat whichever of V1-V4 scored best (new seed).
V6+: alternate V3-style refinement on the best and V5-style reseeds until the stop time.

## Each check (fires every 30 min)
1. jobs_wait on the active job. Still waiting/in progress -> schedule next check in 30 min, done.
2. Completed -> download to /home/claude/aspen/work/overnight/<variant>.mp4, score, contact sheet, crops. Update LOG. If it beats BEST, copy to best.mp4.
3. Failed -> log it, move on.
4. If before stop time: submit the next variant (for V3 refinements, upload best.mp4 via media_upload/curl PUT/media_confirm first). Schedule next check in 30 min.
5. After stop time and no active job: write a morning summary at the top of LOG, send best.mp4 to the user, and stop scheduling.

## LOG
- 21:22 PT tick: V1 still waiting.
- 21:53 PT tick: V1 still waiting.
- 22:24 PT tick: V1 still waiting.
- 22:55 PT tick: V1 still waiting.
- 23:26 PT tick: V1 still waiting.
- 23:57 PT: V1 DONE (job 9e94fb34). Scores: temporal 2.038, bg_temporal 1.819 (better than master 1.943), bg_p99 3.987, jerk 0.361 (FAIL, master 0.06), sharp 298, path 0.935. Visual: far more photoreal, golden hour, ocean visible, crisp plants, BUT the house design changes over time (gabled steel frame at 9s, flat garage block at 16s, different finish). REJECTED as best (jerk + building morph). Kept as V1.mp4 candidate. BEST remains master_720.
- V2 submitted 23:58 PT, job f63458ba-a633-457f-865c-c17899c4db40 (short prompt, no ref).
- 00:29 PT tick: V2 still waiting; V3-LOCK queued next.
- 01:00 PT tick: V2 still waiting; V3-LOCK queued next.
- 01:32 PT tick: V2 still waiting; V3-LOCK queued next.
- 02:03 PT tick: V2 still waiting; V3-LOCK queued next.
- 02:34 PT tick: V2 still waiting; V3-LOCK queued next.
- 03:05 PT: V2 DONE (job f63458ba). Scores: temporal 1.742, bg_temporal 1.396 (32% better than master@24 2.063), bg_p99 3.227, jerk 0.489 (master@24 0.433), sharp 236 (softer than master 404), path 0.915. Visual vs anchors: house geometry and construction stages match the original closely; adds warm golden-hour grade. ACCEPTED as BEST -> best.mp4. Caveat: softer, slightly more jitter (29 vs 17 dx sign flips).
- V3-LOCK submitted 03:06 PT, job c8bb9a6f-1a0e-41a5-9baf-79a861bfd0c2 (anchor frames, keep-identical prompt).
- 03:38 PT tick: V3-LOCK waiting.
- 04:09 PT tick: V3-LOCK waiting.
- 04:40 PT tick: V3-LOCK waiting.
- 05:11 PT tick: V3-LOCK waiting.
- 05:42 PT tick: V3-LOCK waiting.
- 06:13 PT tick: V3-LOCK now in_progress (rendering).
- 06:45 PT: V3-LOCK DONE (job c8bb9a6f). Scores: temporal 1.96, bg_temporal 1.836 (better than master@24 2.063, worse than V2 1.396), bg_p99 5.057 (spikes), jerk 0.493, sharp 257 (V2 236), path 0.916. Visual: most faithful to the original (geometry identical, no colour grade). NOT best by score; runner-up "most faithful".
- V5 submitted 06:46 PT (last job before stop): V2 short prompt + anchors + keep-identical clause. Job id in next line.
- STOP RULE UPDATE: send the morning summary at the first tick after 07:00 PT even if V5 is still running; then keep ticking only to collect V5 (no new submissions), score it, and report.
  V5 job: 96d708df-1fac-417f-a035-9d49faa340eb
- 07:16 PT: MORNING SUMMARY SENT (best.mp4=V2, V3.mp4). V5 still waiting; collecting only.
