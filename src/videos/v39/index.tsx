/* v39 — Dana kahwin RM40,000 = 20 keping 1 dinar emas (menabung bersama pasangan) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, TitleIntro} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {Choices, ChecklistCard, CtaCard, GItem, IconRings, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  target: S('target'),
  dua0: at('target', '20'),
  satu: at('target', 'satu', 1),
  e999: at('harga', '999'),
  rm2300: at('harga', 'rm2,300'),
  cara: S('cara'),
  gap: at('cara', 'gap'),
  pasangan: at('cara', 'pasangan'),
  step: S('step'),
  kedua: at('step', 'yang'),
  lelaki: at('step', 'lelaki'),
  setahun: S('setahun'),
  g12: at('setahun', '12'),
  d2: at('setahun', '2'),
  d4: at('setahun', '4'),
  lima: S('lima'),
  l10: at('lima', '10'),
  p10: at('lima', '10', 1),
  dana: at('lima', 'dana'),
  tanpa: at('lima', 'tanpa'),
  naik: S('naik'),
  pct: at('naik', '10'),
  lebih: at('naik', 'lebih'),
  pihak: at('naik', 'kedua-dua'),
  cta0: S('cta'),
  daftar: at('cta', 'daftar'),
  menabung: at('cta', 'menabung'),
  cta: at('cta', 'nak'),
  pin: at('cta', 'pin'),
  isi: at('cta', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dana kahwin" line1="BAJET KAHWIN RM40,000" line2="= 20 KEPING 1 DINAR" l2At={14} />
  )},
  {from: M.target + 0.2, to: M.satu - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Target kahwin 5 tahun lagi" title="20 KEPING 1 DINAR" size={58} sub="simpanan dinar emas" subAt={r(M.dua0)} />
  )},
  {from: M.satu - 0.1, to: E('harga') + 0.15, render: (d, r) => (
    <BigStat dur={d} label="1 dinar emas" value={4.25} decimals={2} suffix=" gram" sub="emas 999 · sekitar RM2,300 hari ini" subAt={r(M.e999)} icon={<IconCoin size={70} />} />
  )},
  {from: M.cara + 0.05, to: E('cara') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Kahwin tanpa hutang" title="MENABUNG BERSAMA PASANGAN" size={50} sub="dalam akaun emas GAP" subAt={r(M.gap)} />
  )},
  {from: M.step + 0.05, to: M.kedua - 0.1, render: (d) => (
    <StepCard dur={d} n={1} total={2} title="Ajak pasangan daftar akaun emas GAP" />
  )},
  {from: M.kedua - 0.1, to: E('step') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="Konsisten 2 gram sebulan" sub="lelaki 1 gram · perempuan 1 gram" subAt={r(M.lelaki)} />
  )},
  {from: M.setahun + 0.05, to: E('setahun') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Setahun · seorang', main: '2 DINAR', sub: 'sekitar 12 gram', at: r(M.d2)},
      {top: 'Setahun · berdua', main: '4 DINAR', at: r(M.d4), good: true},
    ]} />
  )},
  {from: M.lima + 0.05, to: M.dana - 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: '5 tahun · lelaki', main: '10 DINAR', at: r(M.l10)},
      {top: '5 tahun · perempuan', main: '10 DINAR', at: r(M.p10)},
    ]} />
  )},
  {from: M.dana - 0.1, to: E('lima') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="20 keping 1 dinar jadi" title="DANA MAJLIS KAHWIN" size={56} sub="tanpa sebarang hutang" subAt={r(M.tanpa)} />
  )},
  {from: M.naik + 0.05, to: M.lebih - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconArrowUp size={80} />} label="Ditambah kenaikan harga emas" title="SEKITAR 10% SETAHUN" size={58} />
  )},
  {from: M.lebih - 0.1, to: E('naik') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="InsyaAllah 5 tahun akan datang" title="LEBIH DARI CUKUP" size={60} sub="dana kahwin kedua-dua belah pihak" subAt={r(M.pihak)} shine />
  )},
  {from: M.cta0 + 0.05, to: M.cta - 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Mula step pertama" rows={[
      {text: 'Daftar akaun emas GAP', at: r(M.daftar)},
      {text: 'Menabung 1 gram sebulan', at: r(M.menabung)},
    ]} />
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
  {t: M.target + 0.2, f: 'whoosh_pop', v: 0.36},
  {t: M.dua0, f: 'ding_correct', v: 0.26},
  {t: M.satu - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.cara + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.step + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.kedua - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.setahun + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.d2, f: 'pop_msg', v: 0.28},
  {t: M.d4, f: 'pop_msg', v: 0.28},
  {t: M.lima + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.l10, f: 'pop_msg', v: 0.28},
  {t: M.p10, f: 'pop_msg', v: 0.28},
  {t: M.dana - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.naik + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.lebih - 0.1, f: 'sparkle', v: 0.2},
  {t: M.cta0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.daftar, f: 'ding_correct', v: 0.26},
  {t: M.menabung, f: 'ding_correct', v: 0.26},
  {t: M.cta, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v39: VideoDef = {
  id: 'v39', tl, Overlays, sfx: SFX,
  punches: [M.dua0, M.pasangan, M.d4, M.l10, M.tanpa, M.pct, M.lebih],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 60, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const DanaKahwinDinar: React.FC<EditProps> = (p) => <Edit def={v39} {...p} />;
