/* v37 — Simpanan RM500 sebulan = 2 keping 1 dinar setahun */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, GramTimeline, IconHouse, IconPlane, IconRings, IconSun, JourneyCard, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconBank, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook2: S('hook2'),
  dua: at('hook2', '2'),
  setiap: at('hook2', 'setiap'),
  dinar: S('dinar'),
  e999: at('dinar', '999'),
  berat: at('dinar', '4.25'),
  enam: at('enam', 'anda'),
  gap: at('enam', 'gap'),
  lima: at('enam', '5'),
  bulan6: at('enam', '6'),
  setahunS: S('setahun'),
  setahun: at('setahun', 'setahun'),
  sepuluh: at('sepuluh', '10'),
  matlamat: S('matlamat'),
  unlock: at('matlamat', 'unlock'),
  rumah: at('matlamat', 'rumah'),
  kahwin: at('matlamat', 'kahwin'),
  umrah: at('matlamat', 'umrah'),
  haji: at('matlamat', 'haji'),
  cara: S('cara'),
  menabung: at('cara', 'menabung'),
  auto: at('cara', 'auto'),
  dua0: at('cara', '20'),
  cta: S('cta'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Simpanan emas" line1="RM500 SEBULAN" line2="= 2 DINAR SETAHUN" l2At={14} />
  )},
  {from: M.hook2 + 0.05, to: E('hook2') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Simpan RM500 sebulan" title="2 KEPING 1 DINAR" size={58} sub="setiap tahun" subAt={r(M.setiap)} />
  )},
  {from: M.dinar + 0.05, to: M.enam - 0.1, render: (d, r) => (
    <BigStat dur={d} label="Berat 1 dinar emas" value={4.25} decimals={2} suffix=" gram" sub="emas 999" subAt={r(M.e999)} icon={<IconCoin size={70} />} />
  )},
  {from: M.enam - 0.1, to: E('enam') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Tukar platform: bank → akaun GAP" title="SEKITAR 5 GRAM EMAS" size={56} sub="dalam tempoh 6 bulan sahaja" subAt={r(M.bulan6)} />
  )},
  {from: M.setahunS + 0.05, to: E('sepuluh') + 0.15, render: (d, r) => (
    <GramTimeline dur={d} label="Simpan RM500 sebulan" unit=" dinar" cols={[
      {top: '6 bulan', grams: 1, at: 6},
      {top: 'Setahun', grams: 2, at: r(M.setahun) - 4, tag: 'RM500 sebulan', tagAt: r(M.setahun) + 8},
      {top: '10 tahun', grams: 20, at: r(M.sepuluh), tag: 'bayangkan!', tagAt: r(M.sepuluh) + 14},
    ]} />
  )},
  {from: M.matlamat + 0.05, to: E('matlamat') + 0.15, render: (d, r) => (
    <JourneyCard dur={d} label="1 dinar pertama → unlock matlamat simpanan" nodes={[
      {text: 'Rumah pertama', icon: <IconHouse size={46} />, at: r(M.rumah)},
      {text: 'Kahwin', icon: <IconRings size={46} />, at: r(M.kahwin)},
      {text: 'Umrah', icon: <IconPlane size={46} />, at: r(M.umrah)},
      {text: 'Haji', icon: <IconSun size={46} />, at: r(M.haji)},
    ]} />
  )},
  {from: M.cara + 0.05, to: E('cara') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Kaedah paling mudah" rows={[
      {text: 'Akaun GAP serendah RM500', at: r(M.menabung)},
      {text: 'Set up auto debit', at: r(M.auto)},
      {text: '20 dinar dalam 10 tahun', at: r(M.dua0) - 30},
    ]} />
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
  {t: M.hook2 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.setiap, f: 'pop_msg', v: 0.28},
  {t: M.dinar + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.e999, f: 'ding_correct', v: 0.26},
  {t: M.enam - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.bulan6, f: 'pop_msg', v: 0.28},
  {t: M.setahunS + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.setahun, f: 'pop_msg', v: 0.3},
  {t: M.sepuluh, f: 'sparkle', v: 0.22},
  {t: M.matlamat + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.rumah, f: 'pop_msg', v: 0.28},
  {t: M.kahwin, f: 'pop_msg', v: 0.28},
  {t: M.umrah, f: 'pop_msg', v: 0.28},
  {t: M.haji, f: 'pop_msg', v: 0.28},
  {t: M.cara + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.menabung, f: 'ding_correct', v: 0.24},
  {t: M.auto, f: 'ding_correct', v: 0.24},
  {t: M.dua0 - 1, f: 'ding_correct', v: 0.24},
  {t: M.cta + 0.05, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} style="kuning" />
  </>
);

export const v37: VideoDef = {
  id: 'v37', tl, Overlays, sfx: SFX,
  punches: [M.dua, M.berat, M.lima, M.setahun, M.sepuluh, M.unlock, M.auto],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 150, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const Simpanan500: React.FC<EditProps> = (p) => <Edit def={v37} {...p} />;
