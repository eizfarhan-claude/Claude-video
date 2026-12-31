/* v68 — "4 Jalan RM5,000 Sebulan" (YouTube 1920×1080, look follows the reference youtu.be/1c-Al3JMZZ8).
   All times below are SOURCE seconds, mapped to the output through the EDL (`o`), so re-cuts keep graphics in sync. */
import React from 'react';
import type {EditProps, Sfx} from '../../engine/Edit';
import {makeTimeline, type Edl} from '../../engine/timeline';
import {BottomCards, C, Calc, HandGraph, Line, Mode, Row, Scene, SideText, WideDef, WideEdit} from '../../engine/wide';
import edlJson from './edl.json';
import captionsJson from './captions.json';

const edl = edlJson as Edl;
const tl = makeTimeline({...edl, words: captionsJson as Edl['words']}, 45);
/** source second -> output second (inside a cut: snaps to the next kept frame) */
const o = (src: number) => {
  const f = src * 30;
  for (const c of edl.clips) if (f < c.srcFrom + c.durationInFrames) return (c.outFrom + Math.max(0, f - c.srcFrom)) / 30;
  return edl.durationInFrames / 30;
};
const END = tl.total / 30;
const gold = C.gold;

const side = (from: number, to: number, lines: Line[]): Scene =>
  ({from: o(from), to: to > 509 ? END : o(to), mode: 'side', render: () => <SideText lines={lines.map((l) => ({...l, t: l.t < 0 ? 0 : o(l.t)}))} />});
const calc = (from: number, to: number, rows: Row[]): Scene =>
  ({from: o(from), to: o(to), mode: 'pip', render: () => <Calc rows={rows.map((r) => ({...r, parts: r.parts.map((p) => ({...p, t: o(p.t)}))}))} />});
const page = (mode: Mode, from: number, to: number, render: React.FC): Scene => ({from: o(from), to: o(to), mode, render});
const graph = (from: number, to: number, drawn: boolean) => page('pip', from, to, () => (
  <HandGraph t0={drawn ? -9 : o(329.9)} flat={drawn ? -9 : o(338.9)} fd={drawn ? 1 : 2.6} rise={drawn ? o(367.6) : 9999}
    note1={{t: drawn ? -9 : o(341.2), text: 'fasa bina diri'}} note2={{t: drawn ? o(368.6) : 9999, text: 'mula melonjak!'}} x1="6 bulan" x2="24 bulan" />
));

