/* v59 — Seminar: emas mengekalkan nilai — kisah Urwah, 1 dinar = 1 ekor kambing sejak 1,400 tahun */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconRepeat, IconShield, IconStore, TitleCard} from '../../engine/kit';
import {BigStat, VsCard} from '../../engine/kit2';
import {IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v59', edl, captions, musicAt: 140,
  tag: 'Ramai salah faham', line1: 'EMAS BERTAMBAH', line2: 'NILAI? TAK!', cta: 'Nak mula simpan emas?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const tahun = at('sifat', 'tahun'), bagi = at('kisah', 'rasulullah'), dua = at('kisah', 'dua'), tapi = at('kisah', 'tapi', 1), jual = at('kisah', 'jual'), balik = at('kisah', 'so');
    const dua2 = at('hariini', 'dua'), kekal = at('nilai', 'mengekalkan');
    return {
      cards: [
        {from: S('sifat') + 0.1, to: at('sifat', 'mengekalkan', 1) - 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconShield size={80} />} label="Sifat emas" title="MENGEKALKAN NILAI" size={58} shine />, sfx: 'whoosh_pop', v: 0.34},
        {from: at('sifat', 'harga') - 0.1, to: E('sifat') + 0.1, render: (d, r) => <BigStat dur={d} label="Harga 1 dinar emas" value={1400} suffix=" tahun" sub="dahulu" subAt={r(tahun) + 10} countTo={40} icon={<IconCoin size={80} />} />},
        {from: S('kisah') + 0.3, to: bagi - 0.1, render: (d) => <TitleCard dur={d} icon={<IconStore size={80} />} label="Satu kisah sahabat" title="URWAH" size={70} />, sfx: 'pop_hard'},
        {from: bagi - 0.05, to: at('kisah', 'tapi') - 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Diberi', main: '1 DINAR', at: 4}, {top: 'Untuk beli', main: '1 EKOR KAMBING', at: r(at('kisah', 'beli'))}]} />, sfx: 'coins', v: 0.26},
        {from: dua - 0.4, to: tapi - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Pandai berniaga: 1 dinar dapat" title="2 EKOR KAMBING" size={64} shine />, sfx: 'coin_win', v: 0.22},
        {from: jual - 0.1, to: balik - 0.05, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={80} />} label="Dalam perjalanan balik" title="JUAL SEEKOR = 1 DINAR" size={54} />},
        {from: balik, to: E('kisah') - 0.3, render: (d, r) => <Choices dur={d} items={[{top: 'Bawa balik', main: '1 EKOR KAMBING', at: r(at('kisah', 'ini')), good: true}, {top: 'Dan', main: '1 DINAR', at: r(at('kisah', 'ini', 1)), good: true}]} />},
        {from: at('hariini', 'hari') - 0.05, to: dua2 - 0.1, render: (d, r) => <VsCard dur={d} a={{top: 'Hari ini', main: '1 DINAR', at: 3}} b={{top: 'Masih boleh beli', main: '1 KAMBING', at: r(at('hariini', 'kambing')) - 6}} winner="b" winAt={r(at('hariini', 'yes'))} />},
        {from: dua2 - 0.1, to: E('hariini') + 0.1, render: (d, r) => <VsCard dur={d} a={{top: 'Hari ini', main: '1 DINAR', at: 0}} b={{top: 'Masih boleh beli', main: '2 KAMBING', at: 4}} winner="b" winAt={r(at('hariini', 'yes', 1))} />, sfx: 'pop_hard', v: 0.3},
        {from: at('nilai', 'satu') - 0.1, to: E('nilai') + 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconShield size={84} />} label="1 dinar emas" title="KEKAL NILAINYA" size={64} sub="sampai bila-bila" subAt={r(at('nilai', 'sampai'))} shine />, sfx: 'gold_prize', v: 0.24},
      ],
      sfx: [{t: at('hariini', 'yes'), f: 'ding_correct', v: 0.2}, {t: at('hariini', 'yes', 1), f: 'ding_correct', v: 0.2}],
      punches: [at('sifat', 'mengekalkan'), dua, jual, at('hariini', 'yes'), kekal],
    };
  },
});
export const v59 = def;
export const SatuDinarKambing = Comp;
