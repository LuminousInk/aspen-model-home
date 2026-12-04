# Aspen build film - Google Flow handoff (under 50 credits)

Goal: a smooth, single-direction orbit film of the Aspen model home being built on an ocean bluff, made from 4 chained Veo clips in Google Flow, for under 50 credits.

## Owner rules (binding)
- No deploy or public publishing. Nothing here goes live until the owner says "deploy".
- Use only the files in this zip. Do not add anything from any other project, private folder or account.
- No secrets, tokens or logins in any file you return.

## Credit plan: 4 x Veo 3.1 Lite = 40 credits
Prices to expect (verify on the Flow model picker before you press Generate): Lite 10, Fast 20, Quality 100 credits per generation, and a free account gets 50 credits per day.
1. Model: **Veo 3.1 Lite** (720p, 8 s). Fast is reported to retire on 5 Dec 2026 and Extend was reported retired on 5 Nov 2026, so this plan uses neither.
2. Mode: **Frames to Video** (first frame + last frame).
3. **Outputs per request: 1.** Credits are charged per generation, not per request. Two outputs doubles the cost.
4. Run exactly 4 generations (40 credits). A 5th would hit 50, which is not under 50. There is no budget for retries today. If a segment is bad, wait for the next daily credit refresh and redo only that segment.
5. If the model picker shows different prices or the free tier cannot use Lite, stop and report what you see before spending anything.

## The 4 segments
Each clip starts on the still the previous clip ends on, so the story chains: lot -> piles -> steel frame and roof -> clad -> finished.

| Seg | First frame | Last frame | Prompt file |
|---|---|---|---|
| 1 | frames/01_seg1_START_cleared-lot.jpg | frames/02_seg1_END_seg2_START_helical-piles.jpg | prompts.md, Segment 1 |
| 2 | frames/02_... | frames/03_... | Segment 2 |
| 3 | frames/03_... | frames/04_... | Segment 3 |
| 4 | frames/04_... | frames/05_seg4_END_finished-coastal.jpg | Segment 4 |

Optional (do not spend credits on these): alt_finished-farmhouse.jpg and alt_finished-midcentury.jpg are other finishes for a later run.

## Steps
1. Open Flow, create a new project, pick Veo 3.1 Lite, 16:9, 8 s, outputs 1.
2. Choose Frames to Video. Upload the first and last frame for Segment 1. Paste the Segment 1 prompt and the negative-prompt line from prompts.md.
3. Generate. Do not regenerate. Review it against QA.md. Download the original-quality MP4 as seg1.mp4.
4. Repeat for Segments 2-4, always using the stills in the table (not a screenshot of the previous clip, so the join frame is identical).
5. Return seg1-4.mp4 plus a short note: model used, credits actually spent, and anything the QA list flagged.

## Known limits (be honest in your report)
- Lite is 720p. The site would upscale it, so it will not match true 2K detail.
- First/last-frame chaining matches the pose at each join, but the orbit speed can still differ between clips. The seam is the main risk. The fix is in editing (trim 3-5 frames at the join, or a very short dissolve), not another generation.
- The stills show a ground floor under the deck. The requested design removes it (second floor on grade, balcony on supports only). The corrected end still is being generated elsewhere. Until it exists, the film will show the ground floor.
- The stills are our own generated renders. Veo may restyle details between frames. QA.md lists what to check.