const scenes: Scene[] = [
  side(0.5, 4.40, [{t: -1, text: 'RM5,000', size: 176, c: gold, w: 900}, {t: 1.2, text: 'sebulan, 4 jalan', size: 80}]),
  side(4.70, 8.44, [{t: 4.9, spans: [{text: 'Tak perlu '}, {text: 'punch card', c: gold}], size: 66}, {t: 5.84, spans: [{text: 'Tak perlu '}, {text: 'redah jam', c: gold}], size: 66}, {t: 7.08, spans: [{text: 'Tak perlu '}, {text: 'minta cuti', c: gold}], size: 66}]),
  side(16.7, 19.95, [{t: 17.4, text: 'Jalan yang mana?', size: 76}, {t: 18.8, text: 'Berapa lama?', size: 100, c: gold}]),
  page('cards', 23.4, 34.3, () => (
    <BottomCards cards={[
      {t: o(24.0), icon: 'case', k: 'JALAN 1', v: 'Pencen'}, {t: o(24.5), icon: 'home', k: 'JALAN 2', v: 'Hartanah'},
      {t: o(25.0), icon: 'save', k: 'JALAN 3', v: 'Simpanan'}, {t: o(30.9), icon: 'lock', k: 'JALAN 4', v: '?', hot: true}]} />
  )),
  side(43.6, 47.8, [{t: 43.8, text: 'Simpan emas', size: 100, c: gold}, {t: 45.2, text: '+ pendapatan pasif', size: 68}]),
  side(50.2, 54.5, [{t: 50.4, text: '1. Pencen', size: 130, c: gold}]),
  calc(65.6, 76.8, [
    {label: 'Pencen purata', parts: [{t: 66.1, text: 'RM5,000', sub: 'sebulan', size: 84}], h: 190},
    {label: 'Mula kerja umur 25', parts: [{t: 67.9, text: '+ 30 tahun', sub: 'berkhidmat', c: C.bronze, size: 84}], h: 200},
    {label: 'Duit mula masuk', parts: [{t: 74.1, text: 'Umur 55', c: C.bronze, size: 150}], h: 230}]),
  side(79.2, 82.8, [{t: 79.4, text: 'Tukar 30 tahun', size: 96, c: gold}, {t: 80.5, text: 'hidup anda', size: 76}]),
  side(88.4, 92.9, [{t: 88.6, text: '2. Hartanah', size: 122, c: gold}]),
  calc(101.4, 108.1, [
    {label: 'Untung sewa bersih sebuah rumah', parts: [{t: 101.9, text: 'RM500', sub: 'sebulan'}], h: 200},
    {label: 'Sasaran', parts: [{t: 103.7, text: 'RM5,000', sub: 'sebulan'}], h: 210},
    {label: 'Perlu ada', parts: [{t: 106.4, text: '10 buah rumah', c: C.bronze, size: 140}], h: 220}]),
  side(112.2, 116.9, [{t: 112.5, text: 'Duit deposit'}, {t: 113.3, text: 'Kos guaman'}, {t: 114.5, text: 'Pinjaman bank', c: gold}]),
  side(117.16, 123.7, [{t: 118.2, text: 'Cari penyewa', size: 66}, {t: 118.9, text: 'Kejar sewa lambat', size: 66}, {t: 120.5, text: 'Baiki paip bocor', size: 66}, {t: 122.2, text: 'pukul 2 pagi', size: 84, c: gold}]),
  side(134.3, 138.95, [{t: 134.5, text: '10–15 tahun', size: 116, c: gold}, {t: 136.2, text: 'untuk 10 buah rumah', size: 64}]),
  side(170.8, 175.5, [{t: 171.0, text: '3. Simpanan', size: 122, c: gold}, {t: 173.0, text: 'dividen bayar anda', size: 68}]),
  calc(178.8, 193.6, [
    {parts: [{t: 178.9, text: 'RM5,000', sub: 'sebulan', size: 84}], h: 120},
    {parts: [{t: 181.0, text: 'RM60,000', sub: 'setahun', size: 84}, {t: 183.5, text: '÷ 5%', sub: 'dividen', size: 84, c: C.bronze}], h: 170},
    {label: 'Perlu simpan', parts: [{t: 188.7, text: 'RM1.2 juta', c: C.bronze, size: 170}], h: 260}]),
  side(200.1, 208.9, [{t: 200.7, text: 'RM2,000 sebulan', size: 72}, {t: 206.1, text: '600 bulan', size: 72}, {t: 207.8, text: '= 50 tahun', size: 130, c: gold}]),
  side(212.6, 216.0, [{t: 212.8, text: 'Masih perlu', size: 72}, {t: 214.1, text: '25 tahun', size: 136, c: gold}]),
  side(234.5, 238.85, [{t: 234.7, text: '4. Bisnes', size: 126, c: gold}, {t: 236.2, text: 'simpanan emas', size: 84}, {t: 238.0, text: 'bersama Public Gold', size: 56, gap: 20}]),
  side(260.7, 265.55, [{t: 260.9, text: 'Bukan sekali sahaja', size: 62}, {t: 263.0, text: 'Setiap kali', size: 122, c: gold}, {t: 264.0, text: 'mereka menyimpan', size: 70}]),
  calc(269.2, 285.9, [
    {parts: [{t: 270.1, text: '1,000', sub: 'pelanggan aktif', below: true}, {t: 273.5, text: '× RM250', sub: 'simpan sebulan', below: true}, {t: 278.8, text: '× 2%', sub: 'insentif', below: true, c: C.bronze}], h: 260},
    {label: 'Hasilnya sebulan', parts: [{t: 284.4, text: 'RM5,000', c: C.bronze, size: 190}], h: 280}]),
  side(294.9, 299.7, [{t: 295.1, text: '1,000 pelanggan', size: 90, c: gold}, {t: 297.5, text: 'dalam 24 bulan', size: 76}]),
  side(301.3, 304.2, [{t: 301.5, text: 'Lebih kurang', size: 60}, {t: 302.2, text: '42 orang', size: 130, c: gold}, {t: 303.3, text: 'sebulan', size: 72}]),
  graph(329.6, 342.6, false),
  side(342.9, 346.0, [{t: 343.0, text: 'Belajar ilmu emas', size: 72}, {t: 344.2, text: 'Belajar berkongsi', size: 72, c: gold}]),
  graph(364.4, 369.7, true),
  side(372.94, 375.7, [{t: 372.95, text: 'Team, Mentor', size: 100, c: gold}, {t: 374.3, text: 'langkah demi langkah', size: 60}]),
  side(376.0, 381.6, [{t: 376.1, text: 'Berapa lama?', size: 72}, {t: 378.7, text: '2 tahun', size: 150, c: gold}, {t: 380.1, text: 'atau 24 bulan', size: 68}]),
  side(390.8, 396.5, [{t: 391.0, text: 'Bukan 30 tahun', size: 72}, {t: 392.1, text: 'Bukan RM1.2 juta', size: 72}, {t: 394.7, text: '2 tahun sahaja', size: 100, c: gold, gap: 22}]),
  side(412.4, 418.8, [{t: 413.6, text: 'Rumah', size: 72}, {t: 414.1, text: 'Haji', size: 72}, {t: 415.5, text: 'Pendidikan anak-anak', size: 72}, {t: 417.6, text: 'lebih awal', size: 112, c: gold}]),
  side(421.66, 426.6, [{t: 421.7, text: 'Simpan emas', size: 104, c: gold}, {t: 424.5, text: 'sambil jana', size: 66}, {t: 425.6, text: 'pendapatan pasif', size: 66, gap: 0}]),
  side(440.1, 447.0, [{t: 440.2, spans: [{text: 'Tak perlu '}, {text: 'beli stok', c: gold}], size: 58}, {t: 442.1, spans: [{text: 'Tak perlu '}, {text: 'sewa kedai', c: gold}], size: 58}, {t: 443.6, spans: [{text: 'Tak perlu '}, {text: 'simpan di rumah', c: gold}], size: 58}, {t: 445.8, spans: [{text: 'Tak perlu '}, {text: 'pos barang', c: gold}], size: 58}]),
  side(454.2, 462.3, [{t: 454.4, text: 'Tiada yuran pendaftaran', size: 60}, {t: 455.9, text: 'Tiada stok', size: 60}, {t: 458.1, text: '100% online', size: 116, c: gold}]),
  side(467.4, 470.85, [{t: 468.0, text: '4 Ultimate', size: 120, c: gold}, {t: 469.0, text: 'Rewards', size: 96}]),
  side(490.9, 494.45, [{t: 491.1, text: 'Komen', size: 72}, {t: 491.5, text: '“BERMINAT”', size: 116, c: gold, w: 900}, {t: 492.5, text: 'atau DM saya terus', size: 60}]),
  side(504.96, 510.1, [{t: 505.0, text: 'Jalan dah ada.', size: 72}, {t: 506.8, text: 'Langkah pertama', size: 90, c: gold}, {t: 508.2, text: 'anda sahaja', size: 72}]),
];

