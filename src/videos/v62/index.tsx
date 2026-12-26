/* v62 — BOP: harta atau hutang? kereta, Grab, telefon = harta paling mahal */
import React from 'react';
import edl from './edl.json';
import captions from './captions.json';
import {quickDef} from '../../engine/quick';
import {ChecklistCard, Choices, IconWallet, TitleCard} from '../../engine/kit';
import {IconArrowUp, IconCard, IconCoin} from '../../engine/ui';

const {def, Comp} = quickDef({
  id: 'v62', edl, captions, musicAt: 130,
  tag: 'Ramai salah jawab', line1: 'KERETA ANDA', line2: 'HARTA ATAU HUTANG?', cta: 'Nak jadikan telefon harta?',
  build: ({at, sectionStart: S, sectionEnd: E}) => {
    const grab = at('hutang', 'grab'), satu = at('harta', 'satunya'), mudah = at('harta', 'mudahnya'), run = at('telefon', 'run'), so = at('telefon', 'so');
    return {
      cards: [
        {from: S('hutang') + 0.1, to: E('hutang') + 0.05, render: (d, r) => <Choices dur={d} items={[{top: 'Kereta biasa', main: 'HUTANG', at: 2, bad: true}, {top: 'Kereta buat Grab', main: 'HARTA', at: r(grab), good: true}]} />, sfx: 'pop_hard'},
        {from: S('harta') + 0.15, to: satu - 0.3, render: (d) => <TitleCard dur={d} icon={<IconCoin size={84} />} label="Macam mana nak bina" title="INCOME DARI HARTA?" size={56} />},
        {from: at('harta', 'income', 1) - 0.1, to: mudah - 0.05, render: (d, r) => <ChecklistCard dur={d} label="HARTA YANG JADI INCOME" rows={[{text: 'Bisnes', at: r(at('harta', 'bisnes'))}, {text: 'Penulis buku', at: r(at('harta', 'penulis'))}, {text: 'Tanah yang beri hasil', at: r(at('harta', 'tanah'))}]} />},
        {from: mudah + 0.4, to: E('harta') + 0.05, render: (d) => <TitleCard dur={d} icon={<IconWallet size={84} />} label="Harta = apa yang" title="TAMBAH DUIT DALAM POKET" size={52} shine />, sfx: 'coins', v: 0.24},
        {from: at('telefon', 'telefon') - 0.1, to: run - 0.05, render: (d) => <TitleCard dur={d} icon={<IconCard size={84} />} label="Dealer Public Gold, harta dia" title="TELEFON SAHAJA" size={64} />, sfx: 'pop_hard'},
        {from: run, to: so - 0.05, render: (d, r) => <TitleCard dur={d} icon={<IconArrowUp size={84} />} label="Guna telefon untuk run bisnes" title="INCOME BULAN-BULAN" size={58} />},
        {from: so + 0.1, to: E('telefon') + 0.1, render: (d) => <TitleCard dur={d} icon={<IconCard size={84} />} label="Telefon anda ialah" title="HARTA PALING MAHAL" size={58} shine />, sfx: 'coin_win', v: 0.2},
      ],
      punches: [at('hook', 'hutang'), at('hutang', 'harta'), at('harta', 'poket'), at('telefon', 'mahal')],
    };
  },
});
export const v62 = def;
export const TelefonHarta = Comp;
