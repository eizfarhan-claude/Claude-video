/* TikTok cut-downs of v68 "4 Jalan RM5,000" (data/v68/tt.json -> scripts/tt-cuts.py): face to camera + moving text.
   All six share public/v68t (portrait studio B, shelf behind the speaker). */
import React from 'react';
import {Sequence} from 'remotion';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, EndAsk, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Timeline, Word} from '../../engine/timeline';
import {CalcCard, ChecklistCard, Choices, GItem, IconGift, IconHouse, IconRepeat, IconShield, IconWallet, PathsCard, Schedule, StepCard, TitleCard} from '../../engine/kit';
import {IconClock, IconCoin, IconTarget} from '../../engine/ui';
import {Kinetic, KineticShade} from '../../engine/kinetic';
import {HOT} from './hot';
import e69 from '../v69/edl.json'; import c69 from '../v69/captions.json';
import e70 from '../v70/edl.json'; import c70 from '../v70/captions.json';
import e71 from '../v71/edl.json'; import c71 from '../v71/captions.json';
import e72 from '../v72/edl.json'; import c72 from '../v72/captions.json';
import e73 from '../v73/edl.json'; import c73 from '../v73/captions.json';
import e74 from '../v74/edl.json'; import c74 from '../v74/captions.json';

type Title = {part?: string; line0?: string; tag: string; line1: string; line2: string};
type Cards = {items: GItem[]; ticks: number[]; coins?: number[]; end: {ask: string; gold: string; type: string}};
const HOLD = 108;        // silent end card after the last word (owner: no spoken CTA / teaser, end on "Nak tahu jalan ke-2? Komen PART 2")
const make = (edl: unknown, caps: unknown, title: Title, music: number, build: (t: Timeline) => Cards): {def: VideoDef; C: React.FC<EditProps>} => {
  const tl = makeTimeline({...(edl as Edl), words: caps as Word[]}, HOLD);
  const {items, ticks, coins = [], end} = build(tl);
  const endAt = tl.edl.durationInFrames, last = tl.edl.clips[tl.edl.clips.length - 1];
  const hookEnd = tl.edl.clips.find((c) => c.section !== 'hook')!.outFrom / 30;      // exactly on the cut: cut-outs exist for the hook frames only
  const all: GItem[] = [{from: 0, to: hookEnd, render: (d) => <TitleIntro dur={d} {...title} l2At={14} />}, ...items];
  const sfx: Sfx[] = [
    {t: 0, f: 'whoosh_impact', v: 0.26}, {t: 0.1, f: 'tech_slide', v: 0.12}, {t: 0.2, f: 'zoom_impact', v: 0.18}, {t: 0.47, f: 'impact_deep', v: 0.13}, {t: 0.7, f: 'sparkle', v: 0.12},
    {t: endAt / 30, f: 'whoosh_impact', v: 0.22}, {t: endAt / 30 + 0.4, f: 'impact_deep', v: 0.13}, {t: endAt / 30 + 1.15, f: 'pop_msg', v: 0.28}, {t: endAt / 30 + 2.2, f: 'sparkle', v: 0.14},
    ...items.map((i) => ({t: i.from, f: 'whoosh_small', v: 0.2})), ...ticks.map((t) => ({t, f: 'pop_msg', v: 0.2})), ...coins.map((t) => ({t, f: 'coin_notif', v: 0.2})),
  ];
  const Overlays: React.FC<{hq: boolean}> = () => (
    <>
      <KineticShade />
      <IntroFlash />
      <Schedule items={all} total={endAt + 4} />
      <Kinetic words={tl.words} hot={HOT} total={endAt} />
      <Sequence from={endAt} layout="none"><EndAsk {...end} shade={<KineticShade />} src="v68t/source/video.mp4" at={last.srcFrom + last.durationInFrames - 2} /></Sequence>
    </>
  );
  const zoom: Record<string, number[]> = {hook: [1]};
  [...new Set(tl.words.map((w) => w.section))].slice(1).forEach((s, i) => { zoom[s] = i % 2 ? [1, 1.05] : [1.06, 1.0]; });
  const def: VideoDef = {id: 'v68t', tl, Overlays, sfx, punches: [...ticks, ...coins], zoom, music: {file: 'bgm.mp3', startAt: music, gain: 0.5}, focus: {to: hookEnd},
    outline: true, introZoom: 0.1, introShift: 48};      // owner: line around the body + blur + zoom in, no name on top
  // props {"room": true} = the original room (scripts/tt-room.sh) instead of the studio plate
  const roomDef: VideoDef = {...def, id: 'v68r'};
  return {def, C: (p) => <Edit def={(p as EditProps & {room?: boolean}).room ? roomDef : def} {...p} />};
};

