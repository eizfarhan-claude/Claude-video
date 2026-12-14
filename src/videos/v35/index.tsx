/* v35 — Emas tiada dividen: kenapa ramai tetap simpan emas? */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, PillRow, TitleIntro, VsCard} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, IconCalendar, IconChat, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  soalan: S('soalan'),
  kenapa: at('soalan', 'kenapa'),
  tahu: S('tahu'),
  keuntungan: at('tahu', 'keuntungan'),
  jangka: at('tahu', 'jangka'),
  nilai: S('nilai'),
  nilaiW: at('nilai', 'nilai'),
  bisnes: S('bisnes'),
  keuntunganB: at('bisnes', 'keuntungan'),
  kaya: S('kaya'),
  kekayaan: at('kaya', 'kekayaan'),
  fungsi: S('fungsi'),
  simpanan: at('fungsi', 'simpanan'),
  selamat: S('selamat'),
  kalis: at('selamat', 'kalis'),
  selamatW: at('selamat', 'selamat'),
  ekonomi: at('selamat', 'ekonomi'),
  asb: S('asb'),
  emasA: at('asb', 'emas'),
  melengkapi: at('asb', 'melengkapi'),
  akhir: S('akhir'),
  tukarkan: at('akhir', 'tukarkan'),
  selamatA: at('akhir', 'selamat'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dividen vs Emas" line1="EMAS TIADA DIVIDEN" line2="KENAPA SIMPAN?" l2At={14} />
  )},
  {from: M.soalan + 0.05, to: E('soalan') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconChat size={80} />} label="Tapi ramai tetap pilih" title="KENAPA SIMPAN EMAS?" size={54} />
  )},
  {from: M.tahu + 0.05, to: E('tahu') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconArrowUp size={74} />} label="Emas memang tak ada dividen" title="UNTUNG = HARGA NAIK" size={56} sub="untuk jangka masa panjang" subAt={r(M.jangka)} />
  )},
  {from: M.nilai + 0.05, to: E('kaya') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Kenapa simpan emas?" rows={[
      {text: 'Kekalkan NILAI', at: r(M.nilaiW)},
      {text: 'Bisnesmen: kekal untung', at: r(M.keuntunganB)},
      {text: 'Orang kaya: kekal kaya', at: r(M.kekayaan)},
    ]} />
  )},
  {from: M.fungsi + 0.05, to: E('selamat') + 0.15, render: (d, r) => (
    <PillRow dur={d} label="Fungsi emas" pills={[
      {text: 'Kekal simpanan', at: r(M.simpanan), good: true},
      {text: 'Kalis inflasi', at: r(M.kalis), good: true},
      {text: 'Selamat bila ekonomi goyah', at: r(M.ekonomi), good: true},
    ]} />
  )},
  {from: M.asb + 0.05, to: E('asb') + 0.15, render: (d, r) => (
    <VsCard dur={d} a={{top: 'ASB', main: 'JANA DIVIDEN', at: 4}} b={{top: 'EMAS', main: 'KEKAL NILAI', at: r(M.emasA)}} />
  )},
  {from: M.akhir + 0.05, to: E('akhir') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCalendar size={80} />} label="Dapat dividen ASB bulan 12?" title="TUKAR KE SIMPANAN EMAS" size={50} sub="lebih selamat, jangka panjang" subAt={r(M.selamatA)} shine />
  )},
  {from: M.cta + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.soalan + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.tahu + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.jangka, f: 'pop_msg', v: 0.3},
  {t: M.nilai + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.nilaiW, f: 'ding_correct', v: 0.26},
  {t: M.keuntunganB, f: 'ding_correct', v: 0.26},
  {t: M.kekayaan, f: 'ding_correct', v: 0.26},
  {t: M.fungsi + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.simpanan, f: 'pop_msg', v: 0.3},
  {t: M.kalis, f: 'pop_msg', v: 0.3},
  {t: M.ekonomi, f: 'pop_msg', v: 0.3},
  {t: M.asb + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.emasA, f: 'pop_hard', v: 0.32},
  {t: M.akhir + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.selamatA, f: 'gold_prize', v: 0.28},
  {t: M.cta + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.pin, f: 'bell_notif', v: 0.28},
  {t: M.isi, f: 'pop_msg', v: 0.33},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v35: VideoDef = {
  id: 'v35', tl, Overlays, sfx: SFX,
  punches: [M.kenapa, M.keuntungan, M.kekayaan, M.kalis, M.melengkapi, M.tukarkan],
  zoom: {hook: [1.0], soalan: [1.07], tahu: [1.0, 1.06], nilai: [1.08], bisnes: [1.0], kaya: [1.06], fungsi: [1.0], selamat: [1.07], asb: [1.0, 1.06], akhir: [1.0, 1.07], cta: [1.0]},
  music: {file: 'bgm.mp3', startAt: 30, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const EmasTiadaDividen: React.FC<EditProps> = (p) => <Edit def={v35} {...p} />;
