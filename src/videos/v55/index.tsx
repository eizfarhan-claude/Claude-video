/* v55 — Seminar: harga emas jatuh 30% — dua golongan (panik vs happy) */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconChartDown, IconGift, IconStore, IconWarn, TitleCard} from '../../engine/kit';
import {BigStat, VsCard} from '../../engine/kit2';
import {IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v55', edl, captions, musicAt: 60,
  tag: 'Disember 2026', line1: 'HARGA EMAS JATUH', line2: 'RUGI ATAU PELUANG?', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const dua = at('jatuh', 'ada'), beli = at('happy', 'beli'), shop = at('diskaun', 'shopping'), tambah = at('peluang', 'tambah'), premium = at('peluang', 'premium');
    return {
      cards: [
        {from: S('jatuh') + 0.1, to: dua - 0.05, render: (d) => <BigStat dur={d} label="Dari harga tertinggi RM764" value={30} suffix="%" sub="lebih rendah hari ini" subAt={14} icon={<IconChartDown size={90} />} />, sfx: 'whoosh_pop', v: 0.34},
        {from: dua + 0.05, to: E('jatuh') + 0.1, render: (d) => <VsCard dur={d} a={{top: 'Golongan 1', main: 'PANIK', at: 14}} b={{top: 'Golongan 2', main: 'HAPPY', at: 24}} />},
        {from: S('panik') + 0.05, to: E('panik') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconWarn size={84} />} label="Golongan pertama · panik" title="JUAL SEMUA EMAS!" gold={false} size={58} />, sfx: 'pop_hard', v: 0.32},
        {from: S('happy') + 0.05, to: beli - 0.05, render: (d) => <TitleCard dur={d} icon={<IconGift size={84} />} label="Golongan kedua · happy" title="RUANG UNTUK BELI EMAS" size={52} shine />, sfx: 'sparkle', v: 0.24},
        {from: beli - 0.05, to: E('happy') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Item mahal" title="HARGA LEBIH RENDAH" size={56} />},
        {from: S('diskaun') + 0.1, to: shop - 0.05, render: (d) => <TitleCard dur={d} icon={<IconStore size={80} />} label="Ibarat" title="END YEAR SALE 30%" size={60} shine />, sfx: 'coin_win', v: 0.22},
        {from: shop - 0.05, to: E('ilmu') + 0.1, render: (d, r) => <Choices dur={d} items={[{top: 'Shopping murah', main: 'SEMUA REBUT', at: 3, good: true}, {top: 'Emas murah', main: '“RUGILAH…”', sub: 'sebab tak ada ilmu', at: r(at('ilmu', 'rugilah')) - 6, bad: true}]} />},
        {from: S('peluang') + 0.1, to: tambah - 0.2, render: (d) => <TitleCard dur={d} icon={<IconChartDown size={80} />} label="Bila harga emas jatuh" title="INI ADALAH PELUANG" size={56} />, sfx: 'whoosh_pop', v: 0.34},
        {from: tambah - 0.2, to: E('peluang') + 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconCoin size={86} />} label="Tambah simpanan" title="ITEM PREMIUM" size={64} sub="pada harga yang lebih rendah" subAt={r(premium) + 14} shine />, sfx: 'gold_prize', v: 0.24},
      ],
      punches: [at('jatuh', '30%'), at('panik', 'panik'), at('happy', 'happy'), at('ilmu', 'ilmu'), at('peluang', 'peluang')],
    };
  },
});
export const v55 = def;
export const EmasJatuh30 = Comp;