/* 1 — ringkasan empat jalan */
export const TT1 = make(e69, c69, {tag: 'Pendapatan pasif', line1: '4 JALAN UNTUK', line2: 'RM5,000 SEBULAN'}, 0, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  const step = (n: number, a: string, b: string, title: string, sub: string, subAt: number): GItem => ({from: S(a) + 0.05, to: E(b) + 0.05, render: (d, r) => <StepCard dur={d} n={n} total={4} solo={`Jalan ${n}`} title={title} sub={sub} subAt={r(subAt)} />});
  const s = [at('j1b', '30'), at('j2b', '10'), at('j3b', 'rm1.2'), at('j4', 'public')];
  return {items: [
    step(1, 'j1', 'j1b', 'PENCEN', 'lebih kurang 30 tahun berkhidmat', s[0]),
    step(2, 'j2', 'j2b', 'HARTANAH', 'perlu 10 buah rumah sewa', s[1]),
    step(3, 'j3', 'j3b', 'SIMPANAN', 'perlu RM1.2 juta (dividen 5%)', s[2]),
    step(4, 'j4', 'j4', 'BISNES SIMPANAN EMAS', 'bersama Public Gold', s[3]),
    ], end: {ask: 'NAK MULA', gold: 'JALAN KE-4?', type: 'BERMINAT'}, ticks: [s[0], s[1], s[3]], coins: [s[2]]};
});

/* 2 — pencen */
export const TT2 = make(e70, c70, {part: 'PART 1', tag: '4 jalan pendapatan pasif', line0: 'NAK RM5,000 SEBULAN?', line1: 'JALAN PERTAMA', line2: 'PENCEN'}, 30, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  // tile 4 is only a "?" (owner: ramai belum tahu)
  const q = at('topik', 'empat');
  const ic = (I: React.FC<{size?: number}>) => <I size={54} />;
  return {items: [
    // four separate ways, not one journey (owner): own tile + own arrow to RM5,000, nothing joining them
    {from: q - 0.15, to: E('topik') + 0.05, render: (d) => <PathsCard dur={d} goal="RM5,000" items={[
      {text: 'PENCEN', icon: ic(IconClock), at: 2}, {text: 'HARTANAH', icon: ic(IconHouse), at: 2}, {text: 'ASB', icon: ic(IconWallet), at: 2}, {text: '', icon: null, at: 8}]} />},
    {from: S('j1') + 0.05, to: E('j1') + 0.05, render: (d, r) => <StepCard dur={d} n={1} total={4} solo="Jalan 1" title="PENCEN" sub="jalan paling biasa kita dengar" subAt={r(at('j1', 'paling'))} />},
    {from: at('pencen', 'purata') - 0.1, to: E('pencen') + 0.05, render: (d, r) => <BigStat dur={d} label="Pencen purata sebulan" value={5000} prefix="RM" sub="perlu 30 tahun berkhidmat" subAt={r(at('pencen', '30'))} icon={<IconCoin size={92} />} />},
    {from: at('maksud', 'anda') - 0.1, to: E('maksud') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconClock size={84} />} label="Mula umur 25 + 30 tahun" title="UMUR 55" size={84} />},
    {from: at('pasif', 'tapi'), to: E('pasif') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Harganya" title="30 TAHUN HIDUP ANDA" size={54} gold={false} />},
    ], end: {ask: 'NAK TAHU', gold: 'JALAN KE-2?', type: 'PART 2'}, ticks: [q, at('pencen', '30'), at('pasif', '30')], coins: [at('pencen', 'rm5,000')]};
});

