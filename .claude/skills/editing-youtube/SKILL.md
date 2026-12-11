---
name: editing-youtube
description: Edit rakaman panjang (sesi Zoom/BOP, temubual, kelas) jadi video YouTube 16:9 dengan subtitle sahaja, tanpa animasi. Transkrip dengan Hyperframes/whisper, buang "So", "err/emm", "okey" pengisi, gagap, ayat berulang dan jeda panjang, tetapi kekalkan dialog tetamu sepenuhnya.
---

# Editing YouTube: subtitle sahaja, tanpa gagap

Input: rakaman panjang (biasanya Zoom, satu penyampai + seorang tetamu, kadang kongsi skrin), dari Google Drive atau fail.
Output: `out/<nama>_final.mp4` (1920x1080, 25 fps, H.264 CRF 20, AAC 192k) + `out/<nama>_final.srt`.

## Brief tetap (wajib ikut)
- **Subtitle sahaja.** Tiada animasi, tiada motion graphic, tiada muzik.
- **Buang setiap "So"** dan pengisi: "Alright", "err/errmm/emm", "aa", "haa", "eh", dan "Okey" yang tiada makna.
  Kekalkan "Okey" yang menjawab: "Okey baik", "Okey silakan", "Okey dapat".
- **Buang gagap dan ayat berulang** (contoh "wang, wang emas", "bulan, bulan 12", "Encik Encik", "tak ada tak ada"),
  mula semula ayat (false start), dan cakap sampingan.
- **Buang jeda**: senyap lebih 0.28 s dipendekkan (0.1 s kepala + 0.12 s ekor).
- **Dialog tetamu (contoh Cik Farhana) dikekalkan SEPENUHNYA**, termasuk "okey" dan ulangan yang dia sendiri sebut, soal jawab
  peribadi ("masih student ke?", "stay dekat Penang ke?") dan semakan skrin ("boleh nampak slide?"). Jangan anggap soal jawab
  ini "awkward moment". Hanya pengisi milik penyampai di sekeliling giliran tetamu yang dibuang.
- **Mula terus pada ayat pertama sebenar** (contoh "Terima kasih untuk join sesi…"). Tiada "So… errmm" di intro.
  Semak 5 s pertama selepas setiap build.
- **Hujung**: ikut masa yang pengguna beri (contoh "cut pada 20:51"). Perkataan terakhir jangan terpotong (tail ≥ 0.25 s).
- Subtitle: Liberation Sans 58, outline 3.5, shadow 1.5, MarginV 56, maks 44 aksara sebaris, ikut ayat. Betulkan ejaan nama
  (Public Gold, G100, UiTM, nama mentor, nama tetamu) dengan `fixes` (regex) dan `word_fix` (ikut indeks perkataan).
- Peraturan TikTok dalam CLAUDE.md projek (pusat x=540) **tidak terpakai** untuk video landskap YouTube ini.

## Alat
- Whisper: `/root/.cache/hyperframes/whisper/whisper.cpp/build/bin/whisper-cli` (set `LD_LIBRARY_PATH` ke folder itu),
  model `/root/.cache/hyperframes/whisper/models/ggml-large-v3.bin`. Jika tiada, jalankan `npx hyperframes transcribe` sekali.
- CTC forced alignment: torchaudio `MMS_FA` dalam venv (`python3 -m venv <scratch>/venv && <scratch>/venv/bin/pip install torch torchaudio numpy`).
  Jangan `pip install --break-system-packages`.
- Skrip dalam `scripts/` skill ini. Satu folder data setiap video: `data/<id>/`.

## Aliran kerja

1. **Muat turun & sediakan audio**
   ```bash
   ffmpeg -i raw.mp4 -ac 1 -ar 16000 voice16k.wav
   ffmpeg -i raw.mp4 -ac 2 -ar 48000 a48.wav
   ```
   Tengok beberapa frame untuk tentukan `layout` (bila kepala penyampai / bila kongsi skrin) dan `head_crop` / `share_crop`
   (`[w,h,x,y]` dalam frame sumber). Salin `templates/youtube.json` ke `data/<id>/youtube.json` dan isi.

2. **Transkrip berpotong (chunk)**: fail penuh sekali gus tersekat dalam senyap.
   ```bash
   python3 scripts/chunk-audio.py voice16k.wav ch
   cd ch && LD_LIBRARY_PATH=$B $B/whisper-cli -m $M -l ms -t 4 -mc 0 -nfa -dtw large.v3 -ojf -np $(ls k*.wav | sed 's/^/-f /')
   python3 scripts/merge-dtw-chunks.py ch data/<id>/words_dtw.json
   ```
   `-nfa` wajib (tanpa itu `t_dtw` = -1). `-mc 0` elak gelung. Guna banyak `-f` dalam SATU proses (model dimuat sekali).

3. **Selaraskan perkataan (CTC)**: masa Whisper lewat 0.1–0.3 s, jadi "Okey"/"So" masih kedengaran tanpa langkah ini.
   ```bash
   <venv>/bin/python scripts/ctc-align.py voice16k.wav data/<id>/words_dtw.json ch/bounds.data data/<id>/words_aligned.json
   ```

