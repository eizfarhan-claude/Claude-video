---
name: edit-video
description: MAIN skill for editing the owner's face-to-camera ("tunjuk muka") Malay gold-savings clips into TikTok/IG Reels with Remotion — Drive download, natural/cool grade, transcribe, stutter-free cuts, animated title intro with blurred-background focus, motion graphics, soft SFX, quiet ducked music, captions, gold B-roll, covers, preview → owner review → final. Use for any new talking-head video (Google Drive links / uploaded .MOV) and every review round ("0.27 buang bunyi pelik", "render", "tukar cover").
---

# Edit video tunjuk muka (Remotion, 1080×1920, Malay) — MAIN skill

Owner asked (Dis 2026): *"Save skills ini sebagai skills utama editing tunjuk muka."* This is the full procedure.
Reply to the owner in **Malay**, short. Rules that never change are in `CLAUDE.md`; opening = `title-intro` skill;
covers = `cover` skill. Reference batch for this skill: **v24–v28** (`src/videos/v24…v28`).

## 0. Setup (fresh container)
```bash
npm install
pip install faster-whisper mediapipe                 # Whisper large-v3 downloads on first use
apt-get update && apt-get install -y libegl1 libgles2 # mediapipe cut-outs (libEGL.so.1 error = this is missing)
scripts/fetch-assets.sh                              # SFX, music beds, raw/selfie_multiclass.tflite
```

## 0b. Job queue — "Video Editor" artifact (owner's main way to send work, Dis 2026)
Trigger: *"Edit job baru dari Video Editor"* / *"Job baru di video editor"* / *"update komen"*.
- Artifact slug `85a4ec1f-ac70-49d0-9b03-94ac0cef1cde` (pinned, read "owner"). `db_list` collection `jobs`.
  Job fields: title, raw[] (Drive links), rawAssets[], broll[] (ids in `broll` collection), settings{grade,music,vol,font,sub,card,fx},
  notes, status, vid, finalAsset, coverTT, coverIG, caption, review, percent.
- Status flow: `baru` → `edit` → `preview` → `semakan` (owner wrote a comment in `review`) → `final` → `posted`.
  `review` = owner's notes (m.ss timestamps on the delivered preview); "LULUS — render final" or "…then render" = fix, then final.
  Our own notes start with `Claude:` (the app hides them from the comment box).
