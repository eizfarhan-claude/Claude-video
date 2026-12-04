/* v32 — Azam 2027: 2 ciri emas supaya tak terjebak skim pelik */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, PillRow, TitleIntro, VsCard} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, GItem, IconCalendar, IconChat, IconX, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCheck, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  azam: S('azam'),
  dua0: at('azam', 'dua'),
  satu: S('satu'),
  fizikal0: at('satu', 'fizikal', 0),
  bukan0: at('satu', 'bukan', 0),
  bukan1: at('satu', 'bukan', 1),
  kertas: at('satu', 'kertas'),
  pastikan0: at('satu', 'pastikan', 0),
  akaun: at('satu', 'akaun'),
  dua: S('dua'),
  melainkan: at('dua', 'melainkan'),
  yangMana: at('dua', 'yang', 1),
  tetapi: at('dua', 'tetapi'),
  prinsip: S('prinsip'),
  rugi: at('prinsip', 'rugi'),
  senyum: S('senyum'),
  endingnya: at('senyum', 'endingnya'),
  pilih: S('pilih'),
  pilih1: at('pilih', 'pilih', 1),
  matlamat: at('pilih', 'matlamat'),
  outro: S('outro'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Azam 2027" line1="ELAK SKIM" line2="PELABURAN PELIK" l2At={14} />
  )},
  {from: M.azam + 0.05, to: E('azam') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconCalendar size={80} />} label="Nak mula simpan emas 2027?" title="KENAL 2 CIRI INI" size={62} />
  )},
  {from: M.satu + 0.05, to: M.bukan0 - 0.15, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="BELI EMAS, DAPAT EMAS" sub="dapat emas fizikal" subAt={r(M.fizikal0)} icon={<IconCoin size={70} />} />
  )},
  {from: M.bukan0 - 0.15, to: M.pastikan0 - 0.15, render: (d, r) => (
    <PillRow dur={d} label="Bukan dapat" pills={[
      {text: 'MEMO', at: r(M.bukan0) + 4, bad: true},
      {text: 'SURAT', at: r(M.bukan1) + 4, bad: true},
      {text: 'EMAS ATAS KERTAS', at: r(M.kertas) - 6, bad: true},
    ]} />
  )},
  {from: M.pastikan0 - 0.15, to: E('satu') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCheck size={78} />} label="Pastikan emas fizikal" title="BOLEH PEGANG SENDIRI" size={54} sub="dalam akaun: boleh keluarkan fizikal" subAt={r(M.akaun)} />
  )},
  {from: M.dua + 0.05, to: M.yangMana - 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="TIADA JANJI DIVIDEN" sub="hanya kenaikan harga emas" subAt={r(M.melainkan)} icon={<IconX size={64} />} />
  )},
  {from: M.yangMana - 0.15, to: E('dua') + 0.15, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Jangka pendek', main: 'NAIK & TURUN', at: 4},
      {top: 'Jangka panjang', main: 'PURATA 10% SETAHUN', sub: 'rekod 20 tahun', at: r(M.tetapi), good: true},
    ]} />
  )},
  {from: M.prinsip + 0.05, to: E('prinsip') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconX size={80} />} label="Pegang 2 prinsip ini" title="NAK UNTUNG CEPAT?" gold={false} size={58} sub="nanti rugi cepat" subAt={r(M.rugi)} />
  )},
  {from: M.senyum + 0.05, to: E('senyum') + 0.15, render: (d, r) => (
    <VsCard dur={d} a={{top: 'Mula-mula', main: 'UNTUNG & SENYUM', at: 4}} b={{top: 'Endingnya', main: 'RUGI & MENANGIS', at: r(M.endingnya)}} winner="b" winAt={r(M.endingnya) + 10} />
  )},
  {from: M.pilih + 0.05, to: E('pilih') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Capai matlamat jangka panjang" rows={[
      {text: 'Pilih emas yang betul', at: 6},
      {text: 'Pilih syarikat yang betul', at: r(M.pilih1)},
    ]} />
  )},
  {from: M.outro, to: 9999, render: (d) => (
    <TitleCard dur={d} icon={<IconChat size={80} />} label="Komen di bawah" title="DAPAT SESUATU?" gold={false} size={62} />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.azam + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.dua0, f: 'pop_msg', v: 0.3},
  {t: M.satu + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.fizikal0, f: 'coin_notif', v: 0.28},
  {t: M.bukan0, f: 'pop_hard', v: 0.3},
  {t: M.bukan1, f: 'pop_hard', v: 0.3},
  {t: M.kertas - 0.2, f: 'pop_hard', v: 0.3},
  {t: M.pastikan0 - 0.15, f: 'ding_correct', v: 0.26},
  {t: M.dua + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.melainkan, f: 'pop_msg', v: 0.3},
  {t: M.yangMana - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.tetapi, f: 'gold_price', v: 0.26},
  {t: M.prinsip + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.senyum + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.endingnya, f: 'glitch_text', v: 0.22},
  {t: M.pilih + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.pilih1, f: 'pop_msg', v: 0.3},
  {t: M.outro, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v32: VideoDef = {
  id: 'v32', tl, Overlays, sfx: SFX,
  punches: [M.dua0, M.fizikal0, M.kertas, M.tetapi, M.rugi, M.endingnya],
  zoom: {hook: [1.0], azam: [1.06], satu: [1.0, 1.06], dua: [1.07, 1.0], prinsip: [1.06], senyum: [1.0], pilih: [1.07], outro: [1.0]},
  music: {file: 'bgm.mp3', startAt: 100, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const Azam2027: React.FC<EditProps> = (p) => <Edit def={v32} {...p} />;
