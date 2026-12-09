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

## 0b. Job intake — "Video Editor" app (owner's upload system)
Owner submits jobs in the Video Editor artifact: https://claude.ai/artifact/HWAxLnt7bxPh9FjAH3uJm3
(slug `85a4ec1f-ac70-49d0-9b03-94ac0cef1cde`, source `intake/board.html`). When the owner says
"edit job baru dari Video Editor" (or gives no links):
- `db_query` collection `jobs` where `status == "baru"` (also check `semakan` for review comments in `review`).
  Fields: `title`, `raw[]` (Drive links → step 1), `rawAssets[]` ({id,url} uploads ≤32 MB, served at `/_blob/<id>`),
  `broll[]` (ids in collection `broll`: {name, link | asset}), `amount`, `settings` {grade, bg, music, vol, intro,
  font, font2, sub, card, fx[], cta}, `notes`.
- Map settings: grade cool → `COOL=1 prep-natural.sh`; vol → `music.gain`; intro title-focus → TitleIntro + focus;
  fx unticked → leave that feature out. Defaults already match the owner's standing rules.
- Progress: `db_write` op `update` (with `ifVersion`) — set `vid` + `status: "edit"` when you start,
  `"preview"` when the preview is sent, `"final"` with `finalLink` (Drive/upload link), `coverTT`, `coverIG`
  (asset/link) and `caption` (TikTok/IG caption text) when delivered. `review` "LULUS — render final" = owner approved.
- Uploaded music/SFX: collection `media` ({kind: music|sfx, name, link | asset}).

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

## Owner preferences (standing)
Title intro + blurred background every video · soft intro SFX · music quiet (gain 0.5) · natural/cool skin tone ·
stutters, repeats, "okey/ya", breaths removed aggressively; drop a broken sentence rather than patch it ·
captions must match his words exactly · cover face: eyes open, engaged · CTA "Tengok PIN VIDEO" / "Isi BEG BIRU".