4. **Senarai potongan**: baca transkrip penuh (indeks: teks) dan tulis dalam `data/<id>/`:
   - `manual_cuts.json`: `[i, j, "teks tepat perkataan i..j"]` untuk ayat berulang, false start, cakap sampingan. Teks disemak (assert).
   - `protect.json`: `[i, j, "nota"]` untuk **setiap giliran tetamu**, bermula dari perkataan pertama tetamu, bukan "So" atau
     "Okey" penyampai sebelumnya. Tiada potongan perkataan atau audio di dalamnya.
   - `keep_words.json`: perkataan yang peraturan automatik tersilap buang.
   - `audio_only_cuts.json`: `[a, b]` saat sumber untuk gagap yang Whisper tak transkrip. Tulis `"123.45!"` untuk masa tepat.
   - `word_fix.json`: pembetulan ejaan subtitle ikut indeks.

   Kemudian:
   ```bash
   python3 scripts/make-cuts.py data/<id> <END>   # END = saat terakhir (cth 1251.2) atau indeks perkataan (cth w3031)
   python3 scripts/build-youtube.py data/<id>/youtube.json voice16k.wav a48.wav <out>
   ffmpeg -v error -y -i <out>/voice.wav -ac 1 -ar 16000 <out>/v16.wav
   ```
   `make-cuts.py` buang pengisi automatik dan ulangan serta-merta 1–3 perkataan (kecuali "belajar, belajar").
   Kata ganda sah ("anak-anak", "training-training") tidak terjejas.

5. **Semakan gagap terperinci** (ini paling penting; pengguna akan perasan apa yang terlepas):
   - **Semakan sambungan**: transkrip semula ±1.5 s di setiap titik potong dalam audio yang sudah diedit, dan cari baki
     "So/Okey/Alright", perkataan berulang, atau perkataan terpotong.
   - **Semakan suku kata** (gagap tersembunyi):
     `python3 scripts/burst-check.py data/<id>/words_aligned.json voice16k.wav <out>/keep.json bc <end_word>`
     Kemudian transkrip setiap klip `bc/b###.wav` **secara berasingan**. Dalam ayat penuh, Whisper "membetulkan" gagap,
     tetapi bila didengar sendirian ia keluar ("kuat-kuat emas" = "wang, wang emas"; "Dekat Dekat" = "eh… D… Jerman";
     "bermula Err"). Banyak calon palsu (akronim, nombor, "Terima kasih kerana menonton!" = halusinasi), jadi abaikan yang itu.
   - Untuk setiap calon sebenar, cari titik potong tepat: profil tenaga 20 ms (dB) + transkrip klip kecil dengan `-dtw`.
     Potong di lembah tenaga (< -40 dB) dan masukkan sebagai `["a!","b!"]` dalam `audio_only_cuts.json`.
     Awas: "Err" dalam klip pendek selalunya awal perkataan seterusnya yang terpotong. Sahkan sebelum potong.
   - **Selepas setiap potongan, dengar semula** tempat itu dalam audio yang diedit (±3 s). Pastikan perkataan sebenar tidak hilang
     (contoh "kalau" ikut terpotong bersama "okey").
   - Semak 5 s pertama (mula pada ayat sebenar) dan semua giliran tetamu (lengkap).

6. **Render**
   ```bash
   ffmpeg -v error -y -i raw.mp4 -i <out>/voice.wav -filter_complex_script <out>/video.ffscript -map "[v]" -map 1:a \
     -c:v libx264 -preset medium -crf 20 -r 25 -c:a aac -b:a 192k -movflags +faststart out/<nama>_final.mp4
   ```
   Jalankan di latar belakang (~30–40 min untuk 16 min video). Salin `<out>/subs.srt` ke `out/<nama>_final.srt`.
   Hantar kedua-dua fail kepada pengguna.

7. **Laporan kepada pengguna** (Bahasa Melayu): panjang akhir, apa yang dibuang (dengan minit), apa yang dikekalkan (dialog tetamu),
   dan tempat yang tidak pasti. Beritahu dengan jujur bahawa semakan automatik tidak menjamin 100%. Minta minit jika masih ada gagap.

## Pengajaran (jangan ulang kesilapan)
- Whisper kadang menggandakan frasa yang tidak diulang (phantom), dan kadang menggabungkan ulangan sebenar jadi satu.
  Jangan potong audio berdasarkan transkrip sahaja. Sahkan dengan tenaga atau klip kecil.
- Pitch tidak cukup untuk bezakan penutur (Zoom). Kenal pasti giliran tetamu ikut isi perbualan.
- Semakan verbatim penuh dengan prompt ("Saya, saya, err…") TIDAK menangkap gagap. Guna semakan suku kata + klip berasingan.
- Model fonetik MMS (greedy CTC) juga tidak menunjukkan gagap dengan jelas. Tak perlu ulang.
- Selang potongan dikuantum ke 1/25 s. Pilih masa tepat pada gandaan 0.04.
- Fail `.wav.json` whisper menulis ganti fail sama nama. Simpan metadata sebagai `meta.data`.
