/* v38 — RM2,500 hari ini jadi sekeping 1 dinar emas */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, PillRow, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, GramTimeline, IconPlane, IconRings, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  dinar: S('dinar'),
  e999: at('dinar', '999'),
  berat: at('dinar', '4.25'),
  alat: at('dinar', 'dan', 1),
  jangka: at('dinar', 'jangka'),
  contoh: at('dinar', 'sebagai', 1),
  mas: at('dinar', 'mas'),
  umrahA: at('dinar', 'umrah'),
  hajiA: at('dinar', 'haji'),
  kumpul: S('kumpul'),
  setahun: at('kumpul', 'setahun'),
  lima: at('kumpul', 'lima', 1),
  rm10: at('kumpul', 'rm10,000'),
  cukup: at('kumpul', 'dah', 1),
  umrah: at('kumpul', 'umrah'),
  kahwin: S('kahwin'),
  berapa: at('kahwin', 'berapa'),
  hajiK: at('kahwin', 'kalau'),
  haji: at('kahwin', 'haji'),
  sepuluh: at('kahwin', '10'),
  majlis: S('majlis'),
  dua0: at('majlis', '20'),
  cara: S('cara'),
  pertama: at('cara', 'pertama'),
  full: at('cara', 'full'),
  kedua: at('cara', 'kedua'),
  rm100: at('cara', 'rm100'),
  cukupS: at('cara', 'cukup'),
  cta: at('cta', 'nak'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Simpanan emas" line1="RM2,500 HARI INI" line2="= SEKEPING 1 DINAR" l2At={14} />
  )},
  {from: M.dinar + 0.05, to: M.alat - 0.1, render: (d, r) => (
    <BigStat dur={d} label="Syiling emas 1 dinar" value={4.25} decimals={2} suffix=" gram" sub="ketulenan emas 999" subAt={r(M.e999)} icon={<IconCoin size={70} />} />
  )},
  {from: M.alat - 0.1, to: M.contoh - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Sekeping 1 dinar = alat" title="CAPAI MATLAMAT" size={60} sub="jangka masa panjang" subAt={r(M.jangka)} />
  )},
  {from: M.contoh - 0.1, to: E('dinar') + 0.15, render: (d, r) => (
    <PillRow dur={d} label="Sebagai contoh" pills={[
      {text: 'Mas kahwin', at: r(M.mas), good: true},
      {text: 'Dana umrah', at: r(M.umrahA), good: true},
      {text: 'Dana haji', at: r(M.hajiA), good: true},
    ]} />
  )},
  {from: M.kumpul + 0.05, to: M.cukup - 0.1, render: (d, r) => (
    <GramTimeline dur={d} label="Kumpul 1 dinar setahun" unit=" dinar" cols={[
      {top: 'Setahun', grams: 1, at: r(M.setahun) - 4},
      {top: '5 tahun', grams: 5, at: r(M.lima), tag: 'RM10,000 – RM11,000', tagAt: r(M.rm10)},
    ]} />
  )},
  {from: M.cukup - 0.1, to: M.kahwin - 0.05, render: (d) => (
    <TitleCard dur={d} icon={<IconPlane size={80} />} label="5 dinar dah cukup untuk" title="DANA UMRAH SEORANG" size={56} />
  )},
  {from: M.kahwin + 0.05, to: M.hajiK - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Mas kahwin" title="PLAN BERAPA DINAR" size={58} sub="bersama pasangan" subAt={r(M.berapa)} />
  )},
  {from: M.hajiK - 0.1, to: E('majlis') + 0.15, render: (d, r) => (
    <GramTimeline dur={d} label="Target ikut matlamat" unit=" dinar" cols={[
      {top: 'Umrah', grams: 5, at: 4},
      {top: 'Haji', grams: 10, at: r(M.sepuluh) - 4},
      {top: 'Majlis kahwin', grams: 20, at: r(M.dua0) - 4},
    ]} />
  )},
  {from: M.cara + 0.05, to: M.cukupS - 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Cara 1 · bajet RM2,500', main: 'FULL PAYMENT', at: r(M.pertama)},
      {top: 'Cara 2 · akaun GAP', main: 'SEDIKIT DEMI SEDIKIT', sub: 'serendah RM100', at: r(M.kedua)},
    ]} />
  )},
  {from: M.cukupS - 0.1, to: E('cara') - 0.3, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Cukup simpanan dalam akaun" title="4.25 GRAM = 1 DINAR" size={58} shine />
  )},
  {from: M.cta, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Nak saya bantu?" pin={r(M.pin)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.dinar + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.e999, f: 'ding_correct', v: 0.26},
  {t: M.alat - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.mas, f: 'pop_msg', v: 0.28},
  {t: M.umrahA, f: 'pop_msg', v: 0.28},
  {t: M.hajiA, f: 'pop_msg', v: 0.28},
  {t: M.kumpul + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.rm10, f: 'sparkle', v: 0.2},
  {t: M.cukup - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.kahwin + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.hajiK - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.sepuluh, f: 'pop_msg', v: 0.28},
  {t: M.dua0, f: 'pop_msg', v: 0.28},
  {t: M.cara + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.pertama, f: 'pop_msg', v: 0.28},
  {t: M.kedua, f: 'pop_msg', v: 0.28},
  {t: M.cukupS - 0.1, f: 'ding_correct', v: 0.26},
  {t: M.cta, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v38: VideoDef = {
  id: 'v38', tl, Overlays, sfx: SFX,
  punches: [M.berat, M.jangka, M.lima, M.sepuluh, M.dua0, M.full, M.rm100],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 30, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const DinarRM2500: React.FC<EditProps> = (p) => <Edit def={v38} {...p} />;
