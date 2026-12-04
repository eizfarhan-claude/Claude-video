/* v30 — 5 tahun kumpul duit kahwin, tak cukup: kenapa? */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {BigStat, IntroFlash, PillRow, TitleIntro, VsCard} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {ChecklistCard, CtaCard, GItem, IconChartDown, IconLeak, IconRings, IconShield, IconWarn, Schedule, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconBank, IconCoin} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  silap: S('silap'),
  contoh: at('silap', 'contoh'),
  bocor: S('bocor'),
  terbocor: at('bocor', 'terbocor'),
  terguna0: at('bocor', 'terguna'),
  tiga: S('tiga'),
  terguna: at('tiga', 'terguna'),
  kawan: at('tiga', 'kawan'),
  ketiga: at('tiga', 'ketiga'),
  susut: S('susut'),
  kos: at('susut', 'kos'),
  tetapi: at('susut', 'tetapi'),
  saran: S('saran'),
  yangMana: at('saran', 'yang', 1),
  kalis0: at('saran', 'kalis', 0),
  kalis1: at('saran', 'kalis', 1),
  kalis2: at('saran', 'kalis', 2),
  manfaatkan: at('saran', 'manfaatkan'),
  matlamat: at('saran', 'matlamat'),
  cta: S('cta'),
  tukarkan: at('cta', 'tukarkan'),
  beg: S('beg'),
  tengok: at('beg', 'tengok'),
  isi: at('beg', 'isi'),
};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Dana kahwin" line1="5 TAHUN KUMPUL" line2="TAK CUKUP?" l2At={14} />
  )},
  {from: M.silap + 0.05, to: E('silap') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconWarn size={80} />} label="Kesilapan besar: simpan di tempat" title="SENANG AKSES" size={64} sub="contoh: akaun bank" subAt={r(M.contoh)} />
  )},
  {from: M.bocor + 0.05, to: E('bocor') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconLeak size={80} />} label="Senang keluarkan duit" title="DUIT BOCOR" gold={false} size={66} sub="terguna sebelum masanya" subAt={r(M.terguna0)} />
  )},
  {from: M.tiga + 0.05, to: E('tiga') + 0.15, render: (d, r) => (
    <ChecklistCard dur={d} label="Antara kebocoran" rows={[
      {text: 'Beli barang tak sepatutnya', at: r(M.terguna), bad: true},
      {text: 'Kawan pinjam', at: r(M.kawan), bad: true},
      {text: 'Pelaburan tak sepatutnya', at: r(M.ketiga), bad: true},
    ]} />
  )},
  {from: M.susut + 0.05, to: M.kos - 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Paling penting: duit" title="MENYUSUT NILAI" gold={false} size={62} />
  )},
  {from: M.kos - 0.15, to: E('susut') + 0.15, render: (d, r) => (
    <VsCard dur={d} a={{top: 'Kos kahwin', main: 'NAIK SETIAP TAHUN', at: 4}} b={{top: 'Simpanan duit', main: 'BERTINDAK SEBALIKNYA', at: r(M.tetapi)}} />
  )},
  {from: M.saran + 0.05, to: M.yangMana - 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconCoin size={84} />} label="Simpanan jangka panjang" title="ALIH KE EMAS" size={66} shine />
  )},
  {from: M.yangMana - 0.15, to: M.manfaatkan - 0.15, render: (d, r) => (
    <PillRow dur={d} label="Emas lebih kalis" pills={[
      {text: 'TERGUNA', at: r(M.kalis0), good: true},
      {text: 'BOROS', at: r(M.kalis1), good: true},
      {text: 'INFLASI', at: r(M.kalis2), good: true},
    ]} />
  )},
  {from: M.manfaatkan - 0.15, to: E('saran') + 0.15, render: (d, r) => (
    <BigStat dur={d} label="Purata kenaikan emas setahun" value={10} suffix="%" sub="capai matlamat lebih cepat" subAt={r(M.matlamat)} icon={<IconArrowUp size={70} />} />
  )},
  {from: M.cta + 0.05, to: E('cta') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconRings size={80} />} label="Nak kahwin 2–3 tahun lagi?" title="JANGAN SIMPAN DUIT" size={56} sub="tukar ke emas · Akaun Emas GAP" subAt={r(M.tukarkan)} />
  )},
  {from: M.beg + 0.05, to: 9999, render: (d, r) => (
    <CtaCard dur={d} head="Mula tabungan kahwin?" pin={r(M.tengok)} guide={r(M.isi)} guideText="Isi BEG BIRU" />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  {t: M.silap + 0.05, f: 'pop_hard', v: 0.34},
  {t: M.contoh, f: 'pop_msg', v: 0.32},
  {t: M.bocor + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.terbocor, f: 'glitch_text', v: 0.22},
  {t: M.tiga + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.terguna, f: 'pop_msg', v: 0.3},
  {t: M.kawan, f: 'pop_msg', v: 0.3},
  {t: M.ketiga, f: 'pop_msg', v: 0.3},
  {t: M.susut + 0.05, f: 'whoosh_small', v: 0.28},
  {t: M.kos - 0.15, f: 'whoosh_small', v: 0.28},
  {t: M.tetapi, f: 'pop_hard', v: 0.32},
  {t: M.saran + 0.05, f: 'whoosh_pop', v: 0.38},
  {t: M.kalis0, f: 'pop_msg', v: 0.3},
  {t: M.kalis1, f: 'pop_msg', v: 0.3},
  {t: M.kalis2, f: 'pop_msg', v: 0.3},
  {t: M.manfaatkan - 0.15, f: 'gold_price', v: 0.26},
  {t: M.cta + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.tukarkan, f: 'sparkle', v: 0.26},
  {t: M.beg + 0.05, f: 'pop_hard', v: 0.32},
  {t: M.tengok, f: 'pop_msg', v: 0.32},
];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX)} />
  </>
);

export const v30: VideoDef = {
  id: 'v30', tl, Overlays, sfx: SFX,
  punches: [M.contoh, M.terbocor, M.tetapi, M.kalis2, M.tukarkan],
  zoom: {hook: [1.0], silap: [1.06], bocor: [1.0], tiga: [1.06], susut: [1.0, 1.07], saran: [1.0, 1.06, 1.0], cta: [1.06, 1.0, 1.06], beg: [1.0, 1.06]},
  music: {file: 'bgm.mp3', startAt: 40, gain: 0.5},
  focus: {to: E('hook') + 0.15},
};
export const DuitKahwin: React.FC<EditProps> = (p) => <Edit def={v30} {...p} />;