/* 3 — hartanah */
export const TT3 = make(e71, c71, {part: 'PART 2', tag: '4 jalan pendapatan pasif', line0: 'NAK RM5,000 SEBULAN?', line1: 'JALAN KEDUA', line2: 'HARTANAH'}, 60, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  const f = [at('fikir', 'deposit'), at('fikir', 'guaman'), at('fikir', 'pinjaman')], k = [at('kerja', 'cari'), at('kerja', 'kejar'), at('kerja', 'baiki')];
  return {items: [
    {from: at('kira', 'rm500') - 0.1, to: at('kira', '10') - 0.2, render: (d) => <BigStat dur={d} label="Untung sewa bersih sebuah rumah" value={500} prefix="RM" sub="sebulan" subAt={12} icon={<IconHouse size={84} />} />},
    {from: at('kira', '10') - 0.2, to: E('kira') + 0.45, render: (d) => <CalcCard dur={d} label="Untung sewa bersih sebulan" a="RM500" aAt={2} b="10 rumah" bAt={6} result={5000} rAt={12} />},
    {from: f[0] - 0.35, to: E('fikir') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="Setiap rumah perlu" rows={[{text: 'Duit deposit', at: r(f[0])}, {text: 'Kos guaman', at: r(f[1])}, {text: 'Pinjaman lulus', at: r(f[2])}]} />},
    {from: k[0] - 0.35, to: E('kerja') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="Kerja anda pula" rows={[{text: 'Cari penyewa', at: r(k[0]), bad: true}, {text: 'Kejar sewa lambat', at: r(k[1]), bad: true}, {text: 'Paip bocor pukul 2 pagi', at: r(k[2]), bad: true}]} />},
    {from: at('lama', 'perlu') - 0.05, to: E('lama') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconHouse size={80} />} label="Untuk kumpul 10 buah rumah" title="10 HINGGA 15 TAHUN" size={60} />},
    ], end: {ask: 'NAK TAHU', gold: 'JALAN KE-3?', type: 'PART 3'}, ticks: [...f, ...k], coins: [at('kira', '10') + 0.3]};
});

