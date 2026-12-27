/* v63 — BOP: makin senior makin sibuk? kebebasan masa untuk keluarga */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {Choices, IconHouse, IconRepeat, IconWarn, TitleCard} from '../../engine/kit';
import {IconClock} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v63', edl, captions, musicAt: 160,
  tag: 'Tengok senior di tempat kerja', line1: 'MAKIN SENIOR,', line2: 'MAKIN SIBUK?', cta: 'Nak bina kebebasan masa?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const maj = at('rutin', 'majoriti'), future = at('senior', 'future'), tengok = at('senior', 'tengok'), hari = at('bos', 'hari'), dua = at('bos', '12'), sebab = at('bos', 'sebab'), bina = at('masa', 'bina');
    return {
      cards: [
        {from: S('rutin') + 0.1, to: maj - 0.05, render: (d) => <TitleCard dur={d} icon={<IconRepeat size={84} />} label="Rutin setiap hari" title="8–5, 8–5, 8–5" gold={false} size={66} />, sfx: 'whoosh_pop', v: 0.34},
        {from: maj + 0.05, to: E('rutin') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconWarn size={84} />} label="Majoriti nak" title="KELUAR DARI SITUASI NI" size={52} />},
        {from: future - 0.1, to: tengok - 0.05, render: (d) => <TitleCard dur={d} icon={<IconClock size={84} />} label="Nak tahu masa depan kita" title="LAGI 5 TAHUN?" size={66} />},
        {from: tengok, to: E('senior') + 0.05, render: (d) => <TitleCard dur={d} label="Pesan Tuan Zul" title="TENGOK SENIOR ANDA" size={60} shine />, sfx: 'pop_hard'},
        {from: at('bos', 'balik') - 0.1, to: hari - 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Dulu balik', main: '10 MALAM', at: 2, bad: true}, {top: 'Lepas tu', main: '12 MALAM', at: r(at('bos', 'tengah-tengah')) - 2, bad: true}]} />, sfx: 'pop_hard'},
        {from: dua - 0.05, to: sebab - 0.05, render: (d) => <TitleCard dur={d} icon={<IconClock size={84} />} label="Sekarang?" title="12 MALAM" gold={false} size={76} />, sfx: 'pop_hard'},
        {from: sebab + 0.8, to: E('bos') - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconWarn size={84} />} label="Terlalu banyak kerja" title="TAK ADA PILIHAN" gold={false} size={62} />},
        {from: bina - 0.1, to: E('masa') + 0.1, render: (d, r) => <TitleCard dur={d} icon={<IconHouse size={84} />} label="Cari jalan untuk bina" title="KEBEBASAN MASA" size={66} shine sub="untuk bersama keluarga" subAt={r(at('masa', 'bersama'))} />, sfx: 'coin_win', v: 0.2},
      ],
      punches: [at('hook', 'goyang'), at('senior', 'tengok'), at('bos', '12'), at('masa', 'kebebasan')],
    };
  },
});
export const v63 = def;
export const MakinSeniorSibuk = Comp;