- `db_write` op `update` needs `ifVersion` (read first). Set `vid` (next free v-number) + status `edit` when starting.
- **Preview**: `upload_asset` the preview mp4 (≤ 32 MB) → `finalAsset` = opaque_id; status `preview`; `review` = `Claude: PREVIEW n …` summary.
- **Final**: full render is ~200–270 MB → upload a web copy
  `ffmpeg -i <final>.mp4 -c:v libx264 -b:v 2800k -maxrate 3500k -bufsize 6000k -preset fast -c:a aac -b:a 160k -movflags +faststart web.mp4`
  (~30 MB) + both covers; set `finalAsset`, `coverTT`/`coverIG` = `/_blob/<id>`, **`caption`** (TikTok/IG caption with
  hashtags #emas #simpananemas #publicgold #GAP …), status `final`, percent 100. Also send the full-quality files with
  SendUserFile (display attach).
- The app plays `finalAsset` inline with a ⏱ button for timestamps, and ⬇️ buttons save video/covers to the phone via the
  `downloads` capability (declared). Don't remove that capability when editing the page.
- A Drive link may be the wrong file (v36 job first pointed at a 14 s B-roll) — check duration; note it in `review`.

## 1. Get the clips
- Drive links (owner's own files): `curl -sSL --retry 4 -o raw/IMG_xxxx.MOV "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`
  (parallel `&` + `wait`). Check with `file` — an HTML page = private file → ask the owner to share "Anyone with the link".
- Uploaded files land in `/root/.claude/uploads/<session>/…` — copy into `raw/` (B-roll into `raw/broll/`).
- iPhone .MOV are 1920×1080 with rotation -90 → ffmpeg auto-rotates; `scale=1080:1920` is right.
- **Video IDs**: check every remote branch (`git branch -r`, `git ls-tree origin/<b> src/videos/`) and take the next free
  number — v11–v23 already exist on other branches. Map clip → id by filename order and tell the owner the mapping.

## 2. Prep + transcribe (run voice/Whisper jobs sequentially; 4 CPUs)
```bash
scripts/prep-source.sh v29 raw/IMG_xxxx.MOV              # video.mp4 + voice.wav + silences
COOL=1 scripts/prep-natural.sh v29 raw/IMG_xxxx.MOV      # owner's grade: no yellow face (warm lamp) — ALWAYS
python3 scripts/transcribe.py v29                        # data/v29/transcript.json
```
Grade history: default/vivid made the face yellow ("kurangkan kuning muka") → `COOL=1` (cooler colourbalance, sat 1.0).

## 3. Cut plan → `data/<id>/config.json` → `python3 scripts/build-edl.py <id>`
- Ranges = source seconds in output order; `"12.34!"` = exact edge. **`hook` = only the first hook sentence (~4–6 s)**,
  the rest of the opening goes to `hook2` (or a named section).
- Story: hook → points → CTA ("Tengok PIN VIDEO" / "Isi BEG BIRU"). Pick the **last complete take** of every retake.
- Whisper word times are ±0.3–0.5 s off. Find real edges with:
  - `python3 scripts/energy20.py v29 21.0:22.0` (20 ms dB; speech ≈ > -40, silence < -50; 10 ms numpy loop for fine work)
  - `python3 scripts/win.py v29 20.4-21.7` (what a source window says)
  - `python3 scripts/join-test.py v29 "19.6-21.72+30.2-31.6" "…"` — audition 2–4 candidate edges, keep the cleanest.
- **Cut on whole words.** v28 0.03: ending at 7.30 chopped "-lah" of *adalah* and starting at 7.98 began inside "-tu"
  of *iaitu* → "cuting tak smooth". Fixed by ending where *adalah* decays (7.49) and starting at the onset of *dividen*
  (8.33). Map every syllable burst with energy before deciding.
- Then `python3 scripts/qa-stutter.py <id>` (whole-video verbatim + text around each cut).

### Defects the owner reports (check all before sending)
| Owner says | What it was | Fix |
|---|---|---|
| "saat pertama ayat dah berulang" | false start "Sekarang anda…" before the real take | start at the second take |
| "buang delay" | pause/breath > 0.3 s at a join, drawn-out "Dan…" | tighten edges, start at next clear word |
| "bunyi asing / arkward sound" | breath + stray "ya"/"okey", clipped onset mid-word | cut to silence; or use one continuous take |
| "ayat berulang" | same phrase twice ("walaupun berapa dividen…", "di negeri…") | keep the 2nd/complete take |
| "X buang" (a word) | "iaitu", "bezanya", "tanpa sebab, dividen", "okey" | remove only that word, whole-word edges |
| "terpotong" | clip end before the last word decayed ("simpanan" at 84.23 vs 84.62) | end after decay < -50 dB |
| "buang semua ayat" | drop the whole sentence/section | remove the range, fix anchors |
Owner timestamps "1.01" = m.ss on the delivered video → map to source with the EDL clip list
(`outFrom`, `srcFrom`) — a helper loop over `edl.clips` printing out→src is enough.

## 4. Captions
```bash
python3 scripts/build-captions.py v29      # from the EDITED voice; applies data/v29/caption_fix.json
```
- Then patch with a small Python pass on `src/videos/<id>/captions.json` (and persist the map in `caption_fix.json`):
  grams heard as RM ("RM10/RM100/RM50" → "10 gram/100 gram/50 gram", "RM1" → "1 gram"), "gap"→"GAP", "ASP/ESP"→"ASB",
  "dividend"→"dividen", "bocu/bocuk"→"bocor", "menabur/menampung"→"menabung", "kata-kata/gata-gata"→"gatal-gatal",
  "Alat-alat"→"Alang-alang", "sifat"→"simpan", "how kebelum"→"haul ke belum", "RM80. 5"→"85", hallucinated
  "di Malaysia" → delete. Owner corrects script wording too (v27: "dekat dah cukup" → **"adakah dah cukup"**).
- After a re-cut: `python3 scripts/remap-captions.py <id> <old_edl.json>` and re-insert dropped words at joins.
- **Read the full caption text** before rendering.

## 5. Composition `src/videos/<id>/index.tsx` (copy v24–v28)
```tsx
const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);  // anchors from captions
ITEMS[0] = {from: 0, to: E('hook') + 0.15, render: (d) => <TitleIntro dur={d} tag="…" line1="…" line2="…" l2At={14} />};
SFX intro: whoosh_impact .26, tech_slide .12, zoom_impact .18, impact_deep .13, sparkle .12  (then card SFX ≤ .4)
Overlays: <IntroFlash/> {BROLL.map(b => <BrollCut …/>)} <Schedule/> <Subtitles busy={motionBusy(ITEMS, SFX, brollEdges)}/>
VideoDef: zoom {hook: [1.0], …}, music: {file: 'bgm.mp3', startAt: N, gain: 0.5}, focus: {to: E('hook') + 0.15}
```
- **`softZoom: true`** in every VideoDef (owner's choice, Dis 2026): no base zoom and no slow drift — TikTok's own
  zoom already crops the frame — keep only the `punches` on key words. (`zoom` can stay; it is ignored.)
- **`smooth: 5`** in every VideoDef (standard since v34/v36, owner approved): 5-frame video dissolve + audio crossfade on
  every jump cut (Edit.tsx `XfadeLayer`) — fixes "tak smooth" / "pergerakan tangan arkward" at cuts.
- `music.gain: 0.5` = owner's level ("kurangkan audio background"). Keep `startAt + duration` < bed length (bgm 288 s).
- Cards (kit/kit2): TitleCard, StepCard, ChecklistCard (≤3 rows), Choices (2–3), GoldProgress, CycleCard, CtaCard.
  Everything centred on x=540 in the top band; check stills with `--props='{"showSafeZones":true}'`.
- Every `at(section, word, nth)` must exist in captions (render crashes "word not found") — after caption fixes that
  change a word (e.g. "100" → "100 gram"), update anchors.
- Register in `src/Root.tsx`, `preview:<id>` in `package.json`, `COVERS` entry in `src/covers.tsx`.
- After EDL + captions are final: `python3 scripts/cutout-focus.py <id>` (re-run after every cut change).

### Gold B-roll ("masukkan video emas fizikal sebagai overlay")
Owner supplies clips (bars turned in hand, dinar coins on palm). Prep:
`ffmpeg -i raw/broll/bars.mov -an -vf "scale=1080:1920:flags=lanczos,fps=30,eq=contrast=1.05:saturation=1.08,unsharp=5:5:0.8:5:5:0.0" -c:v libx264 -crf 17 public/<id>/broll/bars.mp4`
Place with `BrollCut` (kit2) exactly on the words: bars on "keluarkan emas fizikal", coins on "1 gram… 1 dinar",
bars again on "100 gram 1 keping, 50 gram 2 keping" (v26). Cards stay on top. Not committed (public/*/broll ignored).

## 6. Covers (see `cover` skill)
`scripts/cover-frame.sh <id> <frame>` + `COVERS` entry (same tag/lines as TitleIntro). Choosing the face:
- Contact sheet of face crops every 45 frames, then a close-up sheet of 6–12 candidates (crop the eyes region).
- Pick **eyes wide open to camera**; this speaker often looks heavy-lidded — check the eyes at full size.
- The title block covers y > ~1245 (after the 1.18 zoom) — a finger/gesture below the chin is hidden, don't pick for it.
- Re-render stills with `--bundle-cache=false` when only the PNG changed.

## 7. Review workflow (owner's rules)
1. Send **preview** first (`--scale=0.5 --crf=24 --props='{"preview":true}' --timeout=180000`) — "jangan render lagi
   untuk semakan sehingga diberitahu" means: no full render until the owner says so; if they ask, send previews here.
2. Apply notes per video, re-run `qa-stutter.py`, re-preview only the changed videos.
3. On "render" → `scripts/final.sh <id> <Comp>` → `out/final/<id>_<Comp>/` = `<Comp>_final.mp4` + `cover_tiktok.png`
   + `cover_instagram.png`; send all three (display attach). Render one at a time, after previews finish (CPU/OOM).
4. Commit + push after every step (stop hook requires a clean tree); never commit raw/, public/*/source, out/.

## Lessons v34–v36 (Dis 2026)
- Clip END cut through the last word = "perkataan tak jelas" (v34 0.13: "100 gram" cut at 26.62, word decayed 26.84).
  Always check `energy20.py <id> a:b` (arg is `start:end`) — end where dB < -50.
- A join that keeps leaving a stray syllable ("jawapannya | kena") → choose another join point that ends on a whole phrase
  ("Jadi jawapannya adalah," + "tengok balik…").
- Owner says "buang hook kat depan, lengkap ayat macam biasa" → keep natural speaking order, don't pull a later line forward as hook.
- `remap-captions.py` can leave words unsorted / with stale times at a changed join (e.g. "Kalau" not shifted) —
  sort by start and check the words around each changed join.
- Captions: write what he actually says even if odd ("peleburan", "Income tetap pulak tu" — not "bulan tu").
- B-roll: owner wants it long — run it across the whole phrase it illustrates, not 1–2 s.
- Don't run Whisper QA and a final render at the same time (OOM killed the render).

## Lessons v39–v40 (Dis 2026)
- "cutting terlalu rapat / audio mix / bunyi pelik" = the `smooth` audio tail played the previous clip's source for
  5 frames past its end, so the next word of the old take (e.g. "Kon-") bled under the new clip, and the new clip's
  first syllable was faded. Fix: `audioTail: false` in the VideoDef (video still dissolves), pad every jump edge into
  real silence (end +≤0.20 s, start −≤0.12 s, only where < -50 dB), and `"max_gap": 0.7` in config.json so natural
  pauses inside a sentence are not squeezed ("dan … boleh jadikan" was jump-cut = "cutting tak okay").
- Two adjacent "Maksudnya…" sentences read as a repeat — keep one.
- A tail sentence that completes the thought ("Dana simpanan untuk capai matlamat umrah masing-masing") is not filler:
  dropping it = "ayat tak habis".
- He says "convert kepada…", not "cover" (Whisper).
- Big pose jump at a join ("transition tak smooth", v39 1.10) → `smoothInto: {<section>: 12}` in the VideoDef = longer
  dissolve into that section's first clip only.
- max_gap 0.7 can leave a pause that reads as "delay" between list items ("GAP. | Yang kedua", v39 0.39) — split the range there.
- A quiet "okey" sits before some retakes (v40 68.33) — Whisper finds it only when the clip is auditioned alone.

## Owner preferences (standing)
Title intro + blurred background every video · soft intro SFX · music quiet (gain 0.5) · natural/cool skin tone ·
stutters, repeats, "okey/ya", breaths removed aggressively; drop a broken sentence rather than patch it ·
captions must match his words exactly · cover face: eyes open, engaged · CTA "Tengok PIN VIDEO" / "Isi BEG BIRU".

## 8. Long seminar recording → many short parts (reference batch v53–v60)
Source: one 44-min portrait stage recording (speaker small in frame, screen behind). Steps:
1. Transcribe the whole audio once, list candidate topics, keep only parts that stand alone in 30–90 s.
   Skip dealer/income claims and lines that need the slide or the audience to make sense.
2. `scripts/prep-seminar.py <id> <raw video> <whole voice.wav> <window>` (e.g. `358-392+596-672`; zoom 2.15 as 5th arg) → speaker-following crop , grade, voice.
   `AUDIO=1` = audio only (audition cuts before the slow video pass).
3. Cuts: `scripts/islands.py <id>` prints exact speech-burst edges; config → `build-edl.py` (`max_gap` optional);
   audition with `join-test.py`. Live talk is full of "okey / so / dan" between sentences — cut them all.
4. Captions: save Whisper output as `data/<id>/captions_raw.json`, put fixes by index in `caption_edit.json`,
   apply with `scripts/cap-edit.py <id>` (repeatable). Then read the full text.
5. Composition: `quickDef({...})` in `src/engine/quick.tsx` — title intro, SFX, focus, captions, end CTA card built in;
   each video only lists its cards and punch-ins. `bright: 1.14` because the screen behind makes the face dark.
6. Cover: `scripts/cover-crop.sh <id> <frame> <faceX> <faceY>` (crops to the face, enlarges, brightens).
   Long white title too close to the edge → `whiteMax: 96` in the `COVERS` entry.
7. Previews: bundle once (`npx remotion bundle`), render all from the bundle, one at a time (≈2–4 min each).
8. After cuts: `scripts/qa-stutter.py` (repeats) **and** `scripts/qa-starts.py` (each clip start alone — shows which "okey" is
   real; qa-stutter's prompt sometimes invents them). Whisper + a render at the same time runs out of memory: one after the other.
9. Look at a contact sheet of every preview: audience members walk past the camera → `scripts/patch-walker.py` swaps the
   picture for clean footage (voice untouched); re-run it after any `prep-seminar.py`.
   Replay for v59: `python3 scripts/patch-walker.py v59 58.36 59.74 57.95`.