/* 4 — simpanan RM1.2 juta */
export const TT4 = make(e72, c72, {part: 'PART 3', tag: '4 jalan pendapatan pasif', line0: 'NAK RM5,000 SEBULAN?', line1: 'JALAN KETIGA', line2: 'ASB'}, 90, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  const j = at('dividen', 'rm1.2'), b6 = at('simpan', '600'), y50 = at('simpan', '50');
  return {items: [
    {from: at('jom', 'rm5,000') - 0.1, to: E('jom') + 0.05, render: (d, r) => <CalcCard dur={d} label="Perlu dalam setahun" a="RM5,000" aAt={2} b="12 bulan" bAt={r(at('jom', 'sebulan'))} result={60000} rAt={r(at('jom', 'rm60,000'))} />},
    {from: S('dividen') + 0.05, to: j - 0.15, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="RM60,000 setahun, dividen 5%" title="PERLU SIMPAN BERAPA?" gold={false} size={52} />},
    {from: j - 0.15, to: E('dividen') + 0.1, render: (d) => <BigStat dur={d} label="Jawapannya" value={1200000} prefix="RM" sub="RM1.2 juta" subAt={30} icon={<IconCoin size={92} />} />},
    {from: b6 - 0.1, to: E('simpan') + 0.1, render: (d, r) => <BigStat dur={d} label="Simpan RM2,000 setiap bulan" value={600} suffix=" BULAN" sub="iaitu 50 tahun" subAt={r(y50)} icon={<IconClock size={84} />} />},
    {from: S('semula') + 0.05, to: E('semula') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Kalau dividen" title="DISIMPAN SEMULA" size={60} sub="masih perlu lebih kurang 25 tahun" subAt={r(at('semula', '25'))} />},
    {from: at('jauh', 'selamat') - 0.15, to: E('jauh') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Jalan ini', main: 'SELAMAT', at: 3, good: true}, {top: 'Tapi', main: 'TERLALU JAUH', at: r(at('jauh', 'terlalu')), bad: true}]} />},
    ], end: {ask: 'RAMAI BELUM TAHU', gold: 'JALAN KE-4?', type: 'PART 4'}, ticks: [b6, y50, at('semula', '25'), at('jauh', 'terlalu')], coins: [j]};
});

/* 5 — formula bisnes simpanan emas */
export const TT5 = make(e73, c73, {part: 'PART 4', tag: '4 jalan pendapatan pasif', line0: 'RAMAI BELUM TAHU', line1: 'JALAN KEEMPAT', line2: '?'}, 120, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  const q = at('formula', 'rm250'), p2 = at('formula', '2%'), rr = at('formula', 'rm5,000');
  return {items: [
    // the answer appears only when he says it (title and cover keep the "?")
    {from: S('jawab') + 0.05, to: E('jawab') + 0.1, render: (d, r) => <StepCard dur={d} n={4} total={4} solo="Jalan 4" title="BISNES SIMPANAN EMAS" sub="bersama Public Gold" subAt={r(at('jawab', 'public'))} />},
    {from: S('nak') + 0.05, to: E('nak') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Ramai nak emas, tapi" title="TAK TAHU NAK MULA" size={56} />},
    {from: at('tugas', 'dealer') - 0.1, to: E('tugas') + 0.05, render: (d, r) => <ChecklistCard dur={d} label="Tugas dealer" rows={[{text: 'Bantu mereka mula', at: r(at('tugas', 'bantu'))}, {text: 'Teman terus menyimpan', at: r(at('tugas', 'teman'))}]} />},
    {from: at('insentif', 'public') - 0.05, to: E('insentif') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconGift size={84} />} label="Pelanggan beli emas" title="DEALER DAPAT INSENTIF" size={50} sub="setiap kali mereka menyimpan" subAt={r(at('insentif', 'setiap', 1))} />},
    {from: q - 0.15, to: E('formula') + 0.1, render: (d, r) => <CalcCard dur={d} label="Contoh kiraan sebulan" a="1,000 × RM250" aAt={4} b="2%" bAt={r(p2)} result={5000} rAt={r(rr)} sub="pelanggan aktif × simpanan × insentif" subAt={r(p2) + 20} />},
    {from: at('ramai', '1,000') - 0.1, to: at('ramai', 'kalau') - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconTarget size={84} />} label="Kalau buat secara serius" title="1,000 PELANGGAN" size={64} sub="sasaran dalam 24 bulan" subAt={r(at('ramai', '24'))} />},
    {from: at('ramai', 'lebih') - 0.1, to: E('ramai') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconTarget size={84} />} label="Dibahagi sama rata" title="42 ORANG SEBULAN" size={60} />},
    ], end: {ask: 'NAK TAHU CARA', gold: 'TANPA STOK?', type: 'PART 5'}, ticks: [at('tugas', 'bantu'), at('tugas', 'teman'), at('insentif', 'insentif'), p2, at('ramai', '42')], coins: [rr]};
});

/* 6 — tanpa stok, 4 ganjaran */
export const TT6 = make(e74, c74, {part: 'PART 5', tag: 'Bisnes emas', line1: 'TAK PERLU STOK', line2: 'TAK PERLU KEDAI'}, 150, (t) => {
  const {at, sectionStart: S, sectionEnd: E} = t;
  const k = [at('tiada', 'yuran'), at('tiada', 'stok'), at('tiada', '100%')];
  return {items: [
    {from: at('terus', 'emas') - 0.1, to: E('terus') + 0.3, render: (d) => <TitleCard dur={d} icon={<IconShield size={80} />} label="Beli terus dari Public Gold" title="100% MILIK PELANGGAN" size={50} />},
    {from: S('tiada') + 0.02, to: E('tiada') + 0.1, render: (d, r) => <ChecklistCard dur={d} label="Nak mula jadi dealer" rows={[{text: 'Tiada yuran pendaftaran', at: r(k[0])}, {text: 'Tiada stok', at: r(k[1])}, {text: '100% online', at: r(k[2])}]} />},
    {from: at('ganjaran', '4') - 0.1, to: E('ganjaran') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconGift size={84} />} label="Untuk dealer Public Gold" title="4 ULTIMATE REWARDS" size={56} shine />},
  ], end: {ask: 'NAK TAHU', gold: '4 GANJARAN ITU?', type: 'BERMINAT'}, ticks: [...k], coins: [at('ganjaran', '4')]};
});
