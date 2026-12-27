/* v40 — Dana umrah lagi 2 tahun: kumpul 5 keping 1 dinar emas */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, CtaCard, GItem, IconPlane, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  iaitu: at('item', 'iaitu'),
  dikumpul: at('item', 'dikumpul'),
  lima: at('item', '5'),
  dinar: S('dinar'),
  syiling: at('dinar', 'syiling'),
  rm: at('dinar', 'rm2,300'),
  target: S('target'),
  kos: at('target', 'kos'),
  cara: S('cara'),
  bajet: at('cara', 'bajet'),
  ulang: at('cara', 'ulang'),
  kedua: S('kedua'),
  gap: at('kedua', 'gap'),
  konsisten: at('kedua', 'konsisten'),
  g24: at('kedua', '24'),
  d5: at('kedua', '5'),
  boleh: at('kedua', 'boleh'),
  cover: at('kedua', 'convert'),
  cta: at('cta', 'jadi'),
  pin: at('cta', 'tengok'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dana umrah" line1="UMRAH LAGI 2 TAHUN?" line2="KUMPUL 5 KEPING 1 DINAR" l2At={14} />
  )},
  {from: M.iaitu - 0.1, to: M.dikumpul - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Item tabungan terbaik" title="1 DINAR EMAS" size={64} shine />
  )},
  {from: M.dikumpul - 0.1, to: E('item') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconPlane size={80} />} label="Khas untuk dana umrah seorang" title="KUMPUL 5 KEPING" size={60} />
  )},
  {from: M.dinar + 0.05, to: E('dinar') + 0.1, render: (d, r) => (
    <BigStat dur={d} label="1 dinar = syiling emas" value={4.25} decimals={2} suffix=" gram" sub="sekitar RM2,300 hari ini" subAt={r(M.rm)} icon={<IconCoin size={70} />} />
  )},
  {from: M.target + 0.05, to: E('target') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconPlane size={80} />} label="5 keping 1 dinar" title="LEBIH DARI CUKUP" size={60} sub="kos dana umrah masing-masing" subAt={r(M.kos)} />
  )},
  {from: M.cara + 0.05, to: M.kedua - 0.3, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="Ada bajet RM2,300? Miliki 1 dinar" sub="ulang 5 kali → 5 dinar" subAt={r(M.ulang)} />
  )},
  {from: M.kedua - 0.3, to: M.konsisten - 0.1, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="Menabung 1 gram sebulan" sub="dalam akaun emas GAP" subAt={r(M.gap)} />
  )},
  {from: M.konsisten - 0.1, to: M.boleh - 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Konsisten 1 tahun', main: '12 GRAM', at: 4},
      {top: 'Konsisten 2 tahun', main: '24 GRAM', sub: 'lebih dari 5 dinar', at: r(M.g24), good: true},
    ]} />
  )},
  {from: M.boleh - 0.1, to: E('kedua') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Boleh jual terus dari akaun GAP" title="CAPAI MATLAMAT UMRAH" size={56} />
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
  {t: M.iaitu - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.dikumpul - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.dinar + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.rm, f: 'ding_correct', v: 0.26},
  {t: M.target + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.cara + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.ulang, f: 'pop_msg', v: 0.28},
  {t: M.kedua - 0.3, f: 'whoosh_small', v: 0.3},
  {t: M.konsisten - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.g24, f: 'pop_msg', v: 0.28},
  {t: M.d5, f: 'sparkle', v: 0.2},
  {t: M.boleh - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.cta, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v40: VideoDef = {
  id: 'v40', tl, Overlays, sfx: SFX,
  punches: [M.lima, M.syiling, M.kos, M.ulang, M.g24, M.cover],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 90, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  audioTail: false,
  outline: true,
  introZoom: 0.1,
  introShift: 48,
  softZoom: true,
};
export const DanaUmrahDinar: React.FC<EditProps> = (p) => <Edit def={v40} {...p} />;
