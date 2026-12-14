# Prompt: Setup "Video Editor AI" (Claude Code + Remotion) untuk video tunjuk muka TikTok/Reels

> **Cara guna:**
> 1. Buat repo GitHub kosong (private), contoh `video-editor`.
> 2. Buka **Claude Code** (claude.ai/code atau app desktop) dengan repo itu.
> 3. Isi bahagian **[DALAM KURUNGAN]** di bawah, kemudian copy-paste **seluruh prompt** ke Claude.
> 4. Lepas setup siap, hantar video pertama (link Google Drive "Anyone with the link" atau upload .MOV) dan kata
>    *"Edit video ini"*. Beri komen ikut timestamp (cth "0.27 buang bunyi pelik") sehingga puas hati, kemudian kata *"render"*.

---

## ✂️ COPY DARI SINI

Saya nak awak setup repo ini sebagai **editor video automatik** untuk video "tunjuk muka" (saya bercakap ke kamera)
yang akan dipost di TikTok dan Instagram Reels. Awak akan jadi editor saya untuk setiap video seterusnya.
Balas saya dalam **Bahasa Melayu**, ringkas.

### Maklumat saya
- Niche / topik: **[cth: simpanan emas, kewangan peribadi, resepi, motivasi]**
- Bahasa percakapan dalam video: **[cth: Bahasa Melayu santai]**
- CTA biasa di hujung video: **[cth: "Tekan link di bio", "Tengok PIN VIDEO"]**
- Warna jenama: **[cth: emas #E8B54A + hitam]**  · Font: **[cth: Montserrat]**
- Istilah khas / nama produk yang Whisper selalu salah dengar: **[senaraikan, cth: "GAP", "Tabung Haji", "ASB"]**

### 1. Bina pipeline (Remotion + Python)
Bina projek **Remotion (React/TypeScript)**, output **1080×1920, 30 fps**, dengan struktur:
- `scripts/` (Python + bash):
  - `prep-source.sh <id> raw.mov` – ffmpeg: video proxy 1080×1920 (auto-rotate iPhone), `voice.wav` yang dibersihkan
    (highpass, denoise ringan, loudnorm), senarai senyap (silencedetect) → `public/<id>/source/`.
  - `prep-natural.sh <id> raw.mov` – gred warna natural; mod `COOL=1` untuk kurangkan muka kekuningan bawah lampu warm.
  - `transcribe.py <id>` – **faster-whisper large-v3**, transkrip peringkat perkataan (word timestamps) → `data/<id>/transcript.json`.
  - `build-edl.py <id>` – baca `data/<id>/config.json` (senarai seksyen bernama + julat saat sumber, `"12.34!"` = tepi tepat)
    → EDL (senarai klip, `outFrom`/`srcFrom`) + snap tepi ke senyap.
  - `energy20.py <id> t0:t1` – cetak tenaga audio setiap 20 ms (dB) untuk cari tepi perkataan sebenar
    (cakap ≈ > -40 dB, senyap < -50 dB).
  - `win.py <id> t0-t1` – apa yang diucap dalam satu tetingkap sumber.
  - `join-test.py` – render audio beberapa calon sambungan untuk dengar/transkrip semula, pilih yang paling bersih.
  - `qa-stutter.py <id>` – transkrip semula seluruh video yang sudah dipotong; tunjuk teks sekitar setiap potongan
    untuk kesan gagap/ayat berulang/"okey"/"ya" yang tertinggal.
  - `build-captions.py <id>` – caption dari suara **yang sudah diedit**, dan apply `data/<id>/caption_fix.json`.
  - `remap-captions.py <id> <old_edl.json>` – kekalkan caption yang dibetulkan tangan selepas potongan berubah.
  - `recaption.py <id> t0 t1` – transkrip semula satu tetingkap sahaja.
  - `cutout-focus.py <id>` – potong orang (MediaPipe selfie segmentation) setiap frame untuk kesan "intro focus".
  - `cover-frame.sh <id> <frame>` – ambil frame tepat untuk cover → `public/covers/<id>.png`.
  - `fetch-assets.sh` – muat turun SFX + muzik latar bebas royalti (cth Mixkit Free License) ke `public/sfx`, `public/music`
    (jangan commit fail-fail ini).
  - `final.sh <id> <Comp>` – render final + 2 cover ke `out/final/<id>_<Comp>/`.
- `src/engine/`:
  - `theme.ts` – warna, font, `CENTER_X = 540`, `SAFE` zone TikTok, `TOP_BAND = {y: 232, h: 250}` (zon grafik di atas kepala,
    betul-betul bawah search bar TikTok), `BAND_X` simetri pada x=540.
  - `Edit.tsx` – susun klip ikut EDL (tiada fade antara seksyen dalam ayat berterusan), punch-in zoom halus,
    SFX, muzik latar dengan **auto-ducking** bawah suara (`music.gain`, default 0.5), `focus` (latar belakang blur +
    cut-out penutur ke depan), prop `showSafeZones` (lukis garisan safe zone + garisan tengah cyan) dan `preview`.
  - `timeline.ts` – `makeTimeline(edl, fps)` dengan `E('seksyen')` (masa tamat seksyen) dan `at('seksyen','perkataan',n)`
    untuk lekatkan kad/SFX tepat pada perkataan (crash jika perkataan tiada — sengaja, supaya tak tersasar).
  - `kit.tsx` / `kit2.tsx` – komponen animasi: `TitleIntro` (tajuk hook beranimasi: garisan sweep, tag pill, baris 1 putih
    "slam" dari blur, baris 2 warna jenama dengan glow + shine), `IntroFlash` (kilat hangat 9 frame di awal),
    `TitleCard`, `StepCard`, `ChecklistCard` (≤3 baris), `Choices`, `ProgressCard`, `CtaCard`, `BrollCut`,
    `Subtitles` (caption perkataan demi perkataan, sembunyi sendiri bila kad/B-roll aktif).
- `src/videos/<id>/index.tsx` – satu komposisi per video; daftar dalam `src/Root.tsx` + skrip `preview:<id>` dalam `package.json`.
- `src/covers.tsx` – `COVERS` → still `cover-tt-<id>` (1080×1920) dan `cover-ig-<id>` (1080×1350).

Pasang & uji: `npm install`, `pip install faster-whisper mediapipe`, `apt-get install -y ffmpeg libegl1 libgles2`.
Buat satu video contoh pendek untuk buktikan semuanya render.

### 2. Tulis `CLAUDE.md` (peraturan tetap setiap video)
**Penempatan TikTok**
- Semua animasi/kad/subtitle **dipusatkan pada x = 540**. Jangan susun band antara SAFE.left dan SAFE.right (asimetri).
- Grafik hanya dalam TOP_BAND (atas kepala) — **jangan tutup muka**. Subtitle di bawah dagu, atas UI TikTok bawah.
- Sebelum final, semak still dengan `--props='{"showSafeZones":true}'`.

**Setiap video MESTI ada**
- **Tajuk hook beranimasi dari frame 0** (`TitleIntro` + `IntroFlash`) + SFX intro lembut
  (whoosh_impact .26, tech_slide .12, zoom_impact .18, impact_deep .13, sparkle .12) +
  **intro focus** (`focus: {to: E('hook') + 0.15}`: latar blur, saya ke depan). Seksyen `hook` = ayat hook pertama sahaja (~4–6 s).
- Muzik latar perlahan (`gain: 0.5`), ducking bawah suara.
- Caption tepat seperti yang saya cakap (betulkan salah dengar Whisper; simpan pembetulan dalam `caption_fix.json`).
- **Cover TikTok + Instagram** untuk setiap final: frame muka sebenar (mata buka pandang kamera, ada gerak tangan,
  bukan mulut muncung/mata separuh tutup), tag pill + baris 1 putih + baris 2 warna jenama + sub-baris, fade gelap di
  belakang teks, muka tak tertutup, kekal dalam crop grid profil TikTok (3:4) dan IG (4:5).
- Folder final: `out/final/<id>_<Comp>/` = video + `cover_tiktok.png` + `cover_instagram.png`.

**Potongan (paling penting)**
- Buang gagap, false start, ayat berulang, "okey"/"ya"/"emm", nafas panjang, jeda > 0.3 s di sambungan.
- Bila saya ulang ayat, guna **take terakhir yang paling lengkap**.
- Buang ayat "filler" yang tak menambah apa-apa.
- **Potong pada perkataan penuh**: dengar ~0.5 s pertama setiap klip (`energy20.py`); hujung klip mesti selepas
  perkataan terakhir habis (< -50 dB) — jangan "terpotong".
- Sambungan yang Whisper "reka" perkataan (cth "dan") — transkrip klip seorang diri; jika tiada, sambungan bersih.
- Selepas tukar EDL: `remap-captions.py`, masukkan semula perkataan yang tercicir di sambungan, **baca semua caption** sebelum render.

**Render**
- Render intro focus perlukan `--timeout=180000`; still `--timeout=120000`.
- Font tanpa glyph "±" → tulis "sekitar".

**Cara saya beri komen**
- Timestamp saya "0.58", "1.01" = minit.saat pada video yang dihantar → tukar ke saat sumber guna senarai klip EDL.
- Bila saya bagi komen baru yang berulang, **tambah ke CLAUDE.md** bawah "Pengajaran dari semakan" supaya tak berulang.

### 3. Buat skills dalam `.claude/skills/`
- `edit-video/SKILL.md` – **skill utama**: (0) setup container baru, (1) ambil klip dari Google Drive
  (`curl` ke `drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t`; jika dapat HTML = fail private,
  minta saya share "Anyone with the link") atau dari upload, (2) prep + gred `COOL=1` + transkrip,
  (3) pelan potongan `config.json` → `build-edl.py` → `qa-stutter.py`, (4) caption + pembetulan,
  (5) komposisi (tajuk intro, kad pada perkataan, B-roll, SFX ≤ .4, muzik 0.5, focus), (6) cover,
  (7) aliran semakan: **preview dahulu** (`--scale=0.5 --crf=24 --props='{"preview":true}'`), jangan render penuh
  sehingga saya kata "render"; lepas itu `final.sh` dan hantar 3 fail. Sertakan jadual "Apa saya kata → apa masalahnya → cara baiki"
  (cth "bunyi pelik" = nafas/onset terpotong; "ayat berulang" = simpan take ke-2; "terpotong" = hujung sebelum decay).
- `title-intro/SKILL.md` – cara tulis tajuk (tag / line1 set-up / line2 punch, huruf besar, ≲ 20 aksara/baris, mesti
  sama maksud dengan audio), kod, SFX, focus.
- `cover/SKILL.md` – cara pilih frame (contact sheet setiap 3 s → close-up mata), layout, render dua saiz.

### 4. Peraturan kerja
- ID video berturutan (`v1`, `v2`, …); beritahu saya padanan klip → ID.
- Commit + push selepas setiap langkah. **Jangan commit** `raw/`, `public/*/source`, `out/`, SFX/muzik.
- Render satu demi satu (elak kehabisan memori).
- Hantar preview/final sebagai fail supaya saya boleh tengok terus.

Mula sekarang: bina pipeline, CLAUDE.md dan 3 skills, uji dengan satu render contoh, kemudian beritahu saya bila sedia
untuk video pertama.

## ✂️ SAMPAI SINI

---

### Tips untuk yang guna prompt ini
- **Video pertama paling lama** — Claude belajar gaya anda. Setiap komen anda patut disimpan ke `CLAUDE.md`
  ("simpan ini sebagai peraturan") supaya video seterusnya makin tepat.
- Rakam dengan cahaya depan, kamera paras mata, ruang kosong di atas kepala (untuk grafik).
- Kalau salah sebut, berhenti sekejap dan ulang ayat penuh — editor akan pilih take terakhir yang lengkap.
- Hantar B-roll (klip produk dll.) bersama dan beritahu "letak B-roll ini masa saya sebut X".
