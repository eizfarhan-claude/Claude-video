# Editing rules (apply to every new video)

## TikTok placement
- Every animation / card / subtitle must be **horizontally centred on x = 540** (centre of the 1080×1920 frame).
  Never lay a band out between `SAFE.left` and `SAFE.right` — that is asymmetric and puts the centre at x = 500.
- Use `BAND_X` and `CENTER_X` from `src/engine/theme.ts` (or the `TopBand` wrapper in `src/engine/ui.tsx`) for any new overlay.
- The top band height is approved as is (`TOP_BAND.y = 232`, just under TikTok's search bar) — do not move it; it stays above the head; graphics never cover the face.
- Before a final render, check a still with `--props='{"showSafeZones":true}'`: the cyan vertical line marks the centre.

# Main procedure
For every face-to-camera ("tunjuk muka") video follow `.claude/skills/edit-video/SKILL.md` (owner's main editing skill).

# Every video must have (owner's standing request)
- **Animated hook title intro** from frame 0: `TitleIntro` + `IntroFlash` (`src/engine/kit2.tsx`), soft intro SFX
  (whoosh_impact .26, tech_slide .12, zoom_impact .18, impact_deep .13, sparkle .12), and **intro focus**
  (`focus: {to: E('hook') + 0.15}` in the VideoDef → background blurs, speaker cut-out pushed forward).
  Split the config so `hook` is only the first hook sentence (~4–6 s); run `python3 scripts/cutout-focus.py <id>`
  after the EDL/captions are final (a missing cut-out frame fails the render). See `.claude/skills/title-intro`.
- **Covers with every final**: Style B (approved template image: `.claude/skills/cover/reference-style-b.png`) in `src/covers.tsx` (`COVERS`, stills `cover-tt-<id>` 1080×1920 and
  `cover-ig-<id>` 1080×1350). Face frame = `public/covers/<id>.png` (exact source frame): eyes open to camera,
  gesture, no pursed lips / half-closed eyes. Final folder: `out/final/<id>_<Comp>/` = video + cover_tiktok + cover_instagram.
- After an EDL change keep hand-fixed captions with `scripts/remap-captions.py <id> <old_edl.json>`, then
  `scripts/recaption.py` only on the windows around changed joins.
- Section splits inside continuous speech are no longer faded (Edit.tsx `joined()`), but a clip END must still sit
  after the last word has decayed (check `scripts/energy20.py`) — v11 "kaya" was clipped at 34.30 when the word ended at 34.44.

# Lessons from owner reviews (v11–v14) — check these on every new video before sending
Owner's timestamps ("0.58", "1.01") are m.ss on the delivered video = output seconds; map to source with the EDL clip list.

## Cuts
- **Drop "filler" set-up lines** that add nothing, e.g. "Caranya mudah saja." (v14) — go straight to the next point.
- **Start of every clip**: listen to the first ~0.5 s (`scripts/energy20.py`). Remove
  - leftover false starts before the real take: "jadi nak… Jadi, cara nak…" (v14), "andai kata… andai kata anda" (v12 —
    the duplicate sat *inside* the kept range, right after a pause), a stray "paling" before "Paling mudah…" (v14);
  - murmured / drawn-out connectors at -25…-40 dB ("Dan…" before a retake, v12 0.58 = "bunyi pelik") — start at the
    next clear word instead ("Yang paling penting…");
  - the tail of the previous take's last word (v11: second "gram" before "dah harga naik").
- **End of every clip** must sit after the last word has fully decayed (< -50 dB). v11 "kaya" ended 34.44 but the
  clip ended 34.30 → clipped + faded = "bunyi pelik".
- When the speaker says a line twice, use the take the owner prefers; default to the **more complete** sentence
  (v12: "kita lebih tenang dalam **membina simpanan emas**", not "…dalam menabung").
- Audition joins with `scripts/join-test.py`. Whisper sometimes *invents* a connector ("dan") across a join — if
  the clip transcribed alone doesn't contain it, the join is clean.

## Captions / on-screen text (Whisper mishearings)
- "kosmu asas" / "kos asas" → **"kos Muassasah"** (Tabung Haji cost term) — captions AND graphics.
- "RM50 / RM100 / RM1" when he says grams → "50 gram", "100 gram", "1 gram".
- "web biru / web miru" → "beg biru"; "baju yang besar" → "bajet yang besar"; "pemurahan / pengurataan harga" → "purata harga";
  "penyimpak / penyipat" → "penyimpan"; "menabur / menampung" → "menabung"; "gap" → "GAP"; "bocok" → "bocor".
- After re-cutting, words that straddle a new join are dropped by `remap-captions.py` — re-insert them
  ("Yang", "Kenapa", "dah", "dapat") and read the full caption text before rendering.

## Rendering
- Montserrat has no "±" glyph (renders like "2") — write "sekitar" or drop it.
- Intro-focus renders need `--timeout=180000` (two video decoders); stills `--timeout=120000`.

## Lessons from owner review (v24–v28, Disember 2026 batch)
- Face too yellow under the warm lamp → `COOL=1 scripts/prep-natural.sh <id> raw.mov` (cooler colour balance, saturation 1.0).
- Background music too loud → `music: {..., gain: 0.5}` in the VideoDef (scales the ducked bed).
- Check the first second of every hook for a false start ("Sekarang anda… Sekarang dah bulan Disember").
- Leftover "okey" / "ya" / breaths between takes count as "awkward sound" — start at the next clear word.

# Landscape YouTube videos (v68, Disember 2026 — owner: "Edit macam video" youtu.be/1c-Al3JMZZ8)
- Engine `src/engine/wide.tsx` (1920×1080), example `src/videos/v68/index.tsx`; graphics anchored in SOURCE seconds via `o()`.
- Look: burnt-in subtitles ONLY where no animation is on screen (owner; `subs: true` in the WideDef, whole phrases) + `.srt` from `scripts/make-srt.py`;
  name tag `name: {…'Izzat Farhan', 'Dealer Public Gold'}` (big once, then a small box top left in every stretch without animation — owner); `floor` keeps desk + laptop in frame; speaker left + gold/white text on the darkened right, cream calculation
  pages with portrait PiP, framed video + cards, hand-drawn graph. The x = 540 / TikTok band rules do not apply here.
- Selfie-camera clips can be mirrored: check the shirt logo, then `FLIP=1 scripts/prep-wide.sh <id> raw.mov`.
- Do not start a cream page > 0.5 s before its first number. Never use `backdrop-filter` (ghost head) — use `video_blur.mp4`.
- Preview scale must give whole pixels: `--scale=0.6666666666666666`. Fast stills: `scripts/stills.mjs`; long-video ASR: `scripts/edited-asr.py`.
- **Studio background + lighting** (owner: "Tukar background canva yang lebih menarik dan tambah lighting"): `scripts/studio-bg.py` (needs `raw/rvm.onnx`
  = RobustVideoMatting mobilenetv3 fp32, and `raw/selfie_multiclass.tflite`). Plate from Canva generate-image → export at 1920×1080 → `data/<id>/studio.png`.
  Rename the graded clip to `source/video_room.mp4`, run 3 shards, concat to `source/video.mp4`, rebuild `video_blur.mp4`. Plates are `studio_A…E.png` (per-plate
  look in `LOOK`); desk = photo wood in `data/desk` (Poly Haven, CC0); the real laptop is kept in front (tracked polygon on `laptop_ref.png`).
  Background and cut-out must be SHARP (owner: "sharpkan"). Offer background choices as labelled still images first.
  Test stills on hands-up / chair-visible frames first; `SKIN` lines in the log = face or hand was cut.

# Teks bergerak (kinetic text, from the audio of old videos)
- Owner: same look as the skill `video-teks-bergerak-emas` (header + brown/gold text + real gold clips, without cartoon icons or gold dust: our reading of "follow skills sebelum ini… background plain putih je", not his own words) but on PLAIN WHITE. Two versions: TikTok 9:16 and YouTube 16:9.
- `masa.py` (word times from the video's REAL audio) -> `data/teks/<id>.txt` -> `bina.py` -> `semak.py` (lines on screen too briefly) -> `teks_bergerak.py … test` -> `siap.sh` (both formats at -15 LUFS), all in `scripts/teks-bergerak/`.
  The skill `video-teks-bergerak-emas` v2.0.0 holds the same files: keep the two in step.

# TikTok cut-downs of a landscape video (v69–v74 from v68, Januari 2027 — owner: "cut buat TT content, tunjuk muka dan tulisan bergerak")
- Word ranges of the parent's captions in `data/<parent>/tt.json` → `scripts/tt-cuts.py` (EDL + captions; `edges` = hand-set cut points); check every short with ASR.
- Portrait source `public/<parent>t/source/video.mp4`: `TT=data/<id>/tt.json scripts/studio-bg.py …` in 3 shards (plate moved so the gold-bar shelf sits behind the speaker).
- Moving text = `Kinetic` (`src/engine/kinetic.tsx`), cards in the top band, NO name pill (owner); all six in `src/videos/tt68/index.tsx`.
- Intro = the owner's chosen style: glowing line around the body + blur + zoom in (`outline: true, introZoom: 0.1, introShift: 48`).
- Series: `part: 'PART n'` in the title. ENDING (owner): no spoken CTA ("kalau anda berminat"), no spoken teaser of the next way; cut after the last content sentence, then the silent
  animation `EndAsk` ("NAK TAHU JALAN KE-2?" + KOMEN "PART 2" typed in a comment box). Third tile stays "ASB", fourth stays "?".
- PART 1 opens with the original hook ("Cuba bayangkan setiap bulan masuk RM5,000…") and names the topic: 4 jalan bina pendapatan pasif RM5,000 sebulan
  (pencen, hartanah, ASB, dealer emas). They are 4 SEPARATE ways (owner), not one journey: `PathsCard`, never a connected line or a filling progress bar.
- Original room instead of the studio: `scripts/tt-room.sh <id>` then `--props='{"room":true}'`. Render one video at a time (two at once = out of memory).
- EVERY part says and shows which way it is (owner: "kenapa tiada jalan pertama, kedua…"): open on his own words "Jalan kedua, hartanah", title + cover `JALAN KEDUA / HARTANAH`.
  Part 4 = `JALAN KEEMPAT / ?` in title, cover and caption; the answer card appears only when he says it.
- Fast head/hand moves in the intro: `scripts/cutout-rvm.py` (no halo) instead of `cutout.py`.
- New batches also go into the "Video Editor" artifact as jobs (preview, covers TT/IG, caption); its storage is 1 GB — ask the owner before deleting anything there.
