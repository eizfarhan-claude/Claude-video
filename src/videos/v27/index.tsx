/* v27 — Hujung tahun: penyimpan emas semak zakat (nisab 85g + haul) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {GItem, GoldProgress, IconCalendar, IconShield, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconClock, IconCoin, IconTarget} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  hook: 0.05,
  apaLagi: at('hook', 'apa', 1),
  zakat: at('hook', 'zakat'),
  syarat1: S('syarat1'),
  berapa: at('syarat1', 'berapa'),
  tambah: at('syarat1', 'tambah'),
  g85: at('syarat1', '85'),
  alhamdulillah: at('syarat1', 'alhamdulillah'),
  syarat2: S('syarat2') - 0.4,
  haul: at('syarat2', 'haul'),
  sekitar: at('syarat2', 'sekitar'),
  tahniah: S('tahniah'),
  pct: at('tahniah', '2.5'),
  rujuk: S('rujuk'),
  negeri: at('rujuk', 'negeri'),
  keberkatan: at('berkat', 'keberkatan'),
  membantu: at('berkat', 'membantu'),
  kaya: S('kaya'),
  kayaW: at('kaya', 'kaya'),
  sebahagian: at('kaya', 'sebahagian'),
};

const ITEMS: GItem[] = [
  {from: M.hook, to: M.apaLagi - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconCalendar size={84} />} label="Hujung tahun ni" title="PENYIMPAN EMAS BUAT APA?" size={52} />
  )},
  {from: M.apaLagi - 0.1, to: E('hook') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconShield size={84} />} label="Apa lagi?" title="SEMAK ZAKAT EMAS" size={64} sub="kadar zakat masing-masing" subAt={r(M.zakat)} shine />
  )},
  {from: M.syarat1 + 0.05, to: M.tambah - 0.1, render: (d, r) => (
    <StepCard dur={d} n={1} total={2} title="SEMAK GRAM ANDA" sub="dalam akaun GAP + fizikal" subAt={r(M.berapa)} icon={<IconCoin size={76} />} />
  )},
  {from: M.tambah - 0.1, to: M.syarat2 - 0.1, render: (d, r) => (
    <GoldProgress dur={d} label="GAP + emas fizikal (nisab)" target={85} fill0={6} fill1={r(M.g85) + 6} doneAt={r(M.alhamdulillah)} done="Cukup syarat pertama" />
  )},
  {from: M.syarat2 - 0.1, to: E('syarat2') + 0.15, render: (d, r) => (
    <StepCard dur={d} n={2} total={2} title="CUKUP HAUL" sub="± 1 tahun · 12 bulan Islam" subAt={r(M.sekitar)} icon={<IconClock size={76} />} />
  )},
  {from: M.tahniah + 0.05, to: E('tahniah') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconTarget size={82} />} label="Cukup 2 syarat? Tahniah" title="KELUARKAN ZAKAT 2.5%" size={52} sub="daripada kadar simpanan" subAt={r(M.pct) + 10} shine />
  )},
  {from: M.rujuk + 0.05, to: E('berkat') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconShield size={84} />} label="Rujuk & bayar di negeri masing-masing" title="TAMBAH KEBERKATAN" size={58} sub="bantu lebih ramai masyarakat" subAt={r(M.membantu)} />
  )},
  {from: M.kaya + 0.05, to: 9999, render: (d, r) => (
    <TitleCard dur={d} icon={<IconCoin size={88} />} label="Simpan emas biar sampai kaya" title="JADI PEMBAYAR ZAKAT" size={58} shine />
  )},
];

const SFX: Sfx[] = [
  {t: M.hook, f: 'whoosh_cine', v: 0.45},
  {t: M.hook + 0.05, f: 'impact_deep', v: 0.26},
  {t: M.apaLagi - 0.1, f: 'whoosh_pop', v: 0.38},
  {t: M.zakat, f: 'sparkle', v: 0.26},
  {t: M.syarat1 + 0.05, f: 'whoosh_pop', v: 0.4},
  {t: M.berapa, f: 'pop_msg', v: 0.32},
  {t: M.tambah - 0.1, f: 'whoosh_small', v: 0.28},
  {t: M.g85 + 0.2, f: 'coins', v: 0.32},
  {t: M.alhamdulillah, f: 'ding_correct', v: 0.3},
  {t: M.syarat2 - 0.1, f: 'whoosh_pop', v: 0.4},
  {t: M.sekitar, f: 'pop_msg', v: 0.32},
  {t: M.tahniah + 0.05, f: 'whoosh_cine', v: 0.3},
  {t: M.pct, f: 'pop_hard', v: 0.34},
  {t: M.rujuk + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.membantu, f: 'sparkle', v: 0.26},
  {t: M.kaya + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.kayaW, f: 'gold_prize', v: 0.3},
  {t: M.sebahagian, f: 'bell_notif', v: 0.26},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v27: VideoDef = {
  id: 'v27', tl, Overlays, sfx: SFX,
  punches: [M.zakat, M.g85, M.haul, M.pct, M.keberkatan, M.kayaW],
  zoom: {hook: [1.12, 1.0], syarat1: [1.0, 1.06], syarat2: [1.07], tahniah: [1.0], rujuk: [1.06], berkat: [1.0, 1.06], kaya: [1.08, 1.0], outro: [1.06]},
  music: {file: 'bgm.mp3', startAt: 200},
};
export const ZakatEmas: React.FC<EditProps> = (p) => <Edit def={v27} {...p} />;
