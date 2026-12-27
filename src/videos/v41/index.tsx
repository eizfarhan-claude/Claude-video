/* v41 — Nak kahwin tahun depan? Jangka pendek simpan DUIT, emas untuk 3–5 tahun (komen WhatsApp penyimpan) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, ShotCut, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, ChecklistCard, CtaCard, GItem, IconCalendar, IconRings, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconClock, IconCoin, IconTarget, IconBank} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  komen: at('komen', 'komen'),
  soalan: at('komen', 'saya', 1),
  jawab: S('jawab'),
  jawapan: at('jawab', 'jawapannya'),
  duitAt: at('jawab', 'simpan'),
  duit: at('jawab', 'duit'),
  baik: at('jawab', 'baik'),
  asb0: S('asb'),
  asb: at('asb', 'asb'),
  emasA: at('asb', 'emas'),
  fokus0: S('fokus'),
  dua: at('fokus', '2'),
  kalau: at('fokus', 'kalau'),
  pastikan: at('fokus', 'pastikan'),
  empat: at('fokus', '4'),
  bulan0: S('bulan'),
  besar: at('bulan', 'besar'),
  dia: at('bulan', 'dia'),
  rm1600: at('bulan', 'rm1,600'),
  tahun: at('bulan', 'tahun'),
  calon0: S('calon'),
  calon: at('calon', 'calon'),
  rek0: S('rekomen'),
  tabungan: at('rekomen', 'tabungan'),
  melalui: at('rekomen', 'melalui'),
  least2: at('rekomen', 'at', 1),
  gram1: at('rekomen', '1'),
  dana2: at('rekomen', 'dana', 1),
  jangan0: S('jangan'),
  sesuai: at('jangan', 'sesuai'),
  amount: at('jangan', 'amount'),
  awal0: S('awal'),
  mulakan: at('awal', 'mulakan'),
  bilabila: at('awal', 'bila-bila'),
  cta0: S('cta'),
  hari: at('cta', 'hari'),
  bermula: at('cta', 'bermula'),
  tengok: at('cta', 'tengok'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

/* WhatsApp screenshot (1080×1071): question bubbles on top, his reply below */
const WA = {from: M.komen - 0.1, to: M.duitAt - 0.05};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dana kahwin" line1="NAK KAHWIN TAHUN DEPAN?" line2="SIMPAN DUIT, BUKAN EMAS" l2At={14} />
  )},
  {from: M.duitAt - 0.05, to: E('jawab') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Jangka masa pendek (bawah 2 tahun)" title="SIMPAN DUIT" size={66} sub="jauh lebih baik" subAt={r(M.baik)} />
  )},
  {from: M.asb0 + 0.05, to: E('asb') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Dana kecemasan', main: 'ASB', at: r(M.asb), good: true},
      {top: 'Berbanding', main: 'EMAS', at: r(M.emasA)},
    ]} />
  )},
  {from: M.fokus0 + 0.05, to: M.kalau - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconClock size={80} />} label="Fokus simpanan emas" title="2–3 TAHUN KE ATAS" size={60} />
  )},
  {from: M.kalau - 0.1, to: E('fokus') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Kumpul dana kahwin guna emas?" title="KAHWIN 3–4 TAHUN LAGI" size={56} />
  )},
  {from: S('bulan') + 0.05, to: M.dia - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="RM20,000 dalam masa terdekat" title="AMOUNT SANGAT BESAR" size={56} />
  )},
  {from: M.dia - 0.1, to: E('bulan') + 0.15, render: (d, r) => (
    <BigStat dur={d} label="Perlu menabung sebulan" value={1600} prefix="RM" sub="untuk RM20,000 tahun hadapan" subAt={r(M.tahun)} icon={<IconCoin size={70} />} />
  )},
  {from: M.calon0 + 0.05, to: E('calon') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Biasanya anak muda" title="PLAN KAHWIN BILA ADA CALON" size={48} />
  )},
  {from: M.rek0 + 0.05, to: M.least2 - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Ada calon atau belum" title="BINA DANA KAHWIN" size={60} sub="3–5 tahun · melalui simpanan emas" subAt={r(M.tabungan)} />
  )},
  {from: M.least2 - 0.1, to: E('rekomen') + 0.15, render: (d, r) => (
    <BigStat dur={d} label="Menabung sekurang-kurangnya" value={1} suffix=" gram sebulan" sub="cukup untuk dana kahwin 3–5 tahun" subAt={r(M.dana2)} icon={<IconCoin size={70} />} />
  )},
  {from: M.jangan0 + 0.05, to: E('jangan') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Jangan tunggu nak kahwin baru simpan" rows={[
      {text: 'Simpan emas: dah tak sesuai', at: r(M.sesuai), bad: true},
      {text: 'Simpan duit: perlu amount besar', at: r(M.amount), bad: true},
    ]} />
  )},
  {from: M.awal0 + 0.05, to: E('awal') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCalendar size={80} />} label="Plan awal-awal" title="MULAKAN SIMPANAN AWAL" size={54} sub="guna bila-bila masa bila tiba waktunya" subAt={r(M.bilabila)} />
  )},
  {from: M.cta0 + 0.05, to: M.tengok - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Dah plan atau belum plan kahwin" title="MULA HARI INI" size={62} shine />
  )},
  {from: M.tengok - 0.1, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: WA.from, f: 'pop_msg', v: 0.3},
  {t: M.soalan, f: 'ding_correct', v: 0.22},
  {t: M.jawapan, f: 'pop_msg', v: 0.26},
  {t: M.duitAt - 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.asb0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.asb, f: 'ding_correct', v: 0.26},
  {t: M.fokus0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.kalau - 0.1, f: 'whoosh_small', v: 0.3},
  {t: S('bulan') + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.dia - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.calon0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.rek0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.least2 - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.jangan0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.sesuai, f: 'pop_msg', v: 0.26},
  {t: M.amount, f: 'pop_msg', v: 0.26},
  {t: M.awal0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.cta0 + 0.05, f: 'sparkle', v: 0.2},
  {t: M.tengok - 0.1, f: 'bell_notif', v: 0.26},
];

const CUTS: [number, number][] = [[WA.from, WA.to]];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <ShotCut src="v41/broll/wa_kahwin.jpg" aspect={1080 / 1071} from={WA.from} to={WA.to} label="Soalan penyimpan emas"
      hl={[0.03, 0.01, 0.80, 0.31]} hlAt={M.soalan} hl2={[0.14, 0.46, 0.97, 0.74]} hl2At={M.jawapan} />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, CUTS)} />
  </>
);

export const v41: VideoDef = {
  id: 'v41', tl, Overlays, sfx: SFX,
  punches: [M.duit, M.asb, M.rm1600, M.calon, M.gram1, M.bermula],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 20, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const KahwinSimpanDuit: React.FC<EditProps> = (p) => <Edit def={v41} {...p} />;
