# 5 Dinar Emas — Remotion edit (TikTok / IG Reels, 1080×1920)

```bash
npm install
scripts/prep-source.sh /path/to/raw.mp4   # video proxy + cleaned voice -> public/source/
scripts/fetch-assets.sh                   # SFX + BGM (Mixkit free licence) -> public/sfx, public/music
python3 scripts/build-edl.py              # cut list + re-timed words -> src/edl.json
npm run studio                            # live preview
npm run preview                           # low-res preview -> out/preview.mp4
npm run render                            # FINAL (full res) -> out/final.mp4
```

- `data/transcript.json` – Whisper large-v3 word-level transcript (Malay)
- `scripts/build-edl.py` – story order (hook first), dropped retakes, pause squeezing, caption fixes
- `src/Graphics.tsx` – motion graphics, all inside the band above the head (never over the face)
- `src/BRoll.tsx` – full-frame B-roll cutaways (put clips in `public/broll/`: `sand.mp4`, `coin.mp4`)
- `src/Captions.tsx` – word-by-word captions (currently disabled)
- `src/Main.tsx` – cuts, punch-in zooms, SFX cue list, BGM with auto-ducking
- `src/theme.ts` – safe-zone constants (`--props='{"showSafeZones":true}'` draws them)

## v5 / v6
- `scripts/transcribe.py v5 v6` – chunked Whisper large-v3 word transcript -> `data/<id>/transcript.json`
- v5 `GajiEmas` — Gaji cukup makan, macam mana nak simpan emas? (106s raw → 68.8s)
- v6 `DuaPunca` — 2 punca masalah kewangan (92s raw → 66.1s)
- `npm run preview:v5` / `npm run preview:v6` for low-res previews
- v7 `Checkpoint` (kenapa kena menabung), v8 `HargaJatuh`, v9 `SatuGram` (1g sebulan + auto debit), v10 `TigaRisiko`
- `scripts/recaption.py <id> t0 t1` re-transcribes one window of the edited voice into captions.json
- config edges written as `"96.70!"` are exact (not snapped to silence)
- `scripts/prep-vivid.sh <id> raw.mov` – high-saturation, sharper grade (used for v7 final)
- v11 `VolumeEmas` (volume emas = kaya, 58s → 53.6s), v12 `TigaStrategi` (3 strategi simpan emas, 78s → 63s),
  v13 `DanaKahwin` (50g dana kahwin dalam 5 tahun, 101s → 80s), v14 `DanaHaji` (50g dana haji, 107s → 68s)
- `scripts/apply-caption-fix.py <id>` re-applies caption_fix.json to captions.json without re-transcribing
- v21 `MenabungKaya` (menabung = bina kekayaan), v22 `KayaSimpanan` (kaya = berapa banyak simpanan), v23 `AutoDebitCabutan` (auto debit GAP: cabutan 10 gram emas)

## v24–v28 (Disember 2026 batch, raw IMG_9305/9307/9309/9313/9315)
- v24 `TahniahDisember` — bulan terakhir 2026, tahniah yang konsisten (122s raw → 79.5s)
- v25 `ChecklistDisember` — semak checklist simpanan, 2027 tukar kaedah (152s → 85.6s)
- v26 `AkaunGap` — apa itu akaun emas GAP (108s → 95.2s)
- v27 `ZakatEmas` — hujung tahun: semak zakat emas, nisab 85g + haul (131s → 63.6s)
- v28 `DividenAsb` — dividen ASB: kekal atau tukar ke emas (116s → 78.4s)
- card/SFX anchors use the edited-voice captions (`makeTimeline({...edl, words: captions})`) for tighter sync