// soft SFX: intro set, a slide on every page change, a tick on each title, a coin on the four results
const sfx: Sfx[] = [
  {t: 0, f: 'whoosh_impact', v: 0.26}, {t: 0.05, f: 'tech_slide', v: 0.12}, {t: 0.15, f: 'zoom_impact', v: 0.18}, {t: 0.2, f: 'impact_deep', v: 0.13}, {t: 0.7, f: 'sparkle', v: 0.12},
  ...scenes.slice(1).map((s) => ({t: s.from, f: s.mode === 'side' ? 'whoosh_small' : 'tech_slide', v: s.mode === 'side' ? 0.09 : 0.13})),
  ...[24.0, 24.5, 25.0, 30.9].map((t) => ({t: o(t), f: 'pop_msg', v: 0.12})),
  ...[74.1, 106.4, 188.7, 284.4].map((t) => ({t: o(t), f: 'coin_notif', v: 0.16})),
];

export const v68: WideDef = {
  id: 'v68', tl, scenes, sfx, face: {x: 865, y: 470},
  music: {file: 'bgm.mp3', startAt: 0, gain: 0.5},
  focus: {to: o(4.40)},
  floor: 1068, subs: true, name: {from: o(9.5) + 0.8, to: o(16.4), name: 'Izzat Farhan', role: 'Dealer Public Gold'},
};
export const EmpatJalan: React.FC<EditProps> = (p) => <WideEdit {...p} def={v68} />;
