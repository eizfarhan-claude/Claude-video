/* v45 — Suka petak atau bulat? Gold bar vs dinar emas: beza hanya pada bentuk; yang penting berapa gram dalam GAP */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BrollCut, IntroFlash, TitleIntro, VsCard} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, Choices, GItem, IconRings, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconCoin, IconTarget, IconBank} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  intro0: S('intro'),
  goldbar: at('intro', 'gold bar'),
  dinar: at('intro', 'dinar'),
  beza0: S('beza'),
  yang: at('beza', 'yang'),
  harga: at('beza', 'harga'),
  spread: at('beza', 'spread'),
  untung: at('beza', 'keuntungan'),
  soalan0: S('soalan'),
  bulat: at('soalan', 'bulat'),
  kalau: at('soalan', 'kalau'),
  terus: at('soalan', 'terus'),
  petak: at('petak', 'petak'),
  boleh: at('petak', 'boleh'),
  gram0: S('gram'),
  maksud: at('gram', 'maksudnya'),
  utama: at('utama', 'keutamaan'),
  decision: at('utama', 'decision'),
  kahwin0: S('kahwin'),
  majoriti: at('kahwin', 'majoriti'),
  terus2: at('kahwin', 'terus'),
  cukup: at('kahwin', 'cukup'),
  takPetak: at('petak', 'tak'),
  cta0: S('cta'),
  isi: at('cta', 'isi'),
  lepas: at('cta', 'lepas'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: M.goldbar - 0.3, render: (d) => (
    <TitleIntro dur={d} tag="Gold bar vs dinar" line1="SUKA PETAK ATAU BULAT?" line2="GOLD BAR VS DINAR EMAS" l2At={14} />
  )},
  {from: M.goldbar - 0.3, to: M.beza0 - 0.05, render: (d, r) => (
    <VsCard dur={d} a={{top: 'Petak', main: 'GOLD BAR', at: r(M.goldbar)}} b={{top: 'Bulat', main: 'DINAR', at: r(M.dinar)}} />
  )},
  {from: M.beza0 + 0.05, to: M.yang - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={80} />} label="Gold bar vs dinar emas" title="BEZA HANYA PADA BENTUK" size={52} />
  )},
  {from: M.yang - 0.1, to: E('beza') + 0.1, render: (d, r) => (
    <ChecklistCard dur={d} label="Yang lain semua sama" rows={[
      {text: 'Harga per gram', at: r(M.harga)},
      {text: 'Spread', at: r(M.spread)},
      {text: 'Keuntungan yang anda dapat', at: r(M.untung)},
    ]} />
  )},
  {from: M.soalan0 + 0.05, to: E('petak') + 0.1, render: (d, r) => (
    <Choices dur={d} items={[
      {top: 'Suka bulat?', main: 'DINAR', sub: 'terus keluarkan', at: r(M.kalau)},
      {top: 'Suka petak?', main: 'GOLD BAR', sub: 'terus keluarkan', at: r(M.petak)},
    ]} />
  )},
  {from: M.gram0 + 0.05, to: E('gram') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={80} />} label="Yang lebih penting" title="BERAPA GRAM DALAM GAP" size={52} sub="banyak gram = lebih banyak pilihan" subAt={r(M.maksud)} />
  )},
  {from: M.utama - 0.1, to: E('utama') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Keutamaan" title="MENABUNG DULU" size={66} sub="decide kemudian: gold bar / dinar" subAt={r(M.decision)} shine />
  )},
  {from: M.kahwin0 + 0.05, to: E('kahwin') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Emas kahwin" title="MAJORITI PILIH DINAR" size={54} />
  )},
  {from: M.cta0 + 0.05, to: 9999, render: (d, r) => (
    <TitleCard dur={d} icon={<IconBank size={80} />} label="Akaun GAP masih kosong?" title="ISI GRAM DULU" size={64} sub="lepas tu baru decide gold bar / dinar" subAt={r(M.lepas)} shine />
  )},
];

// owner's B-roll: dinar cards on 'terus keluarkan dinar emas', gold bar cards on 'boleh keluarkan gold bar ini',
// coins turned in fingers on 'terus keluarkan dinar seperti ini' (emas kahwin)
const BROLL: {src: string; from: number; to: number; srcStart: number}[] = [
  {src: 'broll_dec/dinar_cards.mp4', from: M.kalau - 0.05, to: E('soalan') + 0.05, srcStart: 0.5},
  {src: 'broll_dec/bar_cards.mp4', from: M.takPetak - 0.05, to: E('petak') + 0.05, srcStart: 0.5},
  {src: 'broll_dec/coins_turn.mp4', from: M.cukup - 0.05, to: E('kahwin') + 0.05, srcStart: 0.3},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.goldbar - 0.3, f: 'whoosh_small', v: 0.3},
  {t: M.dinar, f: 'pop_msg', v: 0.28},
  {t: M.beza0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.harga, f: 'ding_correct', v: 0.24},
  {t: M.spread, f: 'ding_correct', v: 0.24},
  {t: M.untung, f: 'ding_correct', v: 0.24},
  {t: M.soalan0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.terus - 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.boleh - 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.gram0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.utama - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.kahwin0 + 0.05, f: 'whoosh_pop', v: 0.34},
  {t: M.terus2 - 0.05, f: 'gold_prize', v: 0.26},
  {t: M.cta0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.isi, f: 'pop_msg', v: 0.3},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {BROLL.map((b, i) => <BrollCut key={i} {...b} />)}
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, BROLL.map((b) => [b.from - 0.1, b.from + 0.4] as [number, number]))} />
  </>
);

export const v45: VideoDef = {
  id: 'v45', tl, Overlays, sfx: SFX,
  punches: [M.bulat, M.petak, M.maksud, M.utama, M.majoriti],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 120, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
  outline: true,
  introZoom: 0.1,
};
export const PetakBulat: React.FC<EditProps> = (p) => <Edit def={v45} {...p} />;
