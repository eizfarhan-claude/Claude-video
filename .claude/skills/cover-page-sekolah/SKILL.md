---
name: "cover-page-sekolah"
description: "Buat cover page dokumen sekolah SMK Dato' Shahbandar Hussain (analisis peperiksaan, PBD, profil dll.) dengan reka letak standard sekolah, A4 landskap."
---

# Cover Page Sekolah — SMK Dato' Shahbandar Hussain

Guna bila pengguna minta cover page / kulit fail untuk dokumen sekolah (contoh: Analisis Peperiksaan Awam (SPM), Analisis Pentaksiran Bilik Darjah, Analisis Ujian/Peperiksaan Dalaman Mengikut Tingkatan, Profil Mata Pelajaran).

## Langkah
1. Dapatkan TAJUK dan TAHUN daripada pengguna (jika tahun tidak disebut, guna tahun semasa).
2. Minta pengguna attach fail logo sekolah (lencana) dan logo TS25 jika belum ada dalam perbualan ini. Guna fail logo asal, bukan gambar yang dipotong daripada foto.
3. Buat sebagai fail HTML, satu halaman A4 landskap 1123×794 px (`@page { size: A4 landscape; margin: 0 }`), logo dirujuk dari fail tempatan. Tukar ke PDF untuk cetak (cth. Chrome headless `--print-to-pdf`, atau Playwright / WeasyPrint jika ada). Jika artifact Design tersedia, boleh guna itu sebagai ganti.
4. Jika pengguna minta beberapa cover sekaligus, buat satu halaman bagi setiap tajuk (`page-break-after: always`) dalam fail yang sama supaya keluar sebagai satu PDF.

## Reka letak (tetap)
- Latar belakang PUTIH (tiada warna).
- Bingkai luar hitam 4px, jarak 26px dari tepi kertas; padding dalam ~30px atas, 56px sisi.
- Atas, tengah: lencana sekolah + logo TS25 bersebelahan, tinggi ~118px, jarak 22px.
- Blok alamat (Arial, bold, tengah):
  - SMK DATO’ SHAHBANDAR HUSSAIN, (31px)
  - 27600 RAUB, PAHANG (31px)
  - TEL: 09-3551477 / FAX: 09-3551477 (29px)
  - Email : CEB6027@moe.edu.my (20px, bukan bold, bergaris bawah)
- Kotak tajuk: bingkai hitam 3px, lebar penuh, mengisi baki ruang hingga bawah; teks Times New Roman bold, tengah, huruf besar.
  - Baris 1: ANALISIS (atau perkataan pertama tajuk)
  - Baris 2: nama peperiksaan/pentaksiran
  - Baris akhir: TAHUN <tahun>
  - Saiz fon 60px untuk 3 baris; turunkan ke ~50px jika 4 baris atau baris panjang (>22 aksara).
- TIADA baris "Disediakan oleh" dan TIADA tab "SU Kurikulum".

## Contoh tajuk yang pernah digunakan
- ANALISIS / PENTAKSIRAN BILIK DARJAH / TAHUN 2026
- ANALISIS / PEPERIKSAAN AWAM (SPM) / TAHUN 2026
- ANALISIS / UJIAN/PEPERIKSAAN DALAMAN / MENGIKUT TINGKATAN / TAHUN 2026