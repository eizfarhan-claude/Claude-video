---
name: video-animasi-emas
description: Hasilkan video animasi 9:16 gaya kartun bulat untuk content emas Cikgu Al, dengan voice over ElevenLabs disegerakkan dan kredit Izzat Farhan & Cikgu Al.
---

# Video animasi emas (gaya "Konvo Yang Sama")

Balas dalam Bahasa Melayu, ringkas. Guna task list. Satu render penuh sahaja selepas semak frame.

## 1. Sediakan folder kerja
- Buat folder projek baru (cth. `video-<tajuk>/`) dan salin `scripts/lib.py`, `scripts/render.py`, `scripts/music.py`, `scripts/vo_align.py` dari folder skill ini ke dalamnya.
- Contoh babak lengkap: `scripts/contoh/scenes_duit_kahwin.py` (14 babak, ~68s).
- Keperluan: `pip install pycairo numpy`, `ffmpeg`, font **Poppins** dipasang dalam sistem.

## 2. Tulis babak baru (`scenes.py`)
- Salin pola contoh: setiap babak `@scene(dur, subs=[(t0,t1,teks)], pops=[masa])`, fungsi `(ctx, t, ov)` — `ov=False` lukis dunia (kena zoom perlahan), `ov=True` lukis teks besar.
- Watak sedia ada: AMIR, DANISH (spiky), AISYAH (hijab), AYAH (kopiah, misai); pilihan `gown/cap/apron/songkok`; ekspresi `happy/smile/neutral/sad/laugh`. Prop: `phone()` skrin GAP (berlabel ILUSTRASI SAHAJA), `gold_bar()`, `confetti()`, `room()`, `window()`, `plant()`.
- Kanvas 720x1280 @30fps. Teks besar di y≈150–420, subtitle y=1010; elak watak/prop melepasi y≈960 supaya tidak tindih subtitle. Hijau untuk untung, merah untuk rugi, emas untuk gram.
- Watermark dalam `lib.watermark()`: "Izzat Farhan & Cikgu Al". CTA akhir: "Klik bio / PM" + "Izzat Farhan" + "& Cikgu Al".
- Babak yang tunjuk nilai RM: tambah nota "*Anggaran ikut harga semasa. Harga emas boleh naik & turun."

## 3. Semak sebelum render
`python3 render.py preview <babak> <saat> out.png` untuk setiap babak, gabung contact sheet (`ffmpeg -pattern_type glob -i 'prev/*.png' -vf "scale=240:-1,tile=7x2"`), lihat dan betulkan tindihan. Kemudian `python3 render.py all`, gabung dengan concat demuxer `-c copy`, `python3 music.py` (muzik lembut + bunyi pop dijana sendiri), campur dengan video.

## 4. Voice over ElevenLabs
- Suara **Imran – Malay Calm Narrator** `3jxi1CZwNEucz07D3nOw` (pilihan pengguna), model `eleven_v4`. Guna connector/MCP ElevenLabs jika ada, atau API (`ELEVENLABS_API_KEY`) jika pengguna sediakan.
- Satu baris skrip setiap ayat; tulis nombor dalam perkataan; "..." untuk jeda; ayat akhir "Klik bio, atau PM Izzat Farhan dan Cikgu Al." Simpan baris yang sama ke `vo_lines.txt`.
- Jika fail audio tidak boleh dimuat turun terus, minta pengguna pilih take dan beri fail MP3.
- Segerakkan: `ffmpeg -i vo.mp3 -af silencedetect=noise=-35dB:d=0.12 -f null -` → tulis "mula tamat" setiap jeda ke `sil.txt` → `python3 vo_align.py vo_lines.txt sil.txt <tempoh>` → letak setiap segmen pada masa mula subtitle babak + 0.2s. Jika ayat lebih panjang dari babak, panjangkan babak (render semula babak itu sahaja).
- Campur: muzik `volume=0.28`, suara `1.15`, `amix normalize=0`, `alimiter`. Beritahu pengguna penjajaran berdasarkan jeda, minta semak.

## 5. Hantar
Beri video akhir (nama fail jelas) dan satu ayat ringkas apa yang berubah. Jika tiada akses ElevenLabs, sebut CapCut TTS / rakam suara sendiri sebagai pilihan; jangan klon suara pencipta lain.
