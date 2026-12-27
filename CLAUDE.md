# Editing rules (apply to every new video)

## TikTok placement
- Every animation / card / subtitle must be **horizontally centred on x = 540** (centre of the 1080×1920 frame).
  Never lay a band out between `SAFE.left` and `SAFE.right` — that is asymmetric and puts the centre at x = 500.
- Use `BAND_X` and `CENTER_X` from `src/engine/theme.ts` (or the `TopBand` wrapper in `src/engine/ui.tsx`) for any new overlay.
- The top band height is approved as is (`TOP_BAND.y = 232`, just under TikTok's search bar) — do not move it; it stays above the head; graphics never cover the face.
- Before a final render, check a still with `--props='{"showSafeZones":true}'`: the cyan vertical line marks the centre.

# Main procedure
Jobs arrive through the "Video Editor" artifact (job queue + review + final delivery) — see section 0b of the edit-video skill.
For every face-to-camera ("tunjuk muka") video follow `.claude/skills/edit-video/SKILL.md` (owner's main editing skill).

# Every video must have (owner's standing request)
- **Animated hook title intro** from frame 0: `TitleIntro` + `IntroFlash` (`src/engine/kit2.tsx`), soft intro SFX
  (whoosh_impact .26, tech_slide .12, zoom_impact .18, impact_deep .13, sparkle .12), and **intro focus**
  (`focus: {to: E('hook') + 0.15}` in the VideoDef → background blurs, speaker cut-out pushed forward).
  Owner's chosen look since the seminar batch: glowing **outline around the speaker + blur + zoom in** (`outline: true, introZoom: 0.1`,
  masks cleaned with `scripts/clean-cutout.py <id>` after `cutout-focus.py`).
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
- "ibu" → "e-book"; "Ibu Lima Menik Mas" → **"e-book 5 Minit Emas"** (owner's free ebook, confirmed v42); "MO" → "amount".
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

## Lessons from owner review (v34–v36)
- Every VideoDef gets `smooth: 5` (soft crossfade on jump cuts) and `softZoom: true` (no base zoom/drift, only punch-ins on key words — TikTok zooms in again) — owner approved.
- Clip ends must not cut the last word ("100 gram tak jelas", v34) — check decay with `scripts/energy20.py <id> a:b`.
- Finals go back into the Video Editor job: web copy (~30 MB) + cover TT/IG + caption.

## Pending for v53–v67 (seminar batch)
- Owner paused the preview re-render: previews in the Video Editor have NO watermark on purpose. The yellow watermark
  "Seminar Kaya Dengan Emas, Temerloh" is already in the code (`quickDef` default) and **must be visible in every final**.
- No small disclaimer line in v64–v67. Render finals only when the owner says so (approve in the app or "render").

## Pending review round, 27 Dis 2026 (v39, v40, v43–v49, v52)
Drive raws are gone (404). The only known copies are in the containers of the sessions that edited them; do not archive those sessions:
v39/v40 = "Ada 2 Job baru video editor"; v43–v52 + dinar/bar B-roll = "Video editing dan B-roll"; v50–v52 + B-roll = "Video preview terdelete".
The fixes are being made in those sessions (v43–v49 in the second, v52 in the third).
Owner comments live in the Video Editor jobs (`review`). Draft plan, times = seconds on the current preview (Whisper, confirm by ear):
- v39: 0.39 tighten the pause around "Yang kedua" (38.2); drop "Kalau setahun … 2 dinar" (46.1–53.6); 1.03 double "dan" (62.8–63.6); 1.10 smooth join before "Ditambah pula" (71.2).
- v40: LULUS → final + covers + caption, no edit.
- v43: 0.11 "2027" unclear (clip end, raw 13.92); drop every B-roll showing #PG_Liya.
- v44: drop B-roll showing #PG_Liya.
- v45: longer B-roll; 1.00 delay before "Jadi bila dah cukup gram" (59.5–60.5).
- v46: drop the wrong "5 dinar" B-roll (coins_turn or dinar_cards: look at the clip).
- v47: 0.18 pause before "hasil daripada" (18.5–19.4); 0.48 repeated line around "Yang kedua, jangan raikan…"; 0.55 double "anda" at join 54.3; 1.03 awkward sound at join 63.1 before "Reinvest".
- v48: drop "Jadi apa yang kita nak buat?" (8.4–10.1).
- v49: 0.11 pause before "Sebenarnya"; 0.29 start at "majoriti feedback", drop "Ramai dan"; 1.13 pause before "Dan saya yakin"; 1.20 use the fuller "berbanding simpan dalam bentuk simpanan duit" (raw 112.8–115.2).
- v52: last line hangs → end on "guide step by step" (raw ~102.9), drop "Mulakan tabungan, terus dapat emas fizikal".
